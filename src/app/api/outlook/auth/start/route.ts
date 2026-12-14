import { NextResponse } from 'next/server';
import { buildAuthUrl } from '@/lib/outlook-graph';
import { logRouteError } from '@/lib/route-error';

function getRedirectUri(origin: string): string {
  const configuredRedirectUri = process.env.OUTLOOK_REDIRECT_URI?.trim();
  return configuredRedirectUri || `${origin}/api/outlook/auth/callback`;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const redirectUri = getRedirectUri(url.origin);
    const prompt = url.searchParams.get('prompt');
    const authUrl = buildAuthUrl(
      redirectUri,
      prompt === 'select_account' ? { prompt } : undefined
    );
    return NextResponse.redirect(authUrl);
  } catch (error) {
    logRouteError('outlook.auth.start', error);
    const msg = error instanceof Error ? error.message : 'Failed to start sign-in';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
