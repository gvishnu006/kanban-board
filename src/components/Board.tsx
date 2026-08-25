"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { Board as BoardType, Card, List } from "@/lib/types";
import Column from "./Column";
import KanbanCard from "./Card";
import AddColumn from "./AddColumn";

interface BoardProps {
  board: BoardType;
  onRefresh: () => void;
}

export default function Board({ board, onRefresh }: BoardProps) {
  const [lists, setLists] = useState<List[]>(board.lists);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeListId, setActiveListId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      for (const list of lists) {
        const card = list.cards.find((c) => c.id === active.id);
        if (card) {
          setActiveCard(card);
          setActiveListId(list.id);
          break;
        }
      }
    },
    [lists]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over || !activeCard) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      let sourceListIndex = -1;
      let destListIndex = -1;
      let sourceCardIndex = -1;
      let destCardIndex = -1;

      for (let i = 0; i < lists.length; i++) {
        const cardIdx = lists[i].cards.findIndex((c) => c.id === activeId);
        if (cardIdx !== -1) {
          sourceListIndex = i;
          sourceCardIndex = cardIdx;
        }
        const overCardIdx = lists[i].cards.findIndex((c) => c.id === overId);
        if (overCardIdx !== -1) {
          destListIndex = i;
          destCardIndex = overCardIdx;
        }
        if (lists[i].id === overId) {
          destListIndex = i;
          destCardIndex = lists[i].cards.length;
        }
      }

      if (sourceListIndex === -1 || destListIndex === -1) return;
      if (sourceListIndex === destListIndex) return;

      setLists((prev) => {
        const newLists: List[] = JSON.parse(JSON.stringify(prev));
        const [movedCard] = newLists[sourceListIndex].cards.splice(
          sourceCardIndex,
          1
        );
        movedCard.listId = newLists[destListIndex].id;
        if (destCardIndex >= newLists[destListIndex].cards.length) {
          newLists[destListIndex].cards.push(movedCard);
        } else {
          newLists[destListIndex].cards.splice(destCardIndex, 0, movedCard);
        }
        newLists[destListIndex].cards.forEach(
          (c: Card, i: number) => (c.order = i)
        );
        newLists[sourceListIndex].cards.forEach(
          (c: Card, i: number) => (c.order = i)
        );
        return newLists;
      });
    },
    [activeCard, lists]
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveCard(null);
      setActiveListId(null);

      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      if (activeId === overId) return;

      let sourceListIndex = -1;
      let destListIndex = -1;
      let sourceCardIndex = -1;
      let destCardIndex = -1;

      for (let i = 0; i < lists.length; i++) {
        const cardIdx = lists[i].cards.findIndex((c) => c.id === activeId);
        if (cardIdx !== -1) {
          sourceListIndex = i;
          sourceCardIndex = cardIdx;
        }
        const overCardIdx = lists[i].cards.findIndex((c) => c.id === overId);
        if (overCardIdx !== -1) {
          destListIndex = i;
          destCardIndex = overCardIdx;
        }
        if (lists[i].id === overId) {
          destListIndex = i;
          destCardIndex = lists[i].cards.length;
        }
      }

      if (sourceListIndex === -1) return;

      if (sourceListIndex === destListIndex && sourceCardIndex !== destCardIndex) {
        const listId = lists[sourceListIndex].id;
        const cardIds = [...lists[sourceListIndex].cards.map((c) => c.id)];
        const [movedId] = cardIds.splice(sourceCardIndex, 1);
        if (destCardIndex !== undefined && destCardIndex >= 0) {
          cardIds.splice(destCardIndex > sourceCardIndex ? destCardIndex - 1 : destCardIndex, 0, movedId);
        } else {
          cardIds.push(movedId);
        }

        setLists((prev) => {
          const newLists: List[] = JSON.parse(JSON.stringify(prev));
          const list = newLists.find((l) => l.id === listId);
          if (list) {
            const cardMap = new Map(list.cards.map((c) => [c.id, c]));
            const reordered: Card[] = [];
            cardIds.forEach((id: string, index: number) => {
              const card = cardMap.get(id);
              if (card) {
                card.order = index;
                reordered.push(card);
              }
            });
            list.cards = reordered;
          }
          return newLists;
        });

        await fetch(`/api/boards/${board.id}/lists/${listId}/reorder`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cardIds }),
        });
      } else if (sourceListIndex !== destListIndex && destListIndex !== undefined) {
        const fromListId = lists[sourceListIndex].id;
        const toListId = lists[destListIndex].id;
        const newIndex = destCardIndex !== undefined ? destCardIndex : lists[destListIndex].cards.length;

        await fetch(`/api/boards/${board.id}/cards/move`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cardId: activeId,
            fromListId,
            toListId,
            newIndex,
          }),
        });
      }

      onRefresh();
    },
    [lists, board.id, onRefresh]
  );

  const handleListReorder = useCallback(
    async (oldIndex: number, newIndex: number) => {
      setLists((prev) => {
        const newLists = [...prev];
        const [moved] = newLists.splice(oldIndex, 1);
        newLists.splice(newIndex, 0, moved);
        return newLists;
      });

      const listIds = lists
        .map((l) => l.id)
        .filter((_, i) => i !== oldIndex);
      listIds.splice(newIndex, 0, lists[oldIndex].id);

      await fetch(`/api/boards/${board.id}/lists/reorder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listIds }),
      });
    },
    [lists, board.id]
  );

  const handleAddCard = useCallback(
    async (listId: string, title: string, description?: string) => {
      const res = await fetch(
        `/api/boards/${board.id}/lists/${listId}/cards`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description }),
        }
      );
      if (res.ok) onRefresh();
    },
    [board.id, onRefresh]
  );

  const handleUpdateCard = useCallback(
    async (
      listId: string,
      cardId: string,
      data: { title?: string; description?: string; color?: string; tags?: string[] }
    ) => {
      const res = await fetch(
        `/api/boards/${board.id}/lists/${listId}/cards/${cardId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );
      if (res.ok) onRefresh();
    },
    [board.id, onRefresh]
  );

  const handleDeleteCard = useCallback(
    async (listId: string, cardId: string) => {
      const res = await fetch(
        `/api/boards/${board.id}/lists/${listId}/cards/${cardId}`,
        { method: "DELETE" }
      );
      if (res.ok) onRefresh();
    },
    [board.id, onRefresh]
  );

  const handleAddList = useCallback(
    async (title: string) => {
      const res = await fetch(`/api/boards/${board.id}/lists`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (res.ok) onRefresh();
    },
    [board.id, onRefresh]
  );

  const handleUpdateList = useCallback(
    async (listId: string, title: string) => {
      const res = await fetch(
        `/api/boards/${board.id}/lists/${listId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        }
      );
      if (res.ok) onRefresh();
    },
    [board.id, onRefresh]
  );

  const handleDeleteList = useCallback(
    async (listId: string) => {
      const res = await fetch(
        `/api/boards/${board.id}/lists/${listId}`,
        { method: "DELETE" }
      );
      if (res.ok) onRefresh();
    },
    [board.id, onRefresh]
  );

  const listIds = lists.map((l) => l.id);

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold text-white">{board.title}</h2>
          {board.description && (
            <p className="text-sm text-slate-400 mt-0.5">
              {board.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>{lists.length} lists</span>
          <span className="w-1 h-1 rounded-full bg-slate-600" />
          <span>
            {lists.reduce((acc, l) => acc + l.cards.length, 0)} cards
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden px-6 pb-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 items-start h-full stagger-enter">
            <SortableContext
              items={listIds}
              strategy={horizontalListSortingStrategy}
            >
              {lists.map((list, index) => (
                <Column
                  key={list.id}
                  list={list}
                  index={index}
                  onAddCard={handleAddCard}
                  onUpdateCard={handleUpdateCard}
                  onDeleteCard={handleDeleteCard}
                  onUpdateList={handleUpdateList}
                  onDeleteList={handleDeleteList}
                  onReorder={handleListReorder}
                  isDragging={activeListId === list.id}
                />
              ))}
            </SortableContext>
            <AddColumn onAdd={handleAddList} />
          </div>

          <DragOverlay dropAnimation={{
            duration: 250,
            easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
          }}>
            {activeCard ? (
              <div className="dragging">
                <KanbanCard card={activeCard} isOverlay />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
