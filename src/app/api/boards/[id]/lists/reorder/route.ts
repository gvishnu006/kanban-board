import { NextResponse } from "next/server";
import { reorderLists } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const lists = reorderLists(id, body.listIds);
  if (!lists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(lists);
}
