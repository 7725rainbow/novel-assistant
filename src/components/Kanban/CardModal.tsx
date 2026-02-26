import React, { useState, useEffect } from 'react';
import { PlotCard, Tag, Character } from '../../types';
import { X, Trash2, Save } from 'lucide-react';
import { cn } from '../../lib/utils';

interface CardModalProps {
  card: PlotCard;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedCard: PlotCard) => void;
  onDelete: (cardId: string) => void;
  allTags: Tag[];
  allCharacters: Character[];
}

export const CardModal: React.FC<CardModalProps> = ({
  card,
  isOpen,
  onClose,
  onSave,
  onDelete,
  allTags,
  allCharacters,
}) => {
  const [editedCard, setEditedCard] = useState<PlotCard>(card);

  useEffect(() => {
    setEditedCard(card);
  }, [card]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(editedCard);
    onClose();
  };

  const toggleTag = (tagId: string) => {
    setEditedCard(prev => {
      const newTags = prev.tagIds.includes(tagId)
        ? prev.tagIds.filter(id => id !== tagId)
        : [...prev.tagIds, tagId];
      return { ...prev, tagIds: newTags };
    });
  };

  const toggleCharacter = (charId: string) => {
    setEditedCard(prev => {
      const newChars = prev.characterIds.includes(charId)
        ? prev.characterIds.filter(id => id !== charId)
        : [...prev.characterIds, charId];
      return { ...prev, characterIds: newChars };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone-200">
          <input
            type="text"
            value={editedCard.title}
            onChange={(e) => setEditedCard({ ...editedCard, title: e.target.value })}
            className="text-xl font-bold text-stone-800 bg-transparent border-none focus:ring-0 w-full placeholder-stone-400"
            placeholder="卡片标题"
          />
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onDelete(card.id)}
              className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="删除卡片"
            >
              <Trash2 size={20} />
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Metadata Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase mb-1">时间 / 章节</label>
              <input
                type="text"
                value={editedCard.time || ''}
                onChange={(e) => setEditedCard({ ...editedCard, time: e.target.value })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                placeholder="例如：第一章，上午10点"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase mb-1">地点</label>
              <input
                type="text"
                value={editedCard.location || ''}
                onChange={(e) => setEditedCard({ ...editedCard, location: e.target.value })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                placeholder="例如：旧酒馆"
              />
            </div>
          </div>

          {/* Synopsis */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase mb-1">剧情梗概 (Markdown)</label>
            <textarea
              value={editedCard.synopsis}
              onChange={(e) => setEditedCard({ ...editedCard, synopsis: e.target.value })}
              className="w-full h-40 px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
              placeholder="描述这一幕发生了什么..."
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase mb-2">标签</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium border transition-all",
                    editedCard.tagIds.includes(tag.id) 
                      ? tag.color + " border-transparent ring-2 ring-offset-1 ring-indigo-500/30"
                      : "bg-white border-stone-200 text-stone-500 hover:border-stone-300"
                  )}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Characters */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase mb-2">登场角色</label>
            <div className="flex flex-wrap gap-2">
              {allCharacters.map(char => (
                <button
                  key={char.id}
                  onClick={() => toggleCharacter(char.id)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-medium border transition-all flex items-center gap-2",
                    editedCard.characterIds.includes(char.id)
                      ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                      : "bg-white border-stone-200 text-stone-500 hover:border-stone-300"
                  )}
                >
                  <div className={cn("w-2 h-2 rounded-full", editedCard.characterIds.includes(char.id) ? "bg-indigo-500" : "bg-stone-300")} />
                  {char.name}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 flex justify-end gap-3 bg-stone-50 rounded-b-2xl">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-stone-600 hover:bg-stone-200 rounded-lg text-sm font-medium transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm flex items-center gap-2 transition-colors"
          >
            <Save size={16} />
            保存更改
          </button>
        </div>

      </div>
    </div>
  );
};
