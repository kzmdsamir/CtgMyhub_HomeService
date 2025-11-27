import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { searchProvidersSchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // If search parameters provided, do location-based search
    if (searchParams.has('service') && searchParams.has('lat') && searchParams.has('lng')) {
      const params = {
        service: searchParams.get('service')!,
        lat: searchParams.get('lat')!,
        lng: searchParams.get('lng')!,
        radius: searchParams.get('radius') || '10', // Strict area-based filtering: 10km radius
      };

      const district = searchParams.get('district');
      const division = searchParams.get('division');

      const validated = searchProvidersSchema.parse(params);

      // Build query - prioritize exact district/division match, then distance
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
          s.name as service_name,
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
        FROM providers p
        JOIN users u ON p.user_id = u.id
        JOIN provider_services ps ON p.id = ps.provider_id
        JOIN services s ON ps.service_id = s.id
        WHERE ps.service_id = ?
          AND ps.is_active = true
          -- AND p.is_verified = true
          AND p.lat IS NOT NULL
          AND p.lng IS NOT NULL
      `;

      const queryParams: any[] = [
        validated.lat,
        validated.lng,
        validated.lat,
        district || '',
        division || '',
        validated.service,
      ];

      // Filter by distance radius (removed strict district filter to allow area-based search)
      query += ` HAVING distance_km < ? ORDER BY location_priority ASC, p.rating DESC, distance_km ASC LIMIT 20`;
      queryParams.push(validated.radius);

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
