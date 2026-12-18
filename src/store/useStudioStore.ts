import { create } from 'zustand';
import type { CatalogAsset, Project, RoomType, SceneDocument, SceneObject, Vec3 } from '../domain/types';
import { ROOM_TEMPLATES, getAsset } from '../domain/catalog';
import { clampRoomPosition } from '../domain/scene';

const STORAGE_KEY = 'verdant.projects.v1';
const makeId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

function readProjects(): Project[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return [];
    const parsed = JSON.parse(value) as Project[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(projects: Project[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); } catch (error) {
    console.warn('VERDANT could not persist projects to local storage.', error);
  }
}

export interface StudioState {
  projects: Project[];
  activeProjectId: string | null;
  selectedObjectId: string | null;
  past: SceneDocument[];
  future: SceneDocument[];
  dirty: boolean;
  toast: string | null;
  createProject: (name: string, roomType: RoomType, dimensions?: { width: number; length: number; height: number }) => string;
  openProject: (id: string) => void;
  closeProject: () => void;
  updateScene: (scene: SceneDocument, label?: string) => void;
  addAsset: (asset: CatalogAsset) => void;
  updateObject: (id: string, patch: Partial<SceneObject>) => void;
  moveObject: (id: string, position: Vec3) => void;
  rotateObject: (id: string, radians: number) => void;
  removeObject: (id: string) => void;
  duplicateObject: (id: string) => void;
  setSelected: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  saveCurrent: () => void;
  renameProject: (id: string, name: string) => void;
  deleteProject: (id: string) => void;
  setToast: (message: string | null) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  projects: readProjects(),
  activeProjectId: null,
  selectedObjectId: null,
  past: [],
  future: [],
  dirty: false,
  toast: null,

  createProject: (name, roomType, dimensions) => {
    const defaults = ROOM_TEMPLATES[roomType];
    const now = new Date().toISOString();
    const project: Project = {
      id: makeId('project'),
      name: name.trim() || 'Untitled room',
      roomType,
      createdAt: now,
      updatedAt: now,
      scene: {
        schemaVersion: 1,
        units: 'm',
        room: {
          id: makeId('room'), roomType,
          width: dimensions?.width ?? defaults.width,
          length: dimensions?.length ?? defaults.length,
          height: dimensions?.height ?? defaults.height,
          floorMaterial: 'oak', wallMaterial: 'warm-white',
        },
        objects: [],
      },
    };
    const projects = [project, ...get().projects];
    persist(projects);
    set({ projects, activeProjectId: project.id, selectedObjectId: null, past: [], future: [], dirty: false });
    return project.id;
  },

  openProject: (id) => set({ activeProjectId: id, selectedObjectId: null, past: [], future: [], dirty: false }),
  closeProject: () => set({ activeProjectId: null, selectedObjectId: null, past: [], future: [], dirty: false }),

  updateScene: (scene) => {
    const { activeProjectId, projects, past } = get();
    if (!activeProjectId) return;
    const current = projects.find((project) => project.id === activeProjectId);
    if (!current) return;
    const nextProjects = projects.map((project) => project.id === activeProjectId
      ? { ...project, scene, updatedAt: new Date().toISOString() }
      : project);
    set({ projects: nextProjects, past: [...past, current.scene].slice(-40), future: [], dirty: true });
    persist(nextProjects);
  },

  addAsset: (asset) => {
    const project = get().projects.find((item) => item.id === get().activeProjectId);
    if (!project) return;
    const index = project.scene.objects.length;
    const angle = index * 2.399;
    const radius = index === 0 ? 0 : Math.min(0.8, 0.24 + index * 0.075);
    const object: SceneObject = {
      id: makeId('object'), assetId: asset.id,
      position: {
        x: Math.max(-project.scene.room.width / 2 + asset.dimensions.x / 2, Math.min(project.scene.room.width / 2 - asset.dimensions.x / 2, Math.cos(angle) * radius)),
        y: 0,
        z: Math.max(-project.scene.room.length / 2 + asset.dimensions.z / 2, Math.min(project.scene.room.length / 2 - asset.dimensions.z / 2, Math.sin(angle) * radius)),
      },
      rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 }, placementType: asset.placement,
    };
    get().updateScene({ ...project.scene, objects: [...project.scene.objects, object] });
    set({ selectedObjectId: object.id, toast: `${asset.name} added to your room` });
  },

  updateObject: (id, patch) => {
    const project = get().projects.find((item) => item.id === get().activeProjectId);
    if (!project) return;
    const objects = project.scene.objects.map((object) => object.id === id ? { ...object, ...patch } : object);
    get().updateScene({ ...project.scene, objects });
  },
  moveObject: (id, position) => {
    const project = get().projects.find((item) => item.id === get().activeProjectId);
    const object = project?.scene.objects.find((item) => item.id === id);
    if (!project || !object) return;
    const asset = getAsset(object.assetId);
    const clamped = clampRoomPosition(position.x, position.z, project.scene.room.width, project.scene.room.length, asset?.dimensions.x, asset?.dimensions.z);
    get().updateObject(id, { position: clamped });
  },
  rotateObject: (id, radians) => {
    const object = get().projects.find((item) => item.id === get().activeProjectId)?.scene.objects.find((item) => item.id === id);
    if (object) get().updateObject(id, { rotation: { ...object.rotation, y: radians } });
  },
  removeObject: (id) => {
    const project = get().projects.find((item) => item.id === get().activeProjectId);
    if (!project) return;
    get().updateScene({ ...project.scene, objects: project.scene.objects.filter((object) => object.id !== id) });
    set({ selectedObjectId: null, toast: 'Object removed' });
  },
  duplicateObject: (id) => {
    const project = get().projects.find((item) => item.id === get().activeProjectId);
    const original = project?.scene.objects.find((object) => object.id === id);
    if (!project || !original) return;
    const copy: SceneObject = {
      ...original, id: makeId('object'),
      position: { ...original.position, x: original.position.x + 0.28, z: original.position.z + 0.18 },
      rotation: { ...original.rotation }, scale: { ...original.scale },
    };
    get().updateScene({ ...project.scene, objects: [...project.scene.objects, copy] });
    set({ selectedObjectId: copy.id, toast: 'Object duplicated' });
  },
  setSelected: (id) => set({ selectedObjectId: id }),
  undo: () => {
    const { past, future, activeProjectId, projects } = get();
    if (!past.length || !activeProjectId) return;
    const current = projects.find((project) => project.id === activeProjectId);
    if (!current) return;
    const previous = past[past.length - 1];
    const nextProjects = projects.map((project) => project.id === activeProjectId ? { ...project, scene: previous, updatedAt: new Date().toISOString() } : project);
    set({ projects: nextProjects, past: past.slice(0, -1), future: [current.scene, ...future].slice(0, 40), dirty: true });
    persist(nextProjects);
  },
  redo: () => {
    const { past, future, activeProjectId, projects } = get();
    if (!future.length || !activeProjectId) return;
    const current = projects.find((project) => project.id === activeProjectId);
    if (!current) return;
    const next = future[0];
    const nextProjects = projects.map((project) => project.id === activeProjectId ? { ...project, scene: next, updatedAt: new Date().toISOString() } : project);
    set({ projects: nextProjects, past: [...past, current.scene].slice(-40), future: future.slice(1), dirty: true });
    persist(nextProjects);
  },
  saveCurrent: () => {
    const { activeProjectId, projects } = get();
    if (!activeProjectId) return;
    const nextProjects = projects.map((project) => project.id === activeProjectId ? { ...project, updatedAt: new Date().toISOString() } : project);
    persist(nextProjects);
    set({ projects: nextProjects, dirty: false, toast: 'Design saved on this device' });
  },
  renameProject: (id, name) => {
    const projects = get().projects.map((project) => project.id === id ? { ...project, name: name.trim() || 'Untitled room', updatedAt: new Date().toISOString() } : project);
    persist(projects); set({ projects });
  },
  deleteProject: (id) => {
    const projects = get().projects.filter((project) => project.id !== id);
    persist(projects);
    set({ projects, activeProjectId: get().activeProjectId === id ? null : get().activeProjectId });
  },
  setToast: (message) => set({ toast: message }),
}));

export const getActiveProject = (state: StudioState) => state.projects.find((project) => project.id === state.activeProjectId) ?? null;
