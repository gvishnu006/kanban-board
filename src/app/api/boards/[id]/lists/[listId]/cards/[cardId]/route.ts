import { NextResponse } from "next/server";
import { updateCard, deleteCard } from "@/lib/store";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; listId: string; cardId: string }> }) {
  const { id, listId, cardId } = await params;
  const body = await request.json();
  const card = updateCard(id, listId, cardId, body);
  if (!card) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(card);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; listId: string; cardId: string }> }) {
  const { id, listId, cardId } = await params;
  const success = deleteCard(id, listId, cardId);
  if (!success) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
