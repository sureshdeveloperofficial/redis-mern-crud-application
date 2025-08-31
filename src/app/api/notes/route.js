// app/api/notes/route.js
import { getRedisClient } from "@/lib/redis";

const NOTE_IDS_KEY = "notes:ids";
const NOTE_ID_KEY = "notes:nextId";

export async function GET() {
  const client = await getRedisClient();
  const ids = await client.sMembers(NOTE_IDS_KEY);
  if (ids.length === 0) return Response.json([]);

  const notes = [];
  for (const id of ids) {
    const data = await client.get(`note:${id}`);
    if (data) notes.push(JSON.parse(data));
  }
  return Response.json(notes);
}

export async function POST(req) {
  const client = await getRedisClient();
  console.log("client in POST request", client);
  const body = await req.json();
  const id = await client.incr(NOTE_ID_KEY);

  const note = {
    id: String(id),
    title: body.title || "",
    content: body.content || "",
    createdAt: new Date().toISOString(),
  };

  await client.set(`note:${id}`, JSON.stringify(note));
  await client.sAdd(NOTE_IDS_KEY, String(id));

  return Response.json(note, { status: 201 });
}
