"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X } from "lucide-react";

interface AddColumnProps {
  onAdd: (title: string) => void;
}

export default function AddColumn({ onAdd }: AddColumnProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim());
      setTitle("");
      setIsOpen(false);
    }
  };

  const handleCancel = () => {
    setTitle("");
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex-shrink-0 w-[300px] h-[120px] rounded-2xl border-2 border-dashed border-white/[0.06] hover:border-indigo-500/30 flex items-center justify-center gap-2 text-slate-500 hover:text-indigo-400 transition-all duration-300 group hover:bg-white/[0.02]"
      >
        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
        <span className="text-sm font-medium">Add List</span>
      </button>
    );
  }

  return (
    <div className="flex-shrink-0 w-[300px] rounded-2xl glass-strong border border-white/[0.08] p-4 column-enter">
      <input
        ref={inputRef}
        className="input text-sm mb-3"
        placeholder="List name..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") handleCancel();
        }}
      />
      <div className="flex items-center gap-2">
        <button onClick={handleSubmit} className="btn-primary text-xs py-1.5 px-4">
          Add List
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
