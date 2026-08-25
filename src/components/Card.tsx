"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "@/lib/types";
import {
  Clock,
  Tag,
  MessageSquare,
  GripVertical,
} from "lucide-react";

interface CardProps {
  card: Card;
  onClick?: () => void;
  isOverlay?: boolean;
}

const TAG_COLORS: Record<string, string> = {
  research: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  design: "bg-pink-500/15 text-pink-400 border-pink-500/20",
  devops: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  backend: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  frontend: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  auth: "bg-red-500/15 text-red-400 border-red-500/20",
  docs: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  setup: "bg-teal-500/15 text-teal-400 border-teal-500/20",
  database: "bg-purple-500/15 text-purple-400 border-purple-500/20",
};

export default function KanbanCard({ card, onClick, isOverlay }: CardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, disabled: isOverlay });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className={`group relative rounded-xl cursor-pointer transition-all duration-200 ${
        isDragging ? "opacity-30 scale-95" : ""
      } ${isOverlay ? "shadow-2xl shadow-black/40" : ""}`}
      onClick={onClick}
    >
      <div
        className={`relative rounded-xl overflow-hidden ${
          isOverlay
            ? "glass-strong"
            : "bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] hover:border-white/[0.1]"
        } transition-all duration-200 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5`}
      >
        {/* Color accent bar */}
        {card.color && (
          <div
            className="h-1 w-full"
            style={{
              background: `linear-gradient(90deg, ${card.color}, ${card.color}88)`,
            }}
          />
        )}

        <div className="p-3.5">
          {/* Drag handle */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-slate-200 leading-snug line-clamp-2">
                {card.title}
              </p>
              {card.description && (
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {card.description}
                </p>
              )}
            </div>
            <button
              className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-white/[0.08] transition-all flex-shrink-0 cursor-grab active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>

          {/* Tags */}
          {card.tags && card.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {card.tags.map((tag) => (
                <span
                  key={tag}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    TAG_COLORS[tag] || "bg-slate-500/15 text-slate-400 border-slate-500/20"
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-white/[0.04]">
            <div className="flex items-center gap-1 text-slate-600">
              <Clock className="w-3 h-3" />
              <span className="text-[10px]">
                {new Date(card.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            {card.description && (
              <div className="flex items-center gap-1 text-slate-600">
                <MessageSquare className="w-3 h-3" />
                <span className="text-[10px]">Has description</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
