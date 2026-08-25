import { NextResponse } from "next/server";
import { createList } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const list = createList(id, body.title);
  if (!list) return NextResponse.json({ error: "Board not found" }, { status: 404 });
  return NextResponse.json(list, { status: 201 });
}
