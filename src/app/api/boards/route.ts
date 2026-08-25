import { NextResponse } from "next/server";
import { getAllBoards, createBoard } from "@/lib/store";

export async function GET() {
  return NextResponse.json(getAllBoards());
}

export async function POST(request: Request) {
  const body = await request.json();
  const board = createBoard(body.title, body.description);
  return NextResponse.json(board, { status: 201 });
}
