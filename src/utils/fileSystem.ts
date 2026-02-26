export interface FileSystemHandle {
  kind: 'file' | 'directory';
  name: string;
  isSameEntry: (other: FileSystemHandle) => Promise<boolean>;
}

export interface FileSystemFileHandle extends FileSystemHandle {
  kind: 'file';
  getFile: () => Promise<File>;
  createWritable: (options?: any) => Promise<FileSystemWritableFileStream>;
}

export interface FileSystemDirectoryHandle extends FileSystemHandle {
  kind: 'directory';
  getDirectoryHandle: (name: string, options?: { create?: boolean }) => Promise<FileSystemDirectoryHandle>;
  getFileHandle: (name: string, options?: { create?: boolean }) => Promise<FileSystemFileHandle>;
  removeEntry: (name: string, options?: { recursive?: boolean }) => Promise<void>;
  resolve: (possibleDescendant: FileSystemHandle) => Promise<string[] | null>;
  values: () => AsyncIterableIterator<FileSystemHandle>;
}

export interface FileSystemWritableFileStream extends WritableStream {
  write: (data: any) => Promise<void>;
  seek: (position: number) => Promise<void>;
  truncate: (size: number) => Promise<void>;
}

declare global {
  interface Window {
    showDirectoryPicker: (options?: any) => Promise<FileSystemDirectoryHandle>;
    showSaveFilePicker: (options?: any) => Promise<FileSystemFileHandle>;
  }
}

export const isFileSystemSupported = () => {
  return 'showDirectoryPicker' in window;
};

export const saveProjectToDirectory = async (
  dirHandle: FileSystemDirectoryHandle,
  projectData: any,
  chapters: any[]
) => {
  // 1. Save project.json (Metadata, Cards, Characters, etc.)
  const projectFileHandle = await dirHandle.getFileHandle('project.json', { create: true });
  const projectWritable = await projectFileHandle.createWritable();
  await projectWritable.write(JSON.stringify(projectData, null, 2));
  await projectWritable.close();

  // 2. Create 'chapters' directory
  const chaptersDirHandle = await dirHandle.getDirectoryHandle('chapters', { create: true });

  // 3. Save each chapter as Markdown
  for (const chapter of chapters) {
    // Sanitize filename
    const safeTitle = (chapter.title || 'Untitled').replace(/[\\/:*?"<>|]/g, '_');
    const filename = `${safeTitle}.md`;
    
    const fileHandle = await chaptersDirHandle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    
    // Content with Frontmatter-like header
    const content = `# ${chapter.title}\n\n${chapter.content}`;
    
    await writable.write(content);
    await writable.close();
  }

  return true;
};
