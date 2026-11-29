import { connection } from 'next/server';

/** Liveness probe for the load balancer / Fly health check. Always evaluated at request time. */
export async function GET() {
  await connection();
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
}
