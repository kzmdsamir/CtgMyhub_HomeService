import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const userId = parseInt((session.user as any).id, 10);
    const role = (session.user as any).role;
    const serviceId = parseInt(params.id, 10);
    
    if (role !== 'provider') {
      return NextResponse.json(
        { error: 'Only providers can delete services' },
        { status: 403 }
      );
    }
    
    if (isNaN(serviceId)) {
      return NextResponse.json(
        { error: 'Invalid service ID' },
        { status: 400 }
      );
    }
    
    // Get provider ID
    const providerResult = await sql.query(`
      SELECT id FROM providers WHERE user_id = ?
    `, [userId]);
    
    if (providerResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Provider profile not found' },
        { status: 404 }
      );
    }
    
    const providerId = providerResult.rows[0].id;
    
    // Soft delete (set is_active to false) or hard delete
    await sql.query(`
      UPDATE provider_services
      SET is_active = false
      WHERE id = ? AND provider_id = ?
    `, [serviceId, providerId]);
    
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('Delete provider service error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

