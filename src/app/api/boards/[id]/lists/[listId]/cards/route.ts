import { NextResponse } from "next/server";
import { createCard } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string; listId: string }> }) {
  const { id, listId } = await params;
  const body = await request.json();
  const card = createCard(id, listId, body.title, body.description, body.color, body.tags);
  if (!card) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(card, { status: 201 });
}
