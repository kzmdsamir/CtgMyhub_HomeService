import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { confirmPaymentSchema } from '@/lib/validation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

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
    const validatedData = confirmPaymentSchema.parse(body);
    
    // In production, this would verify the payment with the payment provider
    // For simulation, we'll just mark it as successful
    
    // Update transaction status (MySQL doesn't support RETURNING)
    await sql.query(`
      UPDATE transactions
      SET status = 'holding', updated_at = NOW()
      WHERE external_tx_id = ? AND booking_id = ?
    `, [validatedData.transactionId, validatedData.bookingId]);
    
    // Get updated transaction
    const result = await sql.query(`
      SELECT id, status, amount FROM transactions 
      WHERE external_tx_id = ? AND booking_id = ?
    `, [validatedData.transactionId, validatedData.bookingId]);
    
    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      transaction: {
        id: result.rows[0].id,
        status: result.rows[0].status,
        amount: parseFloat(result.rows[0].amount),
      },
    });
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    console.error('Payment confirmation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

