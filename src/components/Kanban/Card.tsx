import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PlotCard, Tag } from '../../types';
import { cn } from '../../lib/utils';
import ReactMarkdown from 'react-markdown';
import { GripVertical, Clock, MapPin, Hash } from 'lucide-react';

interface CardProps {
  card: PlotCard;
  tags: Tag[];
  onClick: (card: PlotCard) => void;
}

export const Card: React.FC<CardProps> = ({ card, tags, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { type: 'Card', card } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const cardTags = tags.filter(t => card.tagIds.includes(t.id));

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-stone-50 border-2 border-indigo-500 opacity-50 h-[150px] rounded-xl shadow-lg"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative bg-white border border-stone-200 rounded-xl p-3 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer flex flex-col gap-2",
        card.status === 'finished' && "bg-stone-50"
      )}
      onClick={() => onClick(card)}
    >
      {/* Drag Handle */}
      <div 
        {...attributes} 
        {...listeners}
        className="absolute top-2 right-2 p-1 text-stone-300 hover:text-stone-500 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical size={14} />
      </div>

      <div className="pr-6">
        <h4 className="font-semibold text-stone-800 text-sm leading-tight mb-1 line-clamp-2">
          {card.title || 'Untitled Card'}
        </h4>
        <div className="text-xs text-stone-500 line-clamp-3 prose prose-xs prose-stone">
          <ReactMarkdown>{card.synopsis || '*No synopsis*'}</ReactMarkdown>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mt-1">
        {cardTags.map(tag => (
          <span 
            key={tag.id} 
            className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", tag.color)}
          >
            {tag.label}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-3 text-[10px] text-stone-400 mt-1 border-t border-stone-100 pt-2">
        {card.time && (
          <div className="flex items-center gap-1" title="Time/Chapter">
            <Clock size={10} />
            <span className="truncate max-w-[60px]">{card.time}</span>
          </div>
        )}
        {card.location && (
          <div className="flex items-center gap-1" title="Location">
            <MapPin size={10} />
            <span className="truncate max-w-[60px]">{card.location}</span>
          </div>
        )}
        {card.wordCountEstimate && (
          <div className="flex items-center gap-1 ml-auto" title="Word Count">
            <Hash size={10} />
            <span>{card.wordCountEstimate}</span>
          </div>
        )}
      </div>
    </div>
  );
};
