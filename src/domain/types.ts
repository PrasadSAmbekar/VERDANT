export type RoomType = 'living-room' | 'bedroom' | 'balcony' | 'custom';
export type AssetCategory = 'All' | 'Floor plants' | 'Tabletop' | 'Planters' | 'Stands' | 'Decor';
export type PlacementType = 'floor' | 'table';

export interface Vec3 { x: number; y: number; z: number }
export interface RoomDocument {
  id: string;
  roomType: RoomType;
  width: number;
  length: number;
  height: number;
  floorMaterial: string;
  wallMaterial: string;
}
export interface CatalogAsset {
  id: string;
  name: string;
  category: Exclude<AssetCategory, 'All'>;
  subtitle: string;
  emoji: string;
  color: string;
  dimensions: Vec3;
  placement: PlacementType;
  kind: 'plant' | 'planter' | 'stand' | 'decor';
  variant: 'broad' | 'palm' | 'upright' | 'trailing' | 'succulent' | 'flower' | 'rubber' | 'simple';
  care?: string;
  light?: string;
}
export interface SceneObject {
  id: string;
  assetId: string;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  placementType: PlacementType;
}
export interface SceneDocument {
  schemaVersion: 1;
  units: 'm';
  room: RoomDocument;
  objects: SceneObject[];
}
export interface Project {
  id: string;
  name: string;
  roomType: RoomType;
  scene: SceneDocument;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string;
}
