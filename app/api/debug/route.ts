import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
    try {
        const providers = await sql.query('SELECT * FROM providers');
        const services = await sql.query('SELECT * FROM services');
        const providerServices = await sql.query('SELECT * FROM provider_services');

        return NextResponse.json({
            providers: providers.rows,
            services: services.rows,
            providerServices: providerServices.rows
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
