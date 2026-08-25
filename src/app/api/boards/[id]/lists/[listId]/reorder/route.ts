import { NextResponse } from "next/server";
import { reorderCards } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string; listId: string }> }) {
  const { id, listId } = await params;
  const body = await request.json();
  const cards = reorderCards(id, listId, body.cardIds);
  if (!cards) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(cards);
}
