import { NextResponse } from "next/server";
import { updateList, deleteList } from "@/lib/store";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; listId: string }> }) {
  const { id, listId } = await params;
  const body = await request.json();
  const list = updateList(id, listId, body);
  if (!list) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(list);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; listId: string }> }) {
  const { id, listId } = await params;
  const success = deleteList(id, listId);
  if (!success) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
