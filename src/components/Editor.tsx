import React, { useEffect, useState, useRef } from 'react';
import { Chapter } from '../types';
import { Loader2, Check } from 'lucide-react';

interface EditorProps {
  chapter: Chapter | undefined;
  onUpdate: (id: string, updates: Partial<Chapter>) => void;
}

export const Editor: React.FC<EditorProps> = ({ chapter, onUpdate }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  
  // Use refs to track if the current state is different from the prop
  // This prevents the effect from overwriting local changes if the parent re-renders
  const lastSavedTitle = useRef('');
  const lastSavedContent = useRef('');
  
  // Debounce timer ref
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize local state when chapter changes
  useEffect(() => {
    if (chapter) {
      // Only update if the chapter ID changed, OR if we don't have local changes pending
      // But for simplicity in this architecture, we trust the parent's chapter as the source of truth on switch
      setTitle(chapter.title);
      setContent(chapter.content);
      lastSavedTitle.current = chapter.title;
      lastSavedContent.current = chapter.content;
      setSaveStatus('saved');
    }
  }, [chapter?.id]);

  const triggerSave = (newTitle: string, newContent: string) => {
    if (!chapter) return;
    
    setSaveStatus('saving');
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      onUpdate(chapter.id, { title: newTitle, content: newContent });
      lastSavedTitle.current = newTitle;
      lastSavedContent.current = newContent;
      setSaveStatus('saved');
    }, 1000); // 1 second debounce
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    setSaveStatus('unsaved');
    triggerSave(newTitle, content);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    setSaveStatus('unsaved');
    triggerSave(title, newContent);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  if (!chapter) {
    return (
      <div className="flex-1 flex items-center justify-center bg-stone-50 text-stone-400">
        <p>请选择或创建一个章节开始写作。</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full overflow-hidden relative">
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col py-12 px-8 overflow-hidden">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="章节标题"
          className="text-4xl font-serif font-bold text-stone-900 placeholder-stone-300 border-none focus:ring-0 p-0 bg-transparent mb-8"
        />
        <textarea
          value={content}
          onChange={handleContentChange}
          placeholder="开始书写你的故事..."
          className="flex-1 w-full resize-none border-none focus:ring-0 p-0 bg-transparent text-lg font-serif leading-relaxed text-stone-800 placeholder-stone-300 outline-none"
          spellCheck={false}
        />
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-stone-100 py-2 px-4 text-xs text-stone-400 flex justify-between items-center">
        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1 text-stone-400">
              <Loader2 size={12} className="animate-spin" />
              保存中...
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1 text-green-600">
              <Check size={12} />
              已保存
            </span>
          )}
          {saveStatus === 'unsaved' && (
             <span className="text-amber-500">未保存</span>
          )}
        </div>
        <div className="flex gap-4">
          <span>{wordCount} 词</span>
          <span>{charCount} 字</span>
        </div>
      </div>
    </div>
  );
};
