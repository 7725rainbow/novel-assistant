import React from 'react';
import { Chapter, Character } from '../types';
import { Plus, BookOpen, Users, Settings, Trash2, TrendingUp } from 'lucide-react';

interface SidebarProps {
  chapters: Chapter[];
  characters: Character[];
  activeChapterId: string | null;
  dailyWordCount: number;
  totalWordCount: number;
  onSelectChapter: (id: string) => void;
  onAddChapter: () => void;
  onDeleteChapter: (id: string) => void;
  onSelectCharacter: (id: string) => void; // For future expansion
  onAddCharacter: () => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  chapters,
  characters,
  activeChapterId,
  dailyWordCount,
  totalWordCount,
  onSelectChapter,
  onAddChapter,
  onDeleteChapter,
  onAddCharacter,
  onOpenSettings
}) => {
  return (
    <div className="w-64 bg-stone-100 border-r border-stone-200 h-full flex flex-col">
      <div className="p-4 border-b border-stone-200">
        <h1 className="font-serif font-bold text-xl text-stone-800 mb-2">小说助手</h1>
        <div className="flex items-center gap-2 text-xs text-stone-500 bg-stone-200/50 p-2 rounded-lg">
          <TrendingUp size={14} className="text-indigo-500" />
          <div className="flex flex-col">
             <span className="font-medium text-stone-700">今日: {dailyWordCount > 0 ? '+' : ''}{dailyWordCount} 字</span>
             <span className="scale-90 origin-left opacity-80">总计: {totalWordCount} 字</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
        {/* Chapters Section */}
        <div>
          <div className="px-2 mb-3 flex items-center justify-between group">
            <h2 className="text-xs font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
              章节
            </h2>
            <button 
              onClick={onAddChapter}
              className="p-1 hover:bg-stone-200 rounded text-stone-400 hover:text-stone-700 transition-colors opacity-0 group-hover:opacity-100"
              title="添加章节"
            >
              <Plus size={14} />
            </button>
          </div>
          
          <ul className="space-y-0.5">
            {chapters.map(chapter => (
              <li key={chapter.id}>
                <div 
                  className={`group flex items-center justify-between px-3 py-2.5 cursor-pointer text-sm rounded-lg transition-all duration-200 ${
                    activeChapterId === chapter.id 
                      ? 'bg-white text-indigo-900 font-medium shadow-sm ring-1 ring-stone-200' 
                      : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
                  }`}
                  onClick={() => onSelectChapter(chapter.id)}
                >
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate">{chapter.title || '无标题章节'}</span>
                    {activeChapterId === chapter.id && (
                      <span className="text-[10px] text-indigo-400 font-mono mt-0.5 animate-in fade-in slide-in-from-left-1">
                        {chapter.content.length} 字
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChapter(chapter.id);
                    }}
                    className={`p-1.5 rounded-md hover:bg-red-50 hover:text-red-600 transition-all ${
                      activeChapterId === chapter.id ? 'opacity-0 group-hover:opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </li>
            ))}
            {chapters.length === 0 && (
              <li className="px-3 py-4 text-xs text-stone-400 italic text-center border border-dashed border-stone-200 rounded-lg">
                暂无章节，点击右上角 + 号添加
              </li>
            )}
          </ul>
        </div>

        {/* Characters Section */}
        <div>
          <div className="px-2 mb-3 flex items-center justify-between group">
            <h2 className="text-xs font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
              角色
            </h2>
            <button 
              onClick={onAddCharacter}
              className="p-1 hover:bg-stone-200 rounded text-stone-400 hover:text-stone-700 transition-colors opacity-0 group-hover:opacity-100"
              title="添加角色"
            >
              <Plus size={14} />
            </button>
          </div>

          <ul className="space-y-1">
            {characters.map(char => (
              <li key={char.id} className="px-3 py-2 text-sm text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 rounded-lg cursor-pointer flex items-center gap-3 transition-colors">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold border border-indigo-200">
                  {char.name ? char.name.charAt(0) : '?'}
                </div>
                <span className="truncate font-medium">{char.name || '未命名角色'}</span>
              </li>
            ))}
             {characters.length === 0 && (
              <li className="px-3 py-4 text-xs text-stone-400 italic text-center border border-dashed border-stone-200 rounded-lg">
                暂无角色
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="p-4 border-t border-stone-200">
        <button 
          onClick={onOpenSettings}
          className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors w-full"
        >
          <Settings size={16} />
          <span>设置</span>
        </button>
      </div>
    </div>
  );
};
