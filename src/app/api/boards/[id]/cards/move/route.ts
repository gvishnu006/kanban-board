import { NextResponse } from "next/server";
import { moveCard } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const result = moveCard(id, body.cardId, body.fromListId, body.toListId, body.newIndex);
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(result);
}
