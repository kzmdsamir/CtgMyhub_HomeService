import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { initiatePaymentSchema } from '@/lib/validation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

// Simulated payment provider interface
interface PaymentProvider {
  initiatePayment(amount: number, bookingId: number): Promise<{ transactionId: string; paymentUrl: string }>;
}

// Simulated bKash implementation
class BKashProvider implements PaymentProvider {
  async initiatePayment(amount: number, bookingId: number): Promise<{ transactionId: string; paymentUrl: string }> {
    // In production, this would call the actual bKash API
    const transactionId = `BKASH_${Date.now()}_${bookingId}`;
    return {
      transactionId,
      paymentUrl: `/payment/process?tx=${transactionId}&amount=${amount}`,
    };
  }
}

// Simulated Nagad implementation
class NagadProvider implements PaymentProvider {
  async initiatePayment(amount: number, bookingId: number): Promise<{ transactionId: string; paymentUrl: string }> {
    // In production, this would call the actual Nagad API
    const transactionId = `NAGAD_${Date.now()}_${bookingId}`;
    return {
      transactionId,
      paymentUrl: `/payment/process?tx=${transactionId}&amount=${amount}`,
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const validatedData = initiatePaymentSchema.parse(body);
    
    // Get booking and transaction
    const bookingResult = await sql.query(`
      SELECT b.*, t.id as transaction_id, t.amount, t.status as transaction_status
      FROM bookings b
      LEFT JOIN transactions t ON t.booking_id = b.id
      WHERE b.id = ?
    `, [validatedData.bookingId]);
    
    if (bookingResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }
    
    const booking = bookingResult.rows[0];
    
    // Check if booking belongs to user
    const userId = parseInt((session.user as any).id, 10);
    if (booking.user_id !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    // Check if payment already initiated
    if (booking.transaction_status && booking.transaction_status !== 'failed') {
      return NextResponse.json(
        { error: 'Payment already initiated for this booking' },
        { status: 400 }
      );
    }
    
    const amount = parseFloat(booking.amount || booking.total_amount);
    
    // Select payment provider
    let provider: PaymentProvider;
    if (validatedData.paymentMethod === 'bkash') {
      provider = new BKashProvider();
    } else {
      provider = new NagadProvider();
    }
    
    // Initiate payment
    const paymentResult = await provider.initiatePayment(amount, validatedData.bookingId);
    
    // Update transaction record
    if (booking.transaction_id) {
      await sql.query(`
        UPDATE transactions
        SET external_tx_id = ?, status = 'holding', updated_at = NOW()
        WHERE id = ?
      `, [paymentResult.transactionId, booking.transaction_id]);
    } else {
      await sql.query(`
        INSERT INTO transactions (booking_id, amount, status, external_tx_id)
        VALUES (?, ?, 'holding', ?)
      `, [validatedData.bookingId, amount, paymentResult.transactionId]);
    }
    
    return NextResponse.json({
      transactionId: paymentResult.transactionId,
      paymentUrl: paymentResult.paymentUrl,
      amount,
      status: 'pending',
    });
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    console.error('Payment initiation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

