import React, { useState } from 'react';
import { ProjectMetadata } from '../types';
import { Plus, Book, Trash2, Clock, FileText, MoreVertical } from 'lucide-react';
import { cn } from '../lib/utils';

interface ProjectDashboardProps {
  projects: ProjectMetadata[];
  onCreateProject: (title: string, description: string) => void;
  onSelectProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({
  projects,
  onCreateProject,
  onSelectProject,
  onDeleteProject
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateProject(newTitle, newDescription);
    setIsCreating(false);
    setNewTitle('');
    setNewDescription('');
  };

  return (
    <div className="min-h-screen bg-stone-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-stone-800">我的小说项目</h1>
            <p className="text-stone-500 mt-1">管理您的所有创作计划</p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus size={20} />
            新建项目
          </button>
        </div>

        {isCreating && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md animate-in fade-in zoom-in duration-200">
              <h2 className="text-xl font-bold text-stone-800 mb-4">创建新项目</h2>
              <form onSubmit={handleCreate}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-stone-600 mb-1">小说标题</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="请输入标题"
                    autoFocus
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-stone-600 mb-1">简介 (选填)</label>
                  <textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none h-24 resize-none"
                    placeholder="简单描述一下这个故事..."
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="px-4 py-2 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={!newTitle.trim()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    创建
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => onSelectProject(project.id)}
              className="group relative bg-white rounded-r-xl rounded-l-sm shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border-l-8 border-indigo-600 overflow-hidden h-64 flex flex-col"
            >
              {/* Notebook binding effect */}
              <div className="absolute left-0 top-0 bottom-0 w-2 bg-stone-800/10 z-10" />
              <div className="absolute left-0 top-0 bottom-0 w-px bg-white/20 z-20" />
              
              <div className="p-6 flex-1 flex flex-col relative z-0">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg opacity-80 group-hover:opacity-100 transition-opacity">
                    <Book size={20} />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`确定要删除项目 "${project.title}" 吗？此操作无法撤销。`)) {
                        onDeleteProject(project.id);
                      }
                    }}
                    className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <h3 className="text-2xl font-serif font-bold text-stone-800 mb-3 line-clamp-2 group-hover:text-indigo-700 transition-colors">
                  {project.title}
                </h3>
                <p className="text-stone-500 text-sm line-clamp-3 leading-relaxed flex-1">
                  {project.description || '暂无简介...'}
                </p>

                <div className="flex items-center justify-between text-xs text-stone-400 pt-4 border-t border-stone-100 mt-4">
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} />
                    <span>{new Date(project.lastModified).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <FileText size={14} />
                    <span>{project.wordCount.toLocaleString()} 字</span>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {projects.length === 0 && (
            <div 
              onClick={() => setIsCreating(true)}
              className="col-span-full flex flex-col items-center justify-center py-24 text-stone-400 border-2 border-dashed border-stone-300 rounded-xl hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/30 transition-all cursor-pointer group"
            >
              <div className="p-4 bg-stone-100 rounded-full mb-4 group-hover:bg-indigo-100 transition-colors">
                <Plus size={32} className="opacity-50 group-hover:opacity-100" />
              </div>
              <p className="text-xl font-medium mb-1">还没有项目</p>
              <p className="text-sm opacity-70">点击此处创建您的第一部小说</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
