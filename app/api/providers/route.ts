import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { searchProvidersSchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // If search parameters provided, do filtered search
    if (searchParams.has('service')) {
      const params = {
        service: searchParams.get('service')!,
        lat: searchParams.get('lat'),
        lng: searchParams.get('lng'),
        radius: searchParams.get('radius') || '10',
      };

      const district = searchParams.get('district');
      const division = searchParams.get('division');
      const area = searchParams.get('area');

      // Base query
      let query = `
        SELECT 
          p.id,
          p.user_id,
          u.name,
          p.description,
          p.rating,
          p.jobs_done,
          p.lat,
          p.lng,
          p.division,
          p.district,
          p.address,
          p.is_verified,
          ps.price_per_hour,
          s.name as service_name
      `;

      // Add distance calculation if location provided
      if (params.lat && params.lng) {
        query += `,
          (
            6371 * acos(
              cos(radians(?)) * 
              cos(radians(p.lat)) * 
              cos(radians(p.lng) - radians(?)) + 
              sin(radians(?)) * 
              sin(radians(p.lat))
            )
          ) AS distance_km,
          CASE 
            WHEN p.district = ? THEN 1
            WHEN p.division = ? THEN 2
            ELSE 3
          END AS location_priority
        `;
      } else {
        query += `, 0 as distance_km, 1 as location_priority`;
      }

      query += `
        FROM providers p
        JOIN users u ON p.user_id = u.id
        JOIN provider_services ps ON p.id = ps.provider_id
        JOIN services s ON ps.service_id = s.id
        WHERE ps.service_id = ?
          AND ps.is_active = true
      `;

      const queryParams: any[] = [];

      if (params.lat && params.lng) {
        queryParams.push(params.lat, params.lng, params.lat, district || '', division || '');
      }

      queryParams.push(params.service);

      // Strict Area Filtering if 'area' is provided
      if (area) {
        // We filter providers whose address contains the area name (Bangla)
        // OR if their district matches the area
        query += ` AND (p.address LIKE ? OR p.district LIKE ?)`;
        queryParams.push(`%${area}%`, `%${area}%`);
      }

      // Filter by distance if location provided (as a secondary check or for sorting)
      if (params.lat && params.lng) {
        // If strict area is used, we might relax radius or keep it. 
        // Let's keep radius but maybe increase it if area is matched? 
        // For now, let's just use radius as a boundary.
        query += ` HAVING distance_km < ? ORDER BY location_priority ASC, p.rating DESC, distance_km ASC LIMIT 20`;
        queryParams.push(params.radius);
      } else {
        // If no location, just sort by rating (Top Providers)
        query += ` ORDER BY p.rating DESC, p.jobs_done DESC LIMIT 10`;
      }

      const [rows] = await sql.execute(query, queryParams);

      // Group by provider and aggregate services
      const providerMap = new Map();

      for (const row of rows as any[]) {
        const providerId = row.id;
        if (!providerMap.has(providerId)) {
          providerMap.set(providerId, {
            id: row.id,
            userId: row.user_id,
            name: row.name,
            description: row.description,
            rating: parseFloat(row.rating) || 0,
            jobsDone: row.jobs_done || 0,
            lat: parseFloat(row.lat) || 0,
            lng: parseFloat(row.lng) || 0,
            address: row.address,
            profilePicture: row.profile_picture,
            isVerified: Boolean(row.is_verified),
            distance: parseFloat(row.distance_km) || 0,
            pricePerHour: parseFloat(row.price_per_hour) || 0,
            services: [],
          });
        }
        const provider = providerMap.get(providerId);
        if (!provider.services.includes(row.service_name)) {
          provider.services.push(row.service_name);
        }
      }

      return NextResponse.json({
        providers: Array.from(providerMap.values()),
      });
    }


    // Otherwise, return all providers (for admin or general listing)
    const [rows] = await sql.execute(`
      SELECT 
        p.*,
        u.name
      FROM providers p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.rating DESC, p.created_at DESC
      LIMIT 50
    `);

    return NextResponse.json({
      providers: rows,
    });

  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Provider search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
