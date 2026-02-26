export type CardStatus = 'draft' | 'finished';
export type CharacterStatus = 'alive' | 'dead' | 'missing' | 'unknown';

export interface Tag {
  id: string;
  label: string;
  color: string;
}

export interface PlotCard {
  id: string;
  title: string;
  synopsis: string; // Markdown content
  time?: string; // Narrative time or chapter number
  location?: string;
  wordCountEstimate?: number;
  status: CardStatus;
  characterIds: string[];
  tagIds: string[];
}

export interface Character {
  id: string;
  name: string;
  role?: string; // Keeping for backward compatibility if needed, or map to faction
  faction?: string;
  coreMotivation?: string;
  status: CharacterStatus;
  description?: string;
  traits?: string[]; // Keeping for backward compatibility
}

export interface KanbanColumn {
  id: string;
  title: string;
  cardIds: string[];
}

export interface WritingStats {
  date: string; // YYYY-MM-DD
  totalWords: number; // Total characters in manuscript at end of day
}

export interface Inspiration {
  id: string;
  content: string;
  timestamp: number;
  tags: string[];
}

export interface CharacterRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  label: string; // e.g., "Friend", "Enemy", "Mentor"
  description?: string;
}

export interface ProjectMetadata {
  id: string;
  title: string;
  lastModified: number;
  wordCount: number;
  description?: string;
}

export interface ProjectData {
  cards: Record<string, PlotCard>;
  columns: Record<string, KanbanColumn>;
  columnOrder: string[];
  characters: Character[];
  relationships: CharacterRelationship[];
  tags: Tag[];
  stats: WritingStats[];
  inspirations: Inspiration[];
}

// Legacy types for backward compatibility during migration, or if we keep the manuscript editor
export interface Chapter {
  id: string;
  title: string;
  content: string;
  summary?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
