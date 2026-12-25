import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const contactSchema = z.object({
  displayName: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(100).optional().or(z.literal('')),
  notes: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
});

export async function GET() {
  const contacts = await prisma.contact.findMany({ orderBy: { updatedAt: 'desc' } });
  return NextResponse.json(contacts);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const contact = await prisma.contact.create({
    data: {
      displayName: data.displayName || null,
      phone: data.phone || null,
      email: data.email || null,
      notes: data.notes || null,
      tags: JSON.stringify(data.tags || []),
    },
  });
  return NextResponse.json(contact, { status: 201 });
}
