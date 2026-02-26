import React, { useState } from 'react';
import { Inspiration } from '../types';
import { Send, Hash, Trash2, Calendar, Tag as TagIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import ReactMarkdown from 'react-markdown';

interface InspirationBoardProps {
  inspirations: Inspiration[];
  onAddInspiration: (inspiration: Inspiration) => void;
  onDeleteInspiration: (id: string) => void;
}

export const InspirationBoard: React.FC<InspirationBoardProps> = ({
  inspirations,
  onAddInspiration,
  onDeleteInspiration
}) => {
  const [input, setInput] = useState('');

  const handleSubmit = () => {
    if (!input.trim()) return;

    // Simple tag extraction: find words starting with #
    const tags = input.match(/#[\w\u4e00-\u9fa5]+/g) || [];
    const cleanTags = tags.map(t => t.slice(1)); // remove #

    const newInspiration: Inspiration = {
      id: uuidv4(),
      content: input,
      timestamp: Date.now(),
      tags: cleanTags
    };

    onAddInspiration(newInspiration);
    setInput('');
  };

  const sortedInspirations = [...inspirations].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto w-full p-4 md:p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-serif font-bold text-stone-800 mb-2">灵感收集</h2>
        <p className="text-stone-500 text-sm mb-6">随时记录稍纵即逝的想法。支持使用 #标签 进行分类。</p>
        
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4 relative focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleSubmit();
              }
            }}
            placeholder="记录你的灵感... (Ctrl+Enter 发送)"
            className="w-full min-h-[100px] resize-none border-none focus:ring-0 p-0 text-stone-700 placeholder-stone-400 bg-transparent text-base"
          />
          <div className="flex justify-between items-center mt-2 pt-2 border-t border-stone-100">
            <div className="text-xs text-stone-400 flex items-center gap-1">
              <Hash size={12} />
              <span>支持 Markdown & 标签</span>
            </div>
            <button
              onClick={handleSubmit}
              disabled={!input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={14} />
              记录
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 -mr-2">
        {sortedInspirations.map(item => (
          <div key={item.id} className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
            <div className="prose prose-stone prose-sm max-w-none mb-3">
              <ReactMarkdown>{item.content}</ReactMarkdown>
            </div>
            
            <div className="flex items-center justify-between text-xs text-stone-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(item.timestamp).toLocaleString()}
                </span>
                {item.tags.length > 0 && (
                  <div className="flex items-center gap-2">
                    {item.tags.map(tag => (
                      <span key={tag} className="flex items-center gap-0.5 bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded text-[10px]">
                        <TagIcon size={10} />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => onDeleteInspiration(item.id)}
                className="text-stone-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                title="删除"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        
        {sortedInspirations.length === 0 && (
          <div className="text-center py-12 text-stone-400">
            <p>还没有记录任何灵感。</p>
          </div>
        )}
      </div>
    </div>
  );
};
