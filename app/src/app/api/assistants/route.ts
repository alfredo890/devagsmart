import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const assistantSchema = z.object({
  name: z.string().min(1).max(100),
  objective: z.string().max(500).optional(),
  tone: z.string().max(100).optional(),
  channels: z.array(z.string()).optional(),
  model: z.string().max(100).optional(),
});

export async function GET() {
  const assistants = await prisma.assistant.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(assistants);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const parsed = assistantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const assistant = await prisma.assistant.create({
    data: {
      name: data.name,
      objective: data.objective || null,
      tone: data.tone || null,
      channels: JSON.stringify(data.channels || []),
      model: data.model || 'openai/gpt-4o-mini',
      status: 'DRAFT',
    },
  });
  return NextResponse.json(assistant, { status: 201 });
}
