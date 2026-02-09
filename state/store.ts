import { create } from 'zustand';

interface AppState {
  content: string;
  mode: string;
  leftPalette: any[];
  rightPalette: any[];
  tasks: any[];
  setContent: (content: string) => void;
  setMode: (mode: string) => void;
  tool: string;
  penColor: string;
  setData: (data: Partial<AppState>) => void;
  canvasObjects: any[];
  layers: any[];
  selectedObjectId: string | null;
  currentLayerId: string;
  addCanvasObject: (obj: any) => void;
  updateCanvasObject: (id: string, updates: any) => void;
  removeCanvasObject: (id: string) => void;
  setSelectedObjectId: (id: string | null) => void;
  setCurrentLayerId: (id: string) => void;
  updateLayer: (id: string, updates: any) => void;
  setTool: (tool: string) => void;
  setCurrentFile: (file: string) => void;
  currentFile: string;
  wordCount?: number;
  sentenceCount?: number;
  paragraphCount?: number;
  readingTime?: number;
  notes?: any[];
  updateNote?: (id: string, updates: any) => void;
  removeNote?: (id: string) => void;
  addNote?: (note: any) => void;
  enqueue?: (task: any) => void;
  updateTask?: (id: string, updates: any) => void;
  data?: any;
}

export const useAppStore = create<AppState>((set, get) => ({
  content: "",
  mode: "editor",
  leftPalette: [],
  rightPalette: [],
  tasks: [],
  tool: "select",
  penColor: "#ffffff",
  canvasObjects: [],
  layers: [],
  selectedObjectId: null,
  currentLayerId: "layer1",
  currentFile: "",
  wordCount: 0,
  sentenceCount: 0,
  paragraphCount: 0,
  readingTime: 0,
  notes: [],
  data: {},
  setContent: (content) => set({ content }),
  setMode: (mode) => set({ mode }),
  setData: (data) => set(data),
  addCanvasObject: (obj) => set((state) => ({ canvasObjects: [...state.canvasObjects, obj] })),
  updateCanvasObject: (id, updates) => set((state) => ({
    canvasObjects: state.canvasObjects.map(obj => obj.id === id ? { ...obj, ...updates } : obj)
  })),
  removeCanvasObject: (id) => set((state) => ({
    canvasObjects: state.canvasObjects.filter(obj => obj.id !== id)
  })),
  setSelectedObjectId: (id) => set({ selectedObjectId: id }),
  setCurrentLayerId: (id) => set({ currentLayerId: id }),
  updateLayer: (id, updates) => set((state) => ({
    layers: state.layers.map(layer => layer.id === id ? { ...layer, ...updates } : layer)
  })),
  setTool: (tool) => set({ tool }),
  setCurrentFile: (file) => set({ currentFile: file }),
  updateNote: (id, updates) => set((state) => ({
    notes: state.notes?.map(note => note.id === id ? { ...note, ...updates } : note) || []
  })),
  removeNote: (id) => set((state) => ({
    notes: state.notes?.filter(note => note.id !== id) || []
  })),
  addNote: (note) => set((state) => ({
    notes: [...(state.notes || []), { ...note, id: Date.now().toString() }]
  })),
  enqueue: (task) => set((state) => ({
    tasks: [...state.tasks, { ...task, id: Date.now().toString(), status: 'pending' }]
  })),
  updateTask: (id, updates) => set((state) => ({
    tasks: state.tasks.map(task => task.id === id ? { ...task, ...updates } : task)
  })),
}));
