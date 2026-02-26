import React, { useMemo } from 'react';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { KanbanColumn, PlotCard, Tag } from '../../types';
import { Card } from './Card';
import { Plus, MoreHorizontal } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ColumnProps {
  column: KanbanColumn;
  cards: PlotCard[];
  tags: Tag[];
  onAddCard: (columnId: string) => void;
  onCardClick: (card: PlotCard) => void;
}

export const Column: React.FC<ColumnProps> = ({ column, cards, tags, onAddCard, onCardClick }) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const cardIds = useMemo(() => cards.map((c) => c.id), [cards]);

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-stone-100/50 w-[300px] h-[500px] max-h-full rounded-xl border-2 border-indigo-500 opacity-50 flex-shrink-0"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-stone-100 w-[300px] h-full max-h-full rounded-xl flex flex-col flex-shrink-0 shadow-sm border border-stone-200"
    >
      {/* Column Header */}
      <div 
        {...attributes} 
        {...listeners}
        className="p-3 font-semibold text-stone-700 flex items-center justify-between cursor-grab active:cursor-grabbing border-b border-stone-200/50 bg-stone-100 rounded-t-xl"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm uppercase tracking-wide">{column.title}</span>
          <span className="bg-stone-200 text-stone-500 text-xs px-2 py-0.5 rounded-full font-mono">
            {cards.length}
          </span>
        </div>
        <button className="p-1 hover:bg-stone-200 rounded text-stone-400 hover:text-stone-600">
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Cards Container */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-stone-300 scrollbar-track-transparent">
        <SortableContext items={cardIds}>
          {cards.map((card) => (
            <Card 
              key={card.id} 
              card={card} 
              tags={tags} 
              onClick={onCardClick}
            />
          ))}
        </SortableContext>
      </div>

      {/* Footer / Add Button */}
      <div className="p-2 border-t border-stone-200/50">
        <button
          onClick={() => onAddCard(column.id)}
          className="w-full py-2 flex items-center justify-center gap-2 text-stone-500 hover:bg-stone-200 hover:text-stone-700 rounded-lg transition-colors text-sm font-medium"
        >
          <Plus size={16} />
          添加卡片
        </button>
      </div>
    </div>
  );
};
