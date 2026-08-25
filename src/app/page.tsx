"use client";

import { useState, useEffect } from "react";
import Board from "@/components/Board";
import { Board as BoardType } from "@/lib/types";
import {
  LayoutGrid,
  Plus,
  Sparkles,
  Zap,
  Kanban,
} from "lucide-react";

export default function Home() {
  const [boards, setBoards] = useState<BoardType[]>([]);
  const [activeBoard, setActiveBoard] = useState<BoardType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewBoard, setShowNewBoard] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    fetchBoards();
  }, []);

  async function fetchBoards() {
    const res = await fetch("/api/boards");
    const data = await res.json();
    setBoards(data);
    if (data.length > 0 && !activeBoard) {
      setActiveBoard(data[0]);
    }
    setLoading(false);
  }

  async function createBoard() {
    if (!newTitle.trim()) return;
    const res = await fetch("/api/boards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle.trim() }),
    });
    const board = await res.json();
    setBoards([...boards, board]);
    setActiveBoard(board);
    setNewTitle("");
    setShowNewBoard(false);
  }

  async function refreshBoard() {
    if (!activeBoard) return;
    const res = await fetch(`/api/boards/${activeBoard.id}`);
    const data = await res.json();
    setActiveBoard(data);
    setBoards(boards.map((b) => (b.id === data.id ? data : b)));
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-mesh">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center animate-pulse">
              <Kanban className="w-8 h-8 text-white" />
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 opacity-20 blur-lg animate-pulse" />
          </div>
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-indigo-400"
                style={{
                  animation: `pulse 1s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-mesh">
      {/* Header */}
      <header className="glass-strong border-b border-white/[0.06] px-6 py-3 flex-shrink-0 z-50">
        <div className="flex items-center justify-between max-w-full">
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow duration-300">
                <Kanban className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">KanbanFlow</h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">
                Project Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span className="text-[11px] font-semibold text-emerald-400">
                Live Sync
              </span>
            </div>

            {boards.length > 1 && (
              <select
                className="input py-1.5 px-3 text-sm w-auto max-w-[200px] cursor-pointer"
                value={activeBoard?.id || ""}
                onChange={(e) => {
                  const board = boards.find((b) => b.id === e.target.value);
                  if (board) setActiveBoard(board);
                }}
              >
                {boards.map((b) => (
                  <option key={b.id} value={b.id} className="bg-slate-800">
                    {b.title}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => setShowNewBoard(true)}
              className="btn-ghost text-sm flex items-center gap-1.5 hover:bg-white/[0.06]"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Board</span>
            </button>
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 overflow-hidden">
        {activeBoard ? (
          <Board board={activeBoard} onRefresh={refreshBoard} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-6 max-w-md mx-auto px-6">
              <div className="relative mx-auto w-24 h-24">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center float">
                  <Sparkles className="w-10 h-10 text-indigo-400" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Welcome to KanbanFlow
                </h2>
                <p className="text-slate-400">
                  Create your first board to get started organizing your projects
                </p>
              </div>
              <button
                onClick={() => setShowNewBoard(true)}
                className="btn-primary flex items-center gap-2 mx-auto text-base px-6 py-3"
              >
                <Plus className="w-5 h-5" />
                Create Board
              </button>
            </div>
          </div>
        )}
      </main>

      {/* New Board Modal */}
      {showNewBoard && (
        <div className="modal-overlay" onClick={() => setShowNewBoard(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <LayoutGrid className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">New Board</h3>
                <p className="text-xs text-slate-400">
                  Create a new kanban board
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                  Board Name
                </label>
                <input
                  className="input"
                  placeholder="e.g., Product Roadmap"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && createBoard()}
                  autoFocus
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowNewBoard(false)}
                  className="btn-ghost"
                >
                  Cancel
                </button>
                <button onClick={createBoard} className="btn-primary">
                  Create Board
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
