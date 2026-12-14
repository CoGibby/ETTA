'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: 12,
          padding: 24,
          fontFamily: 'system-ui, sans-serif',
          color: '#334155',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontSize: 20, margin: 0 }}>ETTA hit an error</h1>
        <p style={{ fontSize: 14, margin: 0, maxWidth: 560, wordBreak: 'break-word' }}>
          {error.message}
          {error.digest ? ` (ref: ${error.digest})` : ''}
        </p>
        <button
          onClick={reset}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </body>
    </html>
  );
}
