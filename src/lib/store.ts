import { Board, List, Card } from "./types";
import { v4 as uuidv4 } from "uuid";

const boards: Map<string, Board> = new Map();

function seedData() {
  const boardId = uuidv4();
  const now = new Date().toISOString();

  const lists: List[] = [
    {
      id: uuidv4(),
      title: "To Do",
      boardId,
      order: 0,
      color: "#6366f1",
      cards: [
        {
          id: uuidv4(),
          title: "Research competitor products",
          description: "Analyze top 5 competitors and their features",
          listId: "",
          order: 0,
          color: "#f472b6",
          tags: ["research"],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          title: "Design system tokens",
          description: "Create color, spacing, and typography tokens",
          listId: "",
          order: 1,
          color: "#34d399",
          tags: ["design"],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          title: "Set up CI/CD pipeline",
          description: "Configure GitHub Actions for automated deployments",
          listId: "",
          order: 2,
          color: "#fbbf24",
          tags: ["devops"],
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      id: uuidv4(),
      title: "In Progress",
      boardId,
      order: 1,
      color: "#f59e0b",
      cards: [
        {
          id: uuidv4(),
          title: "Build authentication flow",
          description: "Implement login, signup, and password reset",
          listId: "",
          order: 0,
          color: "#60a5fa",
          tags: ["backend", "auth"],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          title: "Create dashboard layout",
          description: "Responsive sidebar with navigation",
          listId: "",
          order: 1,
          color: "#a78bfa",
          tags: ["frontend"],
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      id: uuidv4(),
      title: "Review",
      boardId,
      order: 2,
      color: "#8b5cf6",
      cards: [
        {
          id: uuidv4(),
          title: "API documentation",
          description: "Write OpenAPI specs for all endpoints",
          listId: "",
          order: 0,
          color: "#fb923c",
          tags: ["docs"],
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      id: uuidv4(),
      title: "Done",
      boardId,
      order: 3,
      color: "#10b981",
      cards: [
        {
          id: uuidv4(),
          title: "Project scaffolding",
          description: "Initialize Next.js with TypeScript and Tailwind",
          listId: "",
          order: 0,
          color: "#2dd4bf",
          tags: ["setup"],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          title: "Database schema design",
          description: "Design ERD for boards, lists, and cards",
          listId: "",
          order: 1,
          color: "#e879f9",
          tags: ["database"],
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
  ];

  lists.forEach((list) => {
    list.cards.forEach((card) => {
      card.listId = list.id;
    });
  });

  const board: Board = {
    id: boardId,
    title: "My Project Board",
    description: "A Trello-style kanban board",
    lists,
    createdAt: now,
    updatedAt: now,
    background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
  };

  boards.set(boardId, board);
}

seedData();

export function getAllBoards(): Board[] {
  return Array.from(boards.values());
}

export function getBoard(id: string): Board | undefined {
  return boards.get(id);
}

export function createBoard(title: string, description?: string): Board {
  const now = new Date().toISOString();
  const board: Board = {
    id: uuidv4(),
    title,
    description,
    lists: [],
    createdAt: now,
    updatedAt: now,
  };
  boards.set(board.id, board);
  return board;
}

export function updateBoard(id: string, data: Partial<Board>): Board | undefined {
  const board = boards.get(id);
  if (!board) return undefined;
  const updated = { ...board, ...data, updatedAt: new Date().toISOString() };
  boards.set(id, updated);
  return updated;
}

export function deleteBoard(id: string): boolean {
  return boards.delete(id);
}

export function createList(boardId: string, title: string): List | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const list: List = {
    id: uuidv4(),
    title,
    boardId,
    order: board.lists.length,
    cards: [],
  };
  board.lists.push(list);
  board.updatedAt = new Date().toISOString();
  return list;
}

export function updateList(boardId: string, listId: string, data: Partial<List>): List | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const listIndex = board.lists.findIndex((l) => l.id === listId);
  if (listIndex === -1) return undefined;
  board.lists[listIndex] = { ...board.lists[listIndex], ...data };
  board.updatedAt = new Date().toISOString();
  return board.lists[listIndex];
}

export function deleteList(boardId: string, listId: string): boolean {
  const board = boards.get(boardId);
  if (!board) return false;
  const index = board.lists.findIndex((l) => l.id === listId);
  if (index === -1) return false;
  board.lists.splice(index, 1);
  board.updatedAt = new Date().toISOString();
  return true;
}

export function reorderLists(boardId: string, listIds: string[]): List[] | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const listMap = new Map(board.lists.map((l) => [l.id, l]));
  const reordered: List[] = [];
  listIds.forEach((id, index) => {
    const list = listMap.get(id);
    if (list) {
      list.order = index;
      reordered.push(list);
    }
  });
  board.lists = reordered;
  board.updatedAt = new Date().toISOString();
  return reordered;
}

export function createCard(boardId: string, listId: string, title: string, description?: string, color?: string, tags?: string[]): Card | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const list = board.lists.find((l) => l.id === listId);
  if (!list) return undefined;
  const now = new Date().toISOString();
  const card: Card = {
    id: uuidv4(),
    title,
    description,
    listId,
    order: list.cards.length,
    color,
    tags,
    createdAt: now,
    updatedAt: now,
  };
  list.cards.push(card);
  board.updatedAt = now;
  return card;
}

export function updateCard(boardId: string, listId: string, cardId: string, data: Partial<Card>): Card | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const list = board.lists.find((l) => l.id === listId);
  if (!list) return undefined;
  const cardIndex = list.cards.findIndex((c) => c.id === cardId);
  if (cardIndex === -1) return undefined;
  list.cards[cardIndex] = { ...list.cards[cardIndex], ...data, updatedAt: new Date().toISOString() };
  board.updatedAt = new Date().toISOString();
  return list.cards[cardIndex];
}

export function deleteCard(boardId: string, listId: string, cardId: string): boolean {
  const board = boards.get(boardId);
  if (!board) return false;
  const list = board.lists.find((l) => l.id === listId);
  if (!list) return false;
  const index = list.cards.findIndex((c) => c.id === cardId);
  if (index === -1) return false;
  list.cards.splice(index, 1);
  board.updatedAt = new Date().toISOString();
  return true;
}

export function reorderCards(boardId: string, listId: string, cardIds: string[]): Card[] | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const list = board.lists.find((l) => l.id === listId);
  if (!list) return undefined;
  const cardMap = new Map(list.cards.map((c) => [c.id, c]));
  const reordered: Card[] = [];
  cardIds.forEach((id, index) => {
    const card = cardMap.get(id);
    if (card) {
      card.order = index;
      card.listId = listId;
      reordered.push(card);
    }
  });
  list.cards = reordered;
  board.updatedAt = new Date().toISOString();
  return reordered;
}

export function moveCard(
  boardId: string,
  cardId: string,
  fromListId: string,
  toListId: string,
  newIndex: number
): { card: Card; fromList: List; toList: List } | undefined {
  const board = boards.get(boardId);
  if (!board) return undefined;
  const fromList = board.lists.find((l) => l.id === fromListId);
  const toList = board.lists.find((l) => l.id === toListId);
  if (!fromList || !toList) return undefined;

  const cardIndex = fromList.cards.findIndex((c) => c.id === cardId);
  if (cardIndex === -1) return undefined;

  const [card] = fromList.cards.splice(cardIndex, 1);
  card.listId = toListId;
  card.order = newIndex;
  card.updatedAt = new Date().toISOString();

  toList.cards.splice(newIndex, 0, card);
  toList.cards.forEach((c, i) => (c.order = i));
  fromList.cards.forEach((c, i) => (c.order = i));

  board.updatedAt = new Date().toISOString();
  return { card, fromList, toList };
}
