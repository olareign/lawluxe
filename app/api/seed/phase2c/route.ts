// app/api/seed/phase2c/route.ts
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }

  // Define the tables and seed data
  const tables = [
    {
      name: 'services',
      schema: `
        id uuid primary key default gen_random_uuid(),
        name text not null,
        description text not null,
        duration text,
        starting_price numeric(10,2),
        image_url text,
        icon text default 'sparkles',
        is_visible boolean default true,
        display_order integer default 0,
        created_at timestamptz default now()
      `
    },
    {
      name: 'faqs',
      schema: `
        id uuid primary key default gen_random_uuid(),
        question text not null,
        answer text not null,
        category text default 'general',
        is_visible boolean default true,
        display_order integer default 0,
        created_at timestamptz default now()
      `
    },
    {
      name: 'service_prices',
      schema: `
        id uuid primary key default gen_random_uuid(),
        category text not null,
        name text not null,
        price numeric(10,2) not null,
        description text,
        duration text,
        is_visible boolean default true,
        display_order integer default 0,
        created_at timestamptz default now()
      `
    },
    {
      name: 'location_settings',
      schema: `
        id uuid primary key default gen_random_uuid(),
        business_name text default 'Lawluxe Nails',
        address_line1 text not null default 'Lagos, Nigeria',
        address_line2 text,
        city text default 'Lagos',
        state text default 'Lagos State',
        country text default 'Nigeria',
        phone text default '+2347042505062',
        whatsapp text default '2347042505062',
        email text,
        google_maps_embed_url text,
        opening_hours jsonb default '[]',
        created_at timestamptz default now()
      `
    }
  ]

  // Unfortunately, Supabase JS client cannot run CREATE TABLE.
  // We should have run this in the SQL editor.
  // However, I can check if they exist by trying to select from them.
  // Since they don't exist, I'll return an error message with the SQL.

  return Response.json({
    message: "Tables are missing. Please run the following SQL in your Supabase SQL Editor:",
    sql: tables.map(t => `CREATE TABLE IF NOT EXISTS ${t.name} (${t.schema});`).join('\n\n')
  })
}
