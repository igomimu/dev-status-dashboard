import { NextResponse } from 'next/server';

// Temporary in-memory storage
// In a real app, use a database (Supabase, Vercel KV, etc.)
let deviceStatuses: Record<string, any> = {};

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { device_name } = data;

    if (!device_name) {
      return NextResponse.json({ error: 'device_name is required' }, { status: 400 });
    }

    // Update status for this device
    deviceStatuses[device_name] = {
      ...data,
      last_updated: new Date().toISOString(),
    };

    console.log(`Received report from ${device_name}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing report:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json(deviceStatuses);
}
