// app/api/notes/[id]/route.js
import { getRedisClient } from "@/lib/redis";

export async function GET(_, { params }) {
  const client = await getRedisClient();
  const data = await client.get(`note:${params.id}`);
  if (!data) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(JSON.parse(data));
}

export async function PUT(req, { params }) {
  const client = await getRedisClient();
  const existing = await client.get(`note:${params.id}`);
  if (!existing) return Response.json({ error: "Not found" }, { status: 404 });

  const parsed = JSON.parse(existing);
  const body = await req.json();
  const updated = { ...parsed, ...body, updatedAt: new Date().toISOString() };

  await client.set(`note:${params.id}`, JSON.stringify(updated));
  return Response.json(updated);
}

export async function DELETE(_, { params }) {
  const client = await getRedisClient();
  const removed = await client.del(`note:${params.id}`);
  await client.sRem("notes:ids", String(params.id));
  if (removed === 0) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ success: true });
}
