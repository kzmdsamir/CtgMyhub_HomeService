import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { z } from 'zod';

const addServiceSchema = z.object({
  serviceId: z.number().int().positive(),
  pricePerHour: z.number().positive(),
  description: z.string().max(500).optional(),
  minHours: z.number().int().positive().default(1),
});

export async function POST(request: NextRequest) {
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
        { error: 'Only providers can add services' },
        { status: 403 }
      );
    }
    
    const body = await request.json();
    console.log('Received service data:', body);
    
    // Validate input
    let validatedData;
    try {
      validatedData = addServiceSchema.parse(body);
      console.log('Validated data:', validatedData);
    } catch (validationError: any) {
      console.error('Validation error:', validationError);
      return NextResponse.json(
        { error: 'Validation error', details: validationError.errors },
        { status: 400 }
      );
    }
    
    // Get provider ID
    const providerResult = await sql.query(`
      SELECT id FROM providers WHERE user_id = ?
    `, [userId]);
    
    if (providerResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Provider profile not found. Please complete your profile first.' },
        { status: 404 }
      );
    }
    
    const providerId = providerResult.rows[0].id;
    console.log('Provider ID:', providerId);
    
    // Check if service already exists for this provider
    const existingService = await sql.query(`
      SELECT id FROM provider_services 
      WHERE provider_id = ? AND service_id = ?
    `, [providerId, validatedData.serviceId]);
    
    if (existingService.rows.length > 0) {
      return NextResponse.json(
        { error: 'Service already added. You can update it instead.' },
        { status: 400 }
      );
    }
    
    // Add service
    try {
      await sql.query(`
        INSERT INTO provider_services (
          provider_id, service_id, price_per_hour, description, min_hours, is_active
        ) VALUES (?, ?, ?, ?, ?, true)
      `, [
        providerId,
        validatedData.serviceId,
        validatedData.pricePerHour,
        validatedData.description || null,
        validatedData.minHours || 1,
      ]);
      
      console.log('Service inserted successfully');
    } catch (insertError: any) {
      console.error('Insert error:', insertError);
      return NextResponse.json(
        { error: 'Failed to insert service', message: insertError.message },
        { status: 500 }
      );
    }
    
    // Get the inserted service
    const serviceResult = await sql.query(`
      SELECT 
        ps.*,
        s.name as service_name,
        s.category
      FROM provider_services ps
      JOIN services s ON ps.service_id = s.id
      WHERE ps.provider_id = ? AND ps.service_id = ?
      ORDER BY ps.id DESC
      LIMIT 1
    `, [providerId, validatedData.serviceId]);
    
    if (serviceResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Service was added but could not be retrieved' },
        { status: 500 }
      );
    }
    
    const service = serviceResult.rows[0];
    console.log('Retrieved service:', service);
    
    return NextResponse.json({
      success: true,
      service: {
        id: service.id,
        serviceId: service.service_id,
        serviceName: service.service_name,
        category: service.category,
        pricePerHour: parseFloat(service.price_per_hour),
        description: service.description,
        minHours: service.min_hours,
        isActive: Boolean(service.is_active),
      },
    });
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    console.error('Add provider service error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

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
    
    // Get provider ID
    const providerResult = await sql.query(`
      SELECT id FROM providers WHERE user_id = ?
    `, [userId]);
    
    if (providerResult.rows.length === 0) {
      return NextResponse.json({ services: [] });
    }
    
    const providerId = providerResult.rows[0].id;
    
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
    `, [providerId]);
    
    return NextResponse.json({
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
    console.error('Get provider services error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

