import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';
import { writeFile, unlink } from 'fs/promises';
import path from 'path';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'providers');

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = parseInt((session.user as any).id, 10);
        const role = (session.user as any).role;

        if (role !== 'provider') {
            return NextResponse.json(
                { error: 'Only providers can upload cover images' },
                { status: 403 }
            );
        }

        // Get provider ID
        const providerResult = await sql.query(
            'SELECT id, cover_image FROM providers WHERE user_id = ?',
            [userId]
        );

        if (providerResult.rows.length === 0) {
            return NextResponse.json(
                { error: 'Provider profile not found' },
                { status: 404 }
            );
        }

        const provider = providerResult.rows[0];
        const providerId = provider.id;
        const oldCoverImage = provider.cover_image;

        // Parse form data
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Validate file type
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.' },
                { status: 400 }
            );
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { error: 'File too large. Maximum size is 5MB.' },
                { status: 400 }
            );
        }

        // Generate unique filename
        const timestamp = Date.now();
        const extension = file.name.split('.').pop() || 'jpg';
        const filename = `cover_${providerId}_${timestamp}.${extension}`;
        const filepath = path.join(UPLOAD_DIR, filename);
        const publicPath = `/uploads/providers/${filename}`;

        // Convert file to buffer and save
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filepath, buffer);

        // Delete old cover image if exists
        if (oldCoverImage) {
            try {
                const oldFilepath = path.join(process.cwd(), 'public', oldCoverImage);
                await unlink(oldFilepath);
            } catch (error) {
                console.error('Error deleting old cover image:', error);
                // Continue even if deletion fails
            }
        }

        // Update database
        await sql.query(
            'UPDATE providers SET cover_image = ? WHERE id = ?',
            [publicPath, providerId]
        );

        return NextResponse.json({
            success: true,
            coverImage: publicPath,
            message: 'Cover image uploaded successfully',
        });
    } catch (error: any) {
        console.error('Cover image upload error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = parseInt((session.user as any).id, 10);
        const role = (session.user as any).role;

        if (role !== 'provider') {
            return NextResponse.json(
                { error: 'Only providers can delete cover images' },
                { status: 403 }
            );
        }

        // Get provider
        const providerResult = await sql.query(
            'SELECT id, cover_image FROM providers WHERE user_id = ?',
            [userId]
        );

        if (providerResult.rows.length === 0) {
            return NextResponse.json(
                { error: 'Provider profile not found' },
                { status: 404 }
            );
        }

        const provider = providerResult.rows[0];
        const coverImage = provider.cover_image;

        if (!coverImage) {
            return NextResponse.json(
                { error: 'No cover image to delete' },
                { status: 400 }
            );
        }

        // Delete file from filesystem
        try {
            const filepath = path.join(process.cwd(), 'public', coverImage);
            await unlink(filepath);
        } catch (error) {
            console.error('Error deleting file:', error);
            // Continue even if file deletion fails
        }

        // Update database
        await sql.query(
            'UPDATE providers SET cover_image = NULL WHERE id = ?',
            [provider.id]
        );

        return NextResponse.json({
            success: true,
            message: 'Cover image deleted successfully',
        });
    } catch (error: any) {
        console.error('Cover image deletion error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
