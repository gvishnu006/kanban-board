"use client";

import { useState, useRef, useEffect } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { List, Card } from "@/lib/types";
import KanbanCard from "./Card";
import AddCard from "./AddCard";
import CardModal from "./CardModal";
import {
  Plus,
  MoreHorizontal,
  Trash2,
  GripVertical,
  Pencil,
  Check,
  X,
} from "lucide-react";

interface ColumnProps {
  list: List;
  index: number;
  onAddCard: (listId: string, title: string, description?: string) => void;
  onUpdateCard: (
    listId: string,
    cardId: string,
    data: { title?: string; description?: string; color?: string; tags?: string[] }
  ) => void;
  onDeleteCard: (listId: string, cardId: string) => void;
  onUpdateList: (listId: string, title: string) => void;
  onDeleteList: (listId: string) => void;
  onReorder: (oldIndex: number, newIndex: number) => void;
  isDragging: boolean;
}

const COLUMN_COLORS = [
  "from-indigo-500 to-indigo-600",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-600",
  "from-emerald-500 to-green-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-blue-600",
];

export default function Column({
  list,
  index,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onUpdateList,
  onDeleteList,
  isDragging,
}: ColumnProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: list.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const colorIndex = index % COLUMN_COLORS.length;
  const gradientColor = list.color
    ? ""
    : COLUMN_COLORS[colorIndex];

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle.trim() !== list.title) {
      onUpdateList(list.id, editTitle.trim());
    } else {
      setEditTitle(list.title);
    }
    setIsEditing(false);
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`flex-shrink-0 w-[300px] flex flex-col rounded-2xl glass ${
          isSortableDragging ? "opacity-40 scale-95" : ""
        } ${isDragging ? "ring-2 ring-indigo-500/30" : ""} transition-all duration-200`}
      >
        {/* Column Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between group">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button
              className="cursor-grab active:cursor-grabbing p-1 rounded-md hover:bg-white/[0.06] opacity-0 group-hover:opacity-100 transition-all"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="w-4 h-4 text-slate-500" />
            </button>

            {list.color && (
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: list.color }}
              />
            )}
            {!list.color && (
              <div
                className={`w-2.5 h-2.5 rounded-full flex-shrink-0 bg-gradient-to-r ${gradientColor}`}
              />
            )}

            {isEditing ? (
              <div className="flex items-center gap-1 flex-1">
                <input
                  ref={inputRef}
                  className="input py-1 px-2 text-sm font-semibold"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTitle();
                    if (e.key === "Escape") {
                      setEditTitle(list.title);
                      setIsEditing(false);
                    }
                  }}
                  onBlur={handleSaveTitle}
                />
              </div>
            ) : (
              <h3
                className="font-semibold text-sm text-slate-200 truncate cursor-pointer hover:text-white transition-colors"
                onDoubleClick={() => setIsEditing(true)}
              >
                {list.title}
              </h3>
            )}

            <span className="text-xs text-slate-500 font-medium bg-white/[0.04] px-2 py-0.5 rounded-full">
              {list.cards.length}
            </span>
          </div>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] opacity-0 group-hover:opacity-100 transition-all"
            >
              <MoreHorizontal className="w-4 h-4 text-slate-400" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 rounded-xl glass-strong border border-white/[0.08] shadow-2xl z-50 py-1.5 animate-in">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-white/[0.06] flex items-center gap-2 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Rename list
                </button>
                <div className="mx-3 my-1 h-px bg-white/[0.06]" />
                <button
                  onClick={() => {
                    onDeleteList(list.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete list
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Cards */}
        <div className="flex-1 overflow-y-auto px-3 pb-2 min-h-[40px] max-h-[calc(100vh-260px)]">
          <SortableContext
            items={list.cards.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {list.cards.map((card) => (
                <KanbanCard
                  key={card.id}
                  card={card}
                  onClick={() => setSelectedCard(card)}
                />
              ))}
            </div>
          </SortableContext>

          {list.cards.length === 0 && (
            <div className="py-8 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-white/[0.03] border border-dashed border-white/[0.08] flex items-center justify-center mb-3">
                <Plus className="w-5 h-5 text-slate-600" />
              </div>
              <p className="text-xs text-slate-600">No cards yet</p>
            </div>
          )}
        </div>

        {/* Add Card */}
        <div className="px-3 pb-3">
          <AddCard onAdd={(title, desc) => onAddCard(list.id, title, desc)} />
        </div>
      </div>

      {/* Card Modal */}
      {selectedCard && (
        <CardModal
          card={selectedCard}
          listTitle={list.title}
          onClose={() => setSelectedCard(null)}
          onUpdate={(data) => {
            onUpdateCard(list.id, selectedCard.id, data);
            setSelectedCard(null);
          }}
          onDelete={() => {
            onDeleteCard(list.id, selectedCard.id);
            setSelectedCard(null);
          }}
        />
      )}
    </>
  );
}
