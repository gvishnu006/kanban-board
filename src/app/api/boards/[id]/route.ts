import { NextResponse } from "next/server";
import { getBoard, updateBoard, deleteBoard } from "@/lib/store";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const board = getBoard(id);
  if (!board) return NextResponse.json({ error: "Board not found" }, { status: 404 });
  return NextResponse.json(board);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const board = updateBoard(id, body);
  if (!board) return NextResponse.json({ error: "Board not found" }, { status: 404 });
  return NextResponse.json(board);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const success = deleteBoard(id);
  if (!success) return NextResponse.json({ error: "Board not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
