"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X } from "lucide-react";

interface AddCardProps {
  onAdd: (title: string, description?: string) => void;
}

export default function AddCard({ onAdd }: AddCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim(), description.trim() || undefined);
      setTitle("");
      setDescription("");
      setIsOpen(false);
    }
  };

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] border border-transparent hover:border-white/[0.06] transition-all duration-200 group"
      >
        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
        <span>Add a card</span>
      </button>
    );
  }

  return (
    <div className="add-card-form rounded-xl glass-strong border border-white/[0.08] overflow-hidden">
      <div className="p-3 space-y-2.5">
        <input
          ref={inputRef}
          className="input text-sm py-2"
          placeholder="Card title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) handleSubmit();
            if (e.key === "Escape") handleCancel();
          }}
        />
        <input
          className="input text-xs py-1.5"
          placeholder="Add a description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
            if (e.key === "Escape") handleCancel();
          }}
        />
      </div>
      <div className="flex items-center gap-2 px-3 pb-3">
        <button
          onClick={handleSubmit}
          className="btn-primary text-xs py-1.5 px-4"
        >
          Add
        </button>
        <button
          onClick={handleCancel}
          className="p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
}
