import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { AIAssistant } from './components/AIAssistant';
import { KanbanBoard } from './components/Kanban/Board';
import { CardModal } from './components/Kanban/CardModal';
import { InspirationBoard } from './components/InspirationBoard';
import { CharacterMap } from './components/CharacterMap';
import { ProjectDashboard } from './components/ProjectDashboard';
import { SettingsModal } from './components/SettingsModal';
import { Chapter, Character, ProjectData, PlotCard, KanbanColumn, Tag, Inspiration, CharacterRelationship, ProjectMetadata } from './types';
import { v4 as uuidv4 } from 'uuid';
import { Menu, X, PanelRightClose, PanelRightOpen, PanelLeftClose, PanelLeftOpen, LayoutTemplate, FileText, Lightbulb, Network, ArrowLeft } from 'lucide-react';
import { cn } from './lib/utils';

// Initial Data Template
const getInitialProjectData = (): ProjectData => ({
  cards: {},
  columns: {
    'col-1': { id: 'col-1', title: '第一幕：铺垫', cardIds: [] },
    'col-2': { id: 'col-2', title: '第二幕：冲突', cardIds: [] },
    'col-3': { id: 'col-3', title: '第三幕：结局', cardIds: [] }
  },
  columnOrder: ['col-1', 'col-2', 'col-3'],
  characters: [],
  relationships: [],
  tags: [
    { id: 'tag-1', label: '剧情转折', color: 'bg-amber-100 text-amber-800' },
    { id: 'tag-2', label: '对话', color: 'bg-blue-100 text-blue-800' },
    { id: 'tag-3', label: '动作', color: 'bg-red-100 text-red-800' },
    { id: 'tag-4', label: '伏笔', color: 'bg-purple-100 text-purple-800' }
  ],
  stats: [],
  inspirations: []
});

// Demo Data for migration/first load
const demoData: ProjectData = {
  cards: {
    'card-1': {
      id: 'card-1',
      title: '引发事件',
      synopsis: '主角发现了一个神秘的遗物。',
      status: 'draft',
      characterIds: ['char-1'],
      tagIds: ['tag-1'],
      time: '第一章',
      location: '旧图书馆'
    },
    'card-2': {
      id: 'card-2',
      title: '遇见导师',
      synopsis: '一位老法师解释了遗物的力量。',
      status: 'draft',
      characterIds: ['char-1', 'char-2'],
      tagIds: ['tag-2'],
      time: '第二章',
      location: '法师塔'
    }
  },
  columns: {
    'col-1': {
      id: 'col-1',
      title: '第一幕：铺垫',
      cardIds: ['card-1', 'card-2']
    },
    'col-2': {
      id: 'col-2',
      title: '第二幕：冲突',
      cardIds: []
    },
    'col-3': {
      id: 'col-3',
      title: '第三幕：结局',
      cardIds: []
    }
  },
  columnOrder: ['col-1', 'col-2', 'col-3'],
  characters: [
    { id: 'char-1', name: '主角', status: 'alive', role: '主角' },
    { id: 'char-2', name: '导师', status: 'alive', role: '导师' }
  ],
  relationships: [
    { id: 'rel-1', sourceId: 'char-2', targetId: 'char-1', label: '指导' }
  ],
  tags: [
    { id: 'tag-1', label: '剧情转折', color: 'bg-amber-100 text-amber-800' },
    { id: 'tag-2', label: '对话', color: 'bg-blue-100 text-blue-800' },
    { id: 'tag-3', label: '动作', color: 'bg-red-100 text-red-800' },
    { id: 'tag-4', label: '伏笔', color: 'bg-purple-100 text-purple-800' }
  ],
  stats: [],
  inspirations: [
    { id: 'insp-1', content: '如果反派其实是主角未来的自己？ #脑洞 #设定', timestamp: Date.now(), tags: ['脑洞', '设定'] }
  ]
};

function App() {
  // Global State
  const [projects, setProjects] = useState<ProjectMetadata[]>(() => {
    const saved = localStorage.getItem('novel-projects-index');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // Project-Specific State (only loaded when activeProjectId is set)
  const [currentView, setCurrentView] = useState<'outline' | 'manuscript' | 'inspiration' | 'relationships'>('outline');
  const [projectData, setProjectData] = useState<ProjectData>(getInitialProjectData());
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAIOpen, setIsAIOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<PlotCard | null>(null);
  const [dailyWordCount, setDailyWordCount] = useState(0);
  const [totalWordCount, setTotalWordCount] = useState(0);

  // Migration Logic: Check for legacy single-project data
  useEffect(() => {
    const legacyData = localStorage.getItem('novel-project-data');
    const legacyChapters = localStorage.getItem('novel-chapters');
    const hasIndex = localStorage.getItem('novel-projects-index');

    if (!hasIndex && (legacyData || legacyChapters)) {
      console.log('Migrating legacy data...');
      const newId = uuidv4();
      const newProject: ProjectMetadata = {
        id: newId,
        title: '我的小说 (旧数据迁移)',
        lastModified: Date.now(),
        wordCount: 0,
        description: '自动迁移的旧数据'
      };

      // Save legacy data to new keys
      if (legacyData) localStorage.setItem(`novel-project-${newId}-data`, legacyData);
      if (legacyChapters) localStorage.setItem(`novel-project-${newId}-chapters`, legacyChapters);
      
      // Create index
      localStorage.setItem('novel-projects-index', JSON.stringify([newProject]));
      setProjects([newProject]);
      
      // Clear legacy keys (optional, maybe keep for safety)
      // localStorage.removeItem('novel-project-data');
      // localStorage.removeItem('novel-chapters');
    }
  }, []);

  // Load Project Data when activeProjectId changes
  useEffect(() => {
    if (!activeProjectId) return;

    const savedData = localStorage.getItem(`novel-project-${activeProjectId}-data`);
    const savedChapters = localStorage.getItem(`novel-project-${activeProjectId}-chapters`);

    if (savedData) {
      setProjectData(JSON.parse(savedData));
    } else {
      // If it's a new project created via dashboard, we might want empty data
      // But if it was the migration one, it should have data. 
      // If no data found, init with empty template
      setProjectData(getInitialProjectData());
    }

    if (savedChapters) {
      const parsedChapters = JSON.parse(savedChapters);
      setChapters(parsedChapters);
      if (parsedChapters.length > 0) {
        setActiveChapterId(parsedChapters[0].id);
      } else {
        setActiveChapterId(null);
      }
    } else {
      setChapters([]);
      setActiveChapterId(null);
    }
    
    // Reset view to outline
    setCurrentView('outline');
  }, [activeProjectId]);

  // Persist Project Data & Update Metadata
  useEffect(() => {
    if (!activeProjectId) return;

    // Save Data
    localStorage.setItem(`novel-project-${activeProjectId}-data`, JSON.stringify(projectData));
    localStorage.setItem(`novel-project-${activeProjectId}-chapters`, JSON.stringify(chapters));

    // Update Stats & Metadata
    const currentTotal = chapters.reduce((acc, curr) => acc + curr.content.length, 0);
    setTotalWordCount(currentTotal);

    // Update Project Metadata (Last Modified & Word Count)
    setProjects(prev => {
      const newProjects = prev.map(p => 
        p.id === activeProjectId 
          ? { ...p, lastModified: Date.now(), wordCount: currentTotal } 
          : p
      );
      localStorage.setItem('novel-projects-index', JSON.stringify(newProjects));
      return newProjects;
    });

    // Calculate Daily Stats (Same logic as before)
    const today = new Date().toISOString().split('T')[0];
    setProjectData(prev => {
      const stats = prev.stats || [];
      const todayStatIndex = stats.findIndex(s => s.date === today);
      
      // Avoid infinite loop by checking if update is needed
      const currentStat = todayStatIndex >= 0 ? stats[todayStatIndex] : null;
      if (currentStat && currentStat.totalWords === currentTotal) {
        return prev; // No change needed
      }

      let newStats = [...stats];
      if (todayStatIndex >= 0) {
        newStats[todayStatIndex] = { date: today, totalWords: currentTotal };
      } else {
        newStats.push({ date: today, totalWords: currentTotal });
      }
      
      const sortedStats = [...newStats].sort((a, b) => a.date.localeCompare(b.date));
      const todayIndex = sortedStats.findIndex(s => s.date === today);
      
      let baseline = 0;
      if (todayIndex > 0) {
        baseline = sortedStats[todayIndex - 1].totalWords;
      }
      
      setDailyWordCount(currentTotal - baseline);

      return { ...prev, stats: newStats };
    });

  }, [projectData, chapters, activeProjectId]); // Note: projectData dependency might cause loop if we update it inside. 
  // The update inside is guarded, but let's be careful. 
  // Actually, updating projectData inside an effect that depends on projectData is risky.
  // Better to separate the stats calculation or use a ref.
  // For now, the guard `if (currentStat && currentStat.totalWords === currentTotal)` should prevent infinite loops 
  // IF chapters didn't change. But chapters change triggers this too.

  // Handlers for Dashboard
  const handleCreateProject = (title: string, description: string) => {
    const newId = uuidv4();
    const newProject: ProjectMetadata = {
      id: newId,
      title,
      description,
      lastModified: Date.now(),
      wordCount: 0
    };

    // Initialize data for new project
    localStorage.setItem(`novel-project-${newId}-data`, JSON.stringify(getInitialProjectData()));
    localStorage.setItem(`novel-project-${newId}-chapters`, JSON.stringify([]));

    const newProjects = [...projects, newProject];
    setProjects(newProjects);
    localStorage.setItem('novel-projects-index', JSON.stringify(newProjects));
    
    setActiveProjectId(newId);
  };

  const handleDeleteProject = (id: string) => {
    const newProjects = projects.filter(p => p.id !== id);
    setProjects(newProjects);
    localStorage.setItem('novel-projects-index', JSON.stringify(newProjects));
    
    localStorage.removeItem(`novel-project-${id}-data`);
    localStorage.removeItem(`novel-project-${id}-chapters`);
    
    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
  };

  // Handlers for App (Wrapped to ensure they only work when activeProjectId is set)
  const handleAddCard = (columnId: string) => {
    if (!activeProjectId) return;
    const newCardId = uuidv4();
    const newCard: PlotCard = {
      id: newCardId,
      title: '新场景',
      synopsis: '',
      status: 'draft',
      characterIds: [],
      tagIds: []
    };

    setProjectData(prev => ({
      ...prev,
      cards: { ...prev.cards, [newCardId]: newCard },
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          cardIds: [...prev.columns[columnId].cardIds, newCardId]
        }
      }
    }));
    setEditingCard(newCard);
  };

  const handleUpdateCard = (updatedCard: PlotCard) => {
    setProjectData(prev => ({
      ...prev,
      cards: { ...prev.cards, [updatedCard.id]: updatedCard }
    }));
  };

  const handleDeleteCard = (cardId: string) => {
    setProjectData(prev => {
      const newCards = { ...prev.cards };
      delete newCards[cardId];
      
      const newColumns = { ...prev.columns };
      Object.keys(newColumns).forEach(colId => {
        newColumns[colId].cardIds = newColumns[colId].cardIds.filter(id => id !== cardId);
      });

      return { ...prev, cards: newCards, columns: newColumns };
    });
    setEditingCard(null);
  };

  const handleAddInspiration = (inspiration: Inspiration) => {
    setProjectData(prev => ({
      ...prev,
      inspirations: [...(prev.inspirations || []), inspiration]
    }));
  };

  const handleDeleteInspiration = (id: string) => {
    setProjectData(prev => ({
      ...prev,
      inspirations: prev.inspirations.filter(i => i.id !== id)
    }));
  };

  const handleAddRelationship = (rel: CharacterRelationship) => {
    const label = window.prompt("请输入关系描述 (例如: 朋友, 敌人):", "关系");
    if (label === null) return; 

    setProjectData(prev => ({
      ...prev,
      relationships: [...(prev.relationships || []), { ...rel, label: label || '关系' }]
    }));
  };

  const handleDeleteRelationship = (id: string) => {
    setProjectData(prev => ({
      ...prev,
      relationships: prev.relationships.filter(r => r.id !== id)
    }));
  };

  const handleAddChapter = () => {
    const newChapter: Chapter = { id: uuidv4(), title: '新章节', content: '' };
    setChapters([...chapters, newChapter]);
    setActiveChapterId(newChapter.id);
  };
  const handleDeleteChapter = (id: string) => {
    setChapters(chapters.filter(c => c.id !== id));
    if (activeChapterId === id) setActiveChapterId(null);
  };
  const handleUpdateChapter = (id: string, updates: Partial<Chapter>) => {
    setChapters(chapters.map(c => c.id === id ? { ...c, ...updates } : c));
  };
  const handleAddCharacter = () => {
    const newChar: Character = { id: uuidv4(), name: '新角色', status: 'alive' };
    setProjectData(prev => ({ ...prev, characters: [...prev.characters, newChar] }));
  };

  // Render Dashboard if no project selected
  if (!activeProjectId) {
    return (
      <ProjectDashboard
        projects={projects}
        onCreateProject={handleCreateProject}
        onSelectProject={setActiveProjectId}
        onDeleteProject={handleDeleteProject}
      />
    );
  }

  const activeChapter = chapters.find(c => c.id === activeChapterId);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-stone-50 font-sans">
      {/* Mobile Sidebar Toggle */}
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 bg-white rounded-md shadow-md text-stone-600"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <div 
        className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-stone-100 border-r border-stone-200 transform transition-all duration-300 ease-in-out
          md:relative md:transform-none
          ${isSidebarOpen ? 'translate-x-0 md:ml-0' : '-translate-x-full md:-ml-64'}
        `}
      >
        <div className="absolute top-2 right-2 z-50">
           <button 
             onClick={() => setActiveProjectId(null)}
             className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200 rounded-md transition-colors"
             title="返回项目列表"
           >
             <ArrowLeft size={16} />
           </button>
        </div>
        <Sidebar 
          chapters={chapters}
          characters={projectData.characters}
          activeChapterId={activeChapterId}
          dailyWordCount={dailyWordCount}
          totalWordCount={totalWordCount}
          onSelectChapter={setActiveChapterId}
          onAddChapter={handleAddChapter}
          onDeleteChapter={handleDeleteChapter}
          onAddCharacter={handleAddCharacter}
          onSelectCharacter={() => {}}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        
        <button 
          onClick={() => setIsSidebarOpen(false)}
          className="absolute top-4 right-4 md:hidden text-stone-500"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative min-w-0 transition-all duration-300">
        {/* Toolbar */}
        <div className="h-14 border-b border-stone-200 bg-white flex items-center justify-between px-4 shadow-sm z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-stone-100 rounded-md text-stone-500 transition-colors hidden md:block"
            >
              {isSidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>

            {/* View Switcher */}
            <div className="flex bg-stone-100 p-1 rounded-lg">
              <button
                onClick={() => setCurrentView('outline')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
                  currentView === 'outline' 
                    ? "bg-white text-indigo-600 shadow-sm" 
                    : "text-stone-500 hover:text-stone-700"
                )}
              >
                <LayoutTemplate size={16} />
                大纲看板
              </button>
              <button
                onClick={() => setCurrentView('manuscript')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
                  currentView === 'manuscript' 
                    ? "bg-white text-indigo-600 shadow-sm" 
                    : "text-stone-500 hover:text-stone-700"
                )}
              >
                <FileText size={16} />
                正文写作
              </button>
              <button
                onClick={() => setCurrentView('relationships')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
                  currentView === 'relationships' 
                    ? "bg-white text-indigo-600 shadow-sm" 
                    : "text-stone-500 hover:text-stone-700"
                )}
              >
                <Network size={16} />
                人物关系
              </button>
              <button
                onClick={() => setCurrentView('inspiration')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
                  currentView === 'inspiration' 
                    ? "bg-white text-indigo-600 shadow-sm" 
                    : "text-stone-500 hover:text-stone-700"
                )}
              >
                <Lightbulb size={16} />
                灵感收集
              </button>
            </div>
          </div>
          
          <div className="flex items-center">
             <button
              onClick={() => setIsAIOpen(!isAIOpen)}
              className="p-2 hover:bg-stone-100 rounded-md text-stone-500 transition-colors"
              title={isAIOpen ? "关闭 AI 助手" : "打开 AI 助手"}
            >
              {isAIOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
            </button>
          </div>
        </div>

        {/* View Content */}
        <div className="flex-1 overflow-hidden relative bg-stone-50/50">
          {currentView === 'outline' && (
            <KanbanBoard 
              data={projectData} 
              setData={setProjectData}
              onCardClick={setEditingCard}
              onAddCard={handleAddCard}
            />
          )}
          {currentView === 'manuscript' && (
            <Editor 
              chapter={activeChapter}
              onUpdate={handleUpdateChapter}
            />
          )}
          {currentView === 'relationships' && (
            <CharacterMap 
              characters={projectData.characters}
              relationships={projectData.relationships || []}
              onAddRelationship={handleAddRelationship}
              onDeleteRelationship={handleDeleteRelationship}
            />
          )}
          {currentView === 'inspiration' && (
            <InspirationBoard 
              inspirations={projectData.inspirations || []}
              onAddInspiration={handleAddInspiration}
              onDeleteInspiration={handleDeleteInspiration}
            />
          )}
        </div>
      </main>

      {/* AI Assistant Panel */}
      <div 
        className={`
          fixed inset-y-0 right-0 z-40 w-80 bg-white border-l border-stone-200 transform transition-all duration-300 ease-in-out shadow-xl md:shadow-none
          md:relative md:transform-none
          ${isAIOpen ? 'translate-x-0 md:mr-0' : 'translate-x-full md:-mr-80'}
        `}
      >
        <div className="w-80 h-full flex flex-col">
           <div className="md:hidden p-2 flex justify-end border-b border-stone-200">
             <button onClick={() => setIsAIOpen(false)}><X size={20} /></button>
           </div>
           <AIAssistant context={
             currentView === 'manuscript' 
               ? (activeChapter?.content || '') 
               : currentView === 'inspiration'
                 ? JSON.stringify(projectData.inspirations)
                 : currentView === 'relationships'
                   ? JSON.stringify({ characters: projectData.characters, relationships: projectData.relationships })
                   : JSON.stringify(projectData.cards) // Pass outline context to AI
           } />
        </div>
      </div>
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Card Edit Modal */}
      {editingCard && (
        <CardModal
          card={editingCard}
          isOpen={!!editingCard}
          onClose={() => setEditingCard(null)}
          onSave={handleUpdateCard}
          onDelete={handleDeleteCard}
          allTags={projectData.tags}
          allCharacters={projectData.characters}
        />
      )}

      {/* Settings Modal */}
      {activeProjectId && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          projectData={projectData}
          chapters={chapters}
          projectMetadata={projects.find(p => p.id === activeProjectId)!}
        />
      )}
    </div>
  );
}

export default App;
