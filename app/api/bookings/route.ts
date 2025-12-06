import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { createBookingSchema } from '@/lib/validation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function POST(request: NextRequest) {
  console.log('Booking API called');
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      console.log('Unauthorized access attempt');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = parseInt((session.user as any).id, 10);
    const body = await request.json();
    console.log('Booking request body:', body);

    // Validate input
    const validatedData = createBookingSchema.parse(body);
    console.log('Validation successful');

    // Get service price
    const servicePriceResult = await sql.query(`
      SELECT price_per_hour, min_hours
      FROM provider_services
      WHERE provider_id = ? AND service_id = ? AND is_active = true
    `, [validatedData.providerId, validatedData.serviceId]);

    if (servicePriceResult.rows.length === 0) {
      console.log('Service not found or inactive');
      return NextResponse.json(
        { error: 'Service not found for this provider' },
        { status: 404 }
      );
    }

    const servicePrice = servicePriceResult.rows[0];
    const minHours = servicePrice.min_hours || 1;

    if (validatedData.hours < minHours) {
      return NextResponse.json(
        { error: `Minimum ${minHours} hour(s) required for this service` },
        { status: 400 }
      );
    }

    const totalAmount = parseFloat(servicePrice.price_per_hour) * validatedData.hours;

    // Create booking (MySQL doesn't support RETURNING)
    console.log('Inserting booking into database...');
    await sql.query(`
      INSERT INTO bookings (
        user_id, provider_id, service_id, date, hours, tasks, 
        customer_mobile, service_area, customer_address,
        total_amount, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')
    `, [
      userId,
      validatedData.providerId,
      validatedData.serviceId,
      validatedData.date,
      validatedData.hours,
      validatedData.tasks,
      validatedData.customerMobile,
      validatedData.serviceArea,
      validatedData.customerAddress,
      totalAmount,
    ]);

    // Get the inserted booking
    const bookingResult = await sql.query(`
      SELECT * FROM bookings 
      WHERE user_id = ? AND provider_id = ? AND service_id = ? AND date = ?
      ORDER BY id DESC LIMIT 1
    `, [userId, validatedData.providerId, validatedData.serviceId, validatedData.date]);

    const booking = bookingResult.rows[0];
    console.log('Booking created:', booking.id);

    // Create transaction record (escrow)
    await sql.query(`
      INSERT INTO transactions (booking_id, amount, status)
      VALUES (?, ?, 'holding')
    `, [booking.id, totalAmount]);

    return NextResponse.json({
      booking: {
        id: booking.id,
        userId: booking.user_id,
        providerId: booking.provider_id,
        serviceId: booking.service_id,
        date: booking.date,
        hours: booking.hours,
        tasks: booking.tasks,
        customerMobile: booking.customer_mobile,
        serviceArea: booking.service_area,
        customerAddress: booking.customer_address,
        totalAmount: parseFloat(booking.total_amount),
        status: booking.status,
        createdAt: booking.created_at,
      },
      paymentRequired: true,
    });

  } catch (error: any) {
    console.error('Booking creation error:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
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
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');

    let query = '';
    let params: any[] = [];

    if (role === 'provider') {
      // Providers see bookings for their services
      query = `
        SELECT 
          b.*,
          u.name as consumer_name,
          u.phone as consumer_phone,
          s.name as service_name,
          p.name as provider_name
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN services s ON b.service_id = s.id
        JOIN providers pr ON b.provider_id = pr.id
        JOIN users p ON pr.user_id = p.id
        WHERE b.provider_id IN (
          SELECT id FROM providers WHERE user_id = ?
        )
      `;
      params = [userId];

      if (status) {
        query += ' AND b.status = ?';
        params.push(status);
      }

      query += ' ORDER BY b.created_at DESC LIMIT 50';
    } else {
      // Consumers see their own bookings
      query = `
        SELECT 
          b.*,
          u.name as consumer_name,
          s.name as service_name,
          p.name as provider_name,
          pr.rating as provider_rating
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN services s ON b.service_id = s.id
        JOIN providers pr ON b.provider_id = pr.id
        JOIN users p ON pr.user_id = p.id
        WHERE b.user_id = ?
      `;
      params = [userId];

      if (status) {
        query += ' AND b.status = ?';
        params.push(status);
      }

      query += ' ORDER BY b.created_at DESC LIMIT 50';
    }

    const result = await sql.query(query, params);

    return NextResponse.json({
      bookings: result.rows.map((row: any) => ({
        id: row.id,
        userId: row.user_id,
        providerId: row.provider_id,
        serviceId: row.service_id,
        date: row.date,
        hours: row.hours,
        tasks: row.tasks,
        totalAmount: parseFloat(row.total_amount),
        status: row.status,
        consumerName: row.consumer_name,
        consumerPhone: row.consumer_phone,
        serviceName: row.service_name,
        providerName: row.provider_name,
        providerRating: row.provider_rating ? parseFloat(row.provider_rating) : null,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
    });

  } catch (error) {
    console.error('Get bookings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

