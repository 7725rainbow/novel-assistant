import React, { useState } from 'react';
import { X, Download, FolderInput, AlertTriangle, Check, HardDrive } from 'lucide-react';
import { isFileSystemSupported, saveProjectToDirectory } from '../utils/fileSystem';
import { ProjectData, Chapter, ProjectMetadata } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectData: ProjectData;
  chapters: Chapter[];
  projectMetadata: ProjectMetadata;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  projectData,
  chapters,
  projectMetadata
}) => {
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const data = {
      metadata: projectMetadata,
      data: projectData,
      chapters: chapters
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectMetadata.title || 'novel-project'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveToFolder = async () => {
    if (!isFileSystemSupported()) {
      setStatus('error');
      setStatusMessage('您的浏览器不支持文件系统访问 API。请尝试使用 Chrome 或 Edge。');
      return;
    }

    try {
      setStatus('saving');
      const dirHandle = await window.showDirectoryPicker();
      
      await saveProjectToDirectory(dirHandle, projectData, chapters);
      
      setStatus('success');
      setStatusMessage('保存成功！文件已写入所选文件夹。');
      
      setTimeout(() => {
        setStatus('idle');
        setStatusMessage('');
      }, 3000);
    } catch (error: any) {
      console.error(error);
      if (error.name === 'AbortError') {
        setStatus('idle');
        setStatusMessage('');
      } else {
        setStatus('error');
        setStatusMessage('保存失败: ' + error.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in duration-200">
        
        <div className="flex items-center justify-between p-6 border-b border-stone-200">
          <h2 className="text-xl font-bold text-stone-800">项目设置</h2>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Export Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider">数据导出 & 备份</h3>
            
            <div className="grid gap-4">
              {/* Local Folder Sync */}
              <div className="border border-stone-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                    <FolderInput size={24} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-stone-800">保存到本地文件夹</h4>
                    <p className="text-sm text-stone-500 mt-1 mb-3">
                      选择一个本地文件夹，将项目数据导出为 JSON 和 Markdown 文件。
                    </p>
                    <button
                      onClick={handleSaveToFolder}
                      disabled={status === 'saving'}
                      className="text-sm bg-stone-800 hover:bg-stone-900 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                      {status === 'saving' ? '正在保存...' : '选择保存路径...'}
                    </button>
                    
                    {status === 'success' && (
                      <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                        <Check size={12} /> {statusMessage}
                      </p>
                    )}
                    {status === 'error' && (
                      <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                        <AlertTriangle size={12} /> {statusMessage}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* JSON Download */}
              <div className="border border-stone-200 rounded-xl p-4 hover:border-stone-300 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-stone-100 text-stone-600 rounded-lg">
                      <HardDrive size={20} />
                    </div>
                    <div>
                      <h4 className="font-medium text-stone-800">下载备份文件</h4>
                      <p className="text-xs text-stone-500">导出为 .json 格式</p>
                    </div>
                  </div>
                  <button
                    onClick={handleExportJSON}
                    className="p-2 text-stone-500 hover:bg-stone-100 rounded-lg transition-colors"
                    title="下载"
                  >
                    <Download size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="p-4 border-t border-stone-200 bg-stone-50 rounded-b-2xl flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-stone-600 hover:bg-stone-200 rounded-lg text-sm font-medium transition-colors"
          >
            关闭
          </button>
        </div>

      </div>
    </div>
  );
};
