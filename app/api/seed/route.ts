import { NextRequest, NextResponse } from 'next/server';
import { getConfig, setConfig } from '@/lib/runtime-config';

/**
 * GET  /api/seed  → current { seed, entropy, length }
 * POST /api/seed  → update with { seed?, entropy?, length? }
 *   - Requires Authorization: Bearer <SEED_API_KEY> for POST
 */
export async function GET() {
  return NextResponse.json(getConfig(), { status: 200 });
}

export async function POST(req: NextRequest) {
  const key = process.env.SEED_API_KEY;
  const auth = req.headers.get('authorization') || '';
  const ok = key && auth === `Bearer ${key}`;
  if (!ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = setConfig({
      seed: typeof body.seed === 'string' ? body.seed : undefined,
      entropy: typeof body.entropy === 'number' ? body.entropy : undefined,
      length: typeof body.length === 'number' ? body.length : undefined,
    });
    return NextResponse.json(updated, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: 'Bad Request', detail: String(e) }, { status: 400 });
  }
}
