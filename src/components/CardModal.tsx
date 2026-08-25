"use client";

import { useState, useEffect, useRef } from "react";
import { Card } from "@/lib/types";
import {
  X,
  Trash2,
  Tag,
  Palette,
  AlignLeft,
  Calendar,
  Save,
} from "lucide-react";

interface CardModalProps {
  card: Card;
  listTitle: string;
  onClose: () => void;
  onUpdate: (data: {
    title?: string;
    description?: string;
    color?: string;
    tags?: string[];
  }) => void;
  onDelete: () => void;
}

const COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f472b6",
];

const SUGGESTED_TAGS = [
  "urgent",
  "bug",
  "feature",
  "enhancement",
  "documentation",
  "testing",
  "research",
  "design",
  "backend",
  "frontend",
  "devops",
  "database",
  "auth",
  "setup",
  "docs",
];

export default function CardModal({
  card,
  listTitle,
  onClose,
  onUpdate,
  onDelete,
}: CardModalProps) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || "");
  const [color, setColor] = useState(card.color || "");
  const [tags, setTags] = useState<string[]>(card.tags || []);
  const [newTag, setNewTag] = useState("");
  const [showColors, setShowColors] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const hasChanges =
    title !== card.title ||
    description !== (card.description || "") ||
    color !== (card.color || "") ||
    JSON.stringify(tags) !== JSON.stringify(card.tags || []);

  const handleSave = () => {
    if (!title.trim()) return;
    onUpdate({
      title: title.trim(),
      description: description.trim() || undefined,
      color: color || undefined,
      tags: tags.length > 0 ? tags : undefined,
    });
  };

  const addTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  return (
    <div
      className="modal-overlay"
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="modal-content max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-500 font-medium mb-1">
              in list <span className="text-slate-400">{listTitle}</span>
            </p>
            <input
              className="text-xl font-bold text-white bg-transparent border-none outline-none w-full focus:ring-0 p-0"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title"
            />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors ml-2"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Color strip */}
        {color && (
          <div
            className="h-1.5 rounded-full mb-6 -mt-2"
            style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
          />
        )}

        <div className="space-y-6">
          {/* Description */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlignLeft className="w-4 h-4 text-slate-400" />
              <h4 className="text-sm font-semibold text-slate-300">Description</h4>
            </div>
            <textarea
              className="textarea text-sm"
              rows={3}
              placeholder="Add a more detailed description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Color */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-slate-400" />
                <h4 className="text-sm font-semibold text-slate-300">Color</h4>
              </div>
              {color && (
                <button
                  onClick={() => setColor("")}
                  className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c === color ? "" : c)}
                  className={`w-7 h-7 rounded-lg transition-all duration-200 ${
                    color === c
                      ? "ring-2 ring-white/50 ring-offset-2 ring-offset-[#1e1e3f] scale-110"
                      : "hover:scale-110 opacity-60 hover:opacity-100"
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-slate-400" />
              <h4 className="text-sm font-semibold text-slate-300">Tags</h4>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 flex items-center gap-1.5 group/tag"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="opacity-0 group-hover/tag:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                className="input text-xs py-1.5"
                placeholder="Add a tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addTag(newTag.trim().toLowerCase());
                }}
              />
            </div>

            <div className="flex flex-wrap gap-1 mt-2">
              {SUGGESTED_TAGS.filter((t) => !tags.includes(t))
                .slice(0, 8)
                .map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-slate-500 hover:text-slate-300 hover:bg-white/[0.08] border border-white/[0.06] transition-all"
                  >
                    + {tag}
                  </button>
                ))}
            </div>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-4 text-xs text-slate-600 pt-2 border-t border-white/[0.04]">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Created {new Date(card.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Updated {new Date(card.updatedAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.06]">
          <div>
            {showDeleteConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-400">Delete this card?</span>
                <button
                  onClick={onDelete}
                  className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors font-medium"
                >
                  Yes, delete
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-xs px-3 py-1.5 rounded-lg hover:bg-white/[0.06] text-slate-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-ghost text-sm">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges || !title.trim()}
              className={`btn-primary text-sm flex items-center gap-1.5 ${
                !hasChanges || !title.trim() ? "opacity-40 cursor-not-allowed" : ""
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
