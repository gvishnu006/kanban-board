export interface Card {
  id: string;
  title: string;
  description?: string;
  listId: string;
  order: number;
  color?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: string;
  title: string;
  boardId: string;
  order: number;
  cards: Card[];
  color?: string;
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  lists: List[];
  createdAt: string;
  updatedAt: string;
  background?: string;
}

export type WSMessage =
  | { type: "CARD_MOVED"; boardId: string; cardId: string; fromListId: string; toListId: string; newOrder: number }
  | { type: "CARD_CREATED"; boardId: string; card: Card }
  | { type: "CARD_UPDATED"; boardId: string; card: Card }
  | { type: "CARD_DELETED"; boardId: string; cardId: string; listId: string }
  | { type: "LIST_CREATED"; boardId: string; list: List }
  | { type: "LIST_UPDATED"; boardId: string; list: List }
  | { type: "LIST_DELETED"; boardId: string; listId: string }
  | { type: "LISTS_REORDERED"; boardId: string; lists: List[] }
  | { type: "CARDS_REORDERED"; boardId: string; listId: string; cards: Card[] }
  | { type: "BOARD_UPDATED"; boardId: string; board: Partial<Board> };
