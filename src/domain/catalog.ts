import type { CatalogAsset, RoomType } from './types';

export const CATALOG: CatalogAsset[] = [
  { id: 'monstera-120', name: 'Monstera Deliciosa', category: 'Floor plants', subtitle: 'Statement foliage · 120 cm', emoji: '🌿', color: '#5a8a61', dimensions: { x: 0.75, y: 1.2, z: 0.7 }, placement: 'floor', kind: 'plant', variant: 'broad', care: 'Easy', light: 'Bright indirect' },
  { id: 'areca-145', name: 'Areca Palm', category: 'Floor plants', subtitle: 'Airy tropical · 145 cm', emoji: '🌴', color: '#6b9d59', dimensions: { x: 0.85, y: 1.45, z: 0.82 }, placement: 'floor', kind: 'plant', variant: 'palm', care: 'Moderate', light: 'Bright indirect' },
  { id: 'rubber-135', name: 'Rubber Plant', category: 'Floor plants', subtitle: 'Sculptural leaves · 135 cm', emoji: '🪴', color: '#477653', dimensions: { x: 0.72, y: 1.35, z: 0.7 }, placement: 'floor', kind: 'plant', variant: 'rubber', care: 'Easy', light: 'Medium to bright' },
  { id: 'fiddle-150', name: 'Fiddle Leaf Fig', category: 'Floor plants', subtitle: 'Architectural silhouette · 150 cm', emoji: '🌳', color: '#638b52', dimensions: { x: 0.8, y: 1.5, z: 0.75 }, placement: 'floor', kind: 'plant', variant: 'broad', care: 'Moderate', light: 'Bright indirect' },
  { id: 'snake-85', name: 'Snake Plant', category: 'Floor plants', subtitle: 'Upright & resilient · 85 cm', emoji: '🌱', color: '#67884e', dimensions: { x: 0.45, y: 0.85, z: 0.42 }, placement: 'floor', kind: 'plant', variant: 'upright', care: 'Easy', light: 'Low to bright' },
  { id: 'zz-75', name: 'ZZ Plant', category: 'Floor plants', subtitle: 'Glossy foliage · 75 cm', emoji: '🍃', color: '#54784b', dimensions: { x: 0.58, y: 0.75, z: 0.55 }, placement: 'floor', kind: 'plant', variant: 'rubber', care: 'Easy', light: 'Low to medium' },
  { id: 'bird-paradise-160', name: 'Bird of Paradise', category: 'Floor plants', subtitle: 'Bold tropical · 160 cm', emoji: '🌴', color: '#477b48', dimensions: { x: 0.9, y: 1.6, z: 0.82 }, placement: 'floor', kind: 'plant', variant: 'palm', care: 'Moderate', light: 'Bright' },
  { id: 'peace-lily-55', name: 'Peace Lily', category: 'Tabletop', subtitle: 'Soft flowering form · 55 cm', emoji: '🌼', color: '#6f9259', dimensions: { x: 0.42, y: 0.55, z: 0.4 }, placement: 'table', kind: 'plant', variant: 'flower', care: 'Moderate', light: 'Medium indirect' },
  { id: 'pothos-45', name: 'Golden Pothos', category: 'Tabletop', subtitle: 'Trailing foliage · 45 cm', emoji: '🌿', color: '#76934e', dimensions: { x: 0.55, y: 0.45, z: 0.5 }, placement: 'table', kind: 'plant', variant: 'trailing', care: 'Easy', light: 'Low to bright' },
  { id: 'peperomia-28', name: 'Peperomia', category: 'Tabletop', subtitle: 'Compact texture · 28 cm', emoji: '🌱', color: '#6e9b62', dimensions: { x: 0.3, y: 0.28, z: 0.3 }, placement: 'table', kind: 'plant', variant: 'simple', care: 'Easy', light: 'Medium indirect' },
  { id: 'fern-40', name: 'Boston Fern', category: 'Tabletop', subtitle: 'Feathery canopy · 40 cm', emoji: '🌿', color: '#5f965f', dimensions: { x: 0.48, y: 0.4, z: 0.48 }, placement: 'table', kind: 'plant', variant: 'palm', care: 'Moderate', light: 'Indirect' },
  { id: 'succulent-18', name: 'Succulent Trio', category: 'Tabletop', subtitle: 'Small sculptural set · 18 cm', emoji: '🌵', color: '#86a66b', dimensions: { x: 0.28, y: 0.18, z: 0.26 }, placement: 'table', kind: 'plant', variant: 'succulent', care: 'Easy', light: 'Bright' },
  { id: 'aloe-35', name: 'Aloe Vera', category: 'Tabletop', subtitle: 'Architectural rosette · 35 cm', emoji: '🌵', color: '#6b9670', dimensions: { x: 0.3, y: 0.35, z: 0.3 }, placement: 'table', kind: 'plant', variant: 'upright', care: 'Easy', light: 'Bright' },
  { id: 'terracotta-pot', name: 'Terracotta Planter', category: 'Planters', subtitle: 'Warm clay · 32 cm', emoji: '🏺', color: '#bd7653', dimensions: { x: 0.34, y: 0.3, z: 0.34 }, placement: 'floor', kind: 'planter', variant: 'simple', care: 'Matte clay', light: '—' },
  { id: 'stoneware-pot', name: 'Ivory Stoneware', category: 'Planters', subtitle: 'Soft ceramic · 28 cm', emoji: '🏺', color: '#d8cdb9', dimensions: { x: 0.3, y: 0.28, z: 0.3 }, placement: 'floor', kind: 'planter', variant: 'simple', care: 'Glazed ceramic', light: '—' },
  { id: 'concrete-pot', name: 'Concrete Vessel', category: 'Planters', subtitle: 'Quiet minimal · 24 cm', emoji: '🏺', color: '#a4a69c', dimensions: { x: 0.26, y: 0.24, z: 0.26 }, placement: 'floor', kind: 'planter', variant: 'simple', care: 'Cast concrete', light: '—' },
  { id: 'oak-stand', name: 'Oak Plant Stand', category: 'Stands', subtitle: 'Natural oak · 32 cm high', emoji: '🪵', color: '#b78857', dimensions: { x: 0.34, y: 0.32, z: 0.34 }, placement: 'floor', kind: 'stand', variant: 'simple', care: 'Oak finish', light: '—' },
  { id: 'walnut-stand', name: 'Walnut Low Stand', category: 'Stands', subtitle: 'Dark timber · 22 cm high', emoji: '🪵', color: '#805b43', dimensions: { x: 0.42, y: 0.22, z: 0.38 }, placement: 'floor', kind: 'stand', variant: 'simple', care: 'Walnut finish', light: '—' },
  { id: 'river-stone', name: 'River Stone Object', category: 'Decor', subtitle: 'Sculptural accent · 18 cm', emoji: '🪨', color: '#9d9b8e', dimensions: { x: 0.18, y: 0.12, z: 0.16 }, placement: 'table', kind: 'decor', variant: 'simple', care: 'Natural stone', light: '—' },
  { id: 'woven-basket', name: 'Woven Basket', category: 'Decor', subtitle: 'Natural texture · 36 cm', emoji: '🧺', color: '#b99a68', dimensions: { x: 0.38, y: 0.36, z: 0.38 }, placement: 'floor', kind: 'decor', variant: 'simple', care: 'Natural fibre', light: '—' },
];

export const getAsset = (id: string) => CATALOG.find((asset) => asset.id === id);
export const ROOM_LABELS: Record<RoomType, string> = {
  'living-room': 'Living room', bedroom: 'Bedroom', balcony: 'Balcony', custom: 'Custom room',
};
export const ROOM_TEMPLATES: Record<RoomType, { width: number; length: number; height: number }> = {
  'living-room': { width: 4.2, length: 3.6, height: 2.7 },
  bedroom: { width: 3.8, length: 3.4, height: 2.7 },
  balcony: { width: 3.2, length: 1.8, height: 2.6 },
  custom: { width: 4, length: 3.5, height: 2.7 },
};
