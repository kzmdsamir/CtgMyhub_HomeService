import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function GET(request: NextRequest) {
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

    if (role !== 'provider') {
      return NextResponse.json(
        { error: 'Only providers can access this endpoint' },
        { status: 403 }
      );
    }

    // Get provider profile
    const providerResult = await sql.query(`
      SELECT 
        p.*,
        u.name
      FROM providers p
      JOIN users u ON p.user_id = u.id
      WHERE p.user_id = ?
    `, [userId]);

    if (providerResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Provider profile not found' },
        { status: 404 }
      );
    }

    const provider = providerResult.rows[0];

    // Get provider services
    const servicesResult = await sql.query(`
      SELECT 
        ps.*,
        s.name as service_name,
        s.category
      FROM provider_services ps
      JOIN services s ON ps.service_id = s.id
      WHERE ps.provider_id = ? AND ps.is_active = true
      ORDER BY s.name
    `, [provider.id]);

    return NextResponse.json({
      provider: {
        id: provider.id,
        userId: provider.user_id,
        name: provider.name,
        description: provider.description,
        rating: parseFloat(provider.rating) || 0,
        jobsDone: provider.jobs_done || 0,
        lat: provider.lat ? parseFloat(provider.lat) : null,
        lng: provider.lng ? parseFloat(provider.lng) : null,
        division: provider.division,
        district: provider.district,
        address: provider.address,
        profilePicture: provider.profile_picture,
        isVerified: Boolean(provider.is_verified),
        createdAt: provider.created_at,
      },
      services: servicesResult.rows.map((row: any) => ({
        id: row.id,
        serviceId: row.service_id,
        serviceName: row.service_name,
        category: row.category,
        pricePerHour: parseFloat(row.price_per_hour),
        description: row.description,
        minHours: row.min_hours,
        isActive: Boolean(row.is_active),
      })),
    });

  } catch (error) {
    console.error('Get provider profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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

    if (role !== 'provider') {
      return NextResponse.json(
        { error: 'Only providers can access this endpoint' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { description, lat, lng, address } = body;

    // Get provider ID
    const providerResult = await sql.query(`
      SELECT id FROM providers WHERE user_id = ?
    `, [userId]);

    let providerId;

    if (providerResult.rows.length === 0) {
      // Provider profile doesn't exist, create it
      const insertResult = await sql.query(`
        INSERT INTO providers (user_id) VALUES (?) RETURNING id
      `, [userId]);
      providerId = insertResult.rows[0].id;
    } else {
      providerId = providerResult.rows[0].id;
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];

    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (lat !== undefined) {
      updates.push('lat = ?');
      values.push(lat);
    }
    if (lng !== undefined) {
      updates.push('lng = ?');
      values.push(lng);
    }
    if (address !== undefined) {
      updates.push('address = ?');
      values.push(address);
    }
    if (body.division !== undefined) {
      updates.push('division = ?');
      values.push(body.division);
    }
    if (body.district !== undefined) {
      updates.push('district = ?');
      values.push(body.district);
    }

    if (updates.length === 0) {
      // If just creating the profile with no updates, return the new profile
      // But usually there will be updates.
      // If no updates and profile existed, return error or just current profile.
      // If no updates and profile was just created, return it.

      // For now, if no updates, just fetch and return.
    } else {
      values.push(providerId);

      await sql.query(`
        UPDATE providers
        SET ${updates.join(', ')}
        WHERE id = ?
      `, values);
    }

    // Get updated provider
    const updatedResult = await sql.query(`
      SELECT 
        p.*,
        u.name
      FROM providers p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `, [providerId]);

    const provider = updatedResult.rows[0];

    return NextResponse.json({
      provider: {
        id: provider.id,
        userId: provider.user_id,
        name: provider.name,
        description: provider.description,
        rating: parseFloat(provider.rating) || 0,
        jobsDone: provider.jobs_done || 0,
        lat: provider.lat ? parseFloat(provider.lat) : null,
        lng: provider.lng ? parseFloat(provider.lng) : null,
        division: provider.division,
        district: provider.district,
        address: provider.address,
        profilePicture: provider.profile_picture,
        isVerified: Boolean(provider.is_verified),
        createdAt: provider.created_at,
      },
    });

  } catch (error) {
    console.error('Update provider profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

