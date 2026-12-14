import { NextResponse } from 'next/server';
import { getAuthStatus } from '@/lib/outlook-graph';
import { logRouteError } from '@/lib/route-error';

export async function GET() {
  try {
    const status = await getAuthStatus();
    return NextResponse.json({ backend: 'graph', ...status });
  } catch (error) {
    logRouteError('outlook.status', error);
    return NextResponse.json(
      {
        backend: 'graph',
        configured: false,
        connected: false,
        account: null,
        message: error instanceof Error ? error.message : 'Outlook status check failed',
      },
      { status: 500 }
    );
  }
}
