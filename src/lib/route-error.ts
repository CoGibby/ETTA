import fs from 'fs';
import { getLogPath } from './app-paths';

// API routes return generic 500s to the client; this keeps the real stack
// in server.log so packaged-app failures are diagnosable without the UI.
export function logRouteError(scope: string, error: unknown): void {
  const message = error instanceof Error ? (error.stack || error.message) : String(error);
  const line = `\n[${new Date().toISOString()}] ${scope}: ${message}\n`;
  try {
    fs.appendFileSync(getLogPath('server.log'), line);
  } catch { /* logging must never break the route */ }
  console.error(`[${scope}]`, error);
}
