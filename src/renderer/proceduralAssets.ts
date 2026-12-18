import * as THREE from 'three';
import type { CatalogAsset } from '../domain/types';

const leafGeometryCache = new Map<string, THREE.BufferGeometry>();

function makeLeafGeometry(length: number, width: number, pointed = true) {
  const key = `${length.toFixed(2)}-${width.toFixed(2)}-${pointed}`;
  const cached = leafGeometryCache.get(key);
  if (cached) return cached;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-width * 0.05, length * 0.22, -width * 0.56, length * 0.58, 0, length);
  shape.bezierCurveTo(width * 0.56, length * 0.58, width * 0.05, length * 0.22, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape, 14);
  geometry.computeVertexNormals();
  leafGeometryCache.set(key, geometry);
  return geometry;
}

function makeMaterial(color: THREE.ColorRepresentation, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide });
}

function addStem(group: THREE.Group, start: THREE.Vector3, end: THREE.Vector3, color = '#5d754b', radius = 0.008) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.68, radius, direction.length(), 6), makeMaterial(color));
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  group.add(mesh);
}

function addLeaf(group: THREE.Group, base: THREE.Vector3, direction: THREE.Vector3, length: number, width: number, color: string, yaw = 0) {
  const geometry = makeLeafGeometry(length, width);
  const leaf = new THREE.Mesh(geometry, makeMaterial(color, 0.7));
  leaf.position.copy(base);
  leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
  leaf.rotateY(yaw);
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  group.add(leaf);
  const veinStart = base.clone().add(direction.clone().normalize().multiplyScalar(length * 0.08));
  const veinEnd = base.clone().add(direction.clone().normalize().multiplyScalar(length * 0.82));
  addStem(group, veinStart, veinEnd, '#8fa36b', 0.0022);
}

function addPot(group: THREE.Group, radius: number, height: number, color: string) {
  const potMat = makeMaterial(color, 0.86);
  const bottomRadius = radius * 0.76;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, bottomRadius, height, 32, 1, false), potMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.97, Math.max(0.009, radius * 0.07), 8, 32), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height * 0.98;
  group.add(rim);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.88, 28), makeMaterial('#44392d'));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = height * 0.91;
  group.add(soil);
  return height;
}

function addPlantLeaves(group: THREE.Group, asset: CatalogAsset, potHeight: number, potRadius: number) {
  const variant = asset.variant;
  const height = asset.dimensions.y;
  const leafColors = ['#47774b', '#5c8b53', '#6b9657', '#3f6a45', '#789e5e'];
  const h = Math.max(0.12, height - potHeight);
  const stemBase = potHeight * 0.96;

  if (variant === 'upright') {
    const count = asset.id.includes('snake') ? 9 : 7;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const base = new THREE.Vector3(Math.cos(a) * potRadius * 0.4, stemBase, Math.sin(a) * potRadius * 0.4);
      const dir = new THREE.Vector3(Math.cos(a) * 0.24, 0.9 + (i % 3) * 0.07, Math.sin(a) * 0.24);
      const end = base.clone().add(dir.clone().normalize().multiplyScalar(h * (0.72 + (i % 4) * 0.07)));
      addStem(group, base, end, '#627c4d', 0.006);
      addLeaf(group, base, dir, h * (0.82 + (i % 3) * 0.07), potRadius * 0.34, leafColors[i % leafColors.length], a);
    }
    return;
  }

  if (variant === 'palm') {
    const fronds = asset.id.includes('areca') || asset.id.includes('bird') ? 7 : 6;
    for (let i = 0; i < fronds; i++) {
      const angle = (i / fronds) * Math.PI * 2;
      const stemHeight = h * (0.52 + (i % 3) * 0.08);
      const base = new THREE.Vector3(Math.cos(angle) * potRadius * 0.2, stemBase, Math.sin(angle) * potRadius * 0.2);
      const tip = new THREE.Vector3(Math.cos(angle) * potRadius * 1.55, stemBase + stemHeight, Math.sin(angle) * potRadius * 1.55);
      addStem(group, base, tip, '#667a4b', 0.006);
      for (let j = 0; j < 6; j++) {
        const t = (j + 1) / 7;
        const center = base.clone().lerp(tip, t);
        const side = (j % 2 === 0 ? 1 : -1) * 0.19;
        const d = new THREE.Vector3(Math.cos(angle + side) * 0.7, 0.28 - t * 0.36, Math.sin(angle + side) * 0.7);
        addLeaf(group, center, d, h * 0.22, potRadius * 0.38, leafColors[(i + j) % leafColors.length], angle);
      }
    }
    return;
  }

  if (variant === 'trailing') {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const base = new THREE.Vector3(Math.cos(angle) * potRadius * 0.25, stemBase + h * 0.72, Math.sin(angle) * potRadius * 0.25);
      const end = new THREE.Vector3(Math.cos(angle) * potRadius * 2.15, stemBase + h * 0.08, Math.sin(angle) * potRadius * 2.15);
      addStem(group, base, end, '#65814d', 0.005);
      for (let j = 0; j < 4; j++) {
        const t = (j + 1) / 5;
        const point = base.clone().lerp(end, t);
        const dir = new THREE.Vector3(Math.cos(angle + (j % 2 ? 0.7 : -0.7)) * 0.58, 0.45, Math.sin(angle + (j % 2 ? 0.7 : -0.7)) * 0.58);
        addLeaf(group, point, dir, h * 0.25, potRadius * 0.42, leafColors[(i + j) % leafColors.length], angle);
      }
    }
    return;
  }

  if (variant === 'succulent') {
    for (let cluster = 0; cluster < 3; cluster++) {
      const cx = (cluster - 1) * potRadius * 0.72;
      const cz = (cluster === 1 ? 0.12 : -0.05) * potRadius;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const dir = new THREE.Vector3(Math.cos(a) * 0.45, 0.72 + (i % 2) * 0.15, Math.sin(a) * 0.45);
        addLeaf(group, new THREE.Vector3(cx, stemBase + cluster * h * 0.08, cz), dir, h * 0.32, potRadius * 0.54, ['#6f9a78', '#88a77c', '#5b8069'][i % 3], a);
      }
    }
    return;
  }

  if (variant === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const base = new THREE.Vector3(Math.cos(a) * potRadius * 0.35, stemBase, Math.sin(a) * potRadius * 0.35);
      const dir = new THREE.Vector3(Math.cos(a) * 0.35, 0.8, Math.sin(a) * 0.35);
      addStem(group, base, base.clone().add(dir.clone().multiplyScalar(h * 0.65)), '#5c8555', 0.005);
      addLeaf(group, base, dir, h * 0.58, potRadius * 0.48, leafColors[i % leafColors.length], a);
    }
    const flower = new THREE.Group();
    flower.position.set(0, height * 0.88, 0);
    for (let i = 0; i < 5; i++) {
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), makeMaterial('#f2eee0'));
      const angle = (i / 5) * Math.PI * 2;
      petal.position.set(Math.cos(angle) * 0.045, 0, Math.sin(angle) * 0.045);
      petal.scale.set(1.2, 0.45, 0.7); flower.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), makeMaterial('#e2bd55'));
    flower.add(center); group.add(flower);
    return;
  }

  const count = variant === 'rubber' ? 7 : 8;
  const centerStem = new THREE.Vector3(0, stemBase, 0);
  const top = new THREE.Vector3(0, stemBase + h * 0.8, 0);
  addStem(group, centerStem, top, '#617d4e', 0.012);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const t = 0.2 + (i / count) * 0.65;
    const base = new THREE.Vector3(Math.sin(a) * potRadius * 0.13, stemBase + h * t, Math.cos(a) * potRadius * 0.13);
    const dir = new THREE.Vector3(Math.sin(a) * 0.72, 0.45 + (i % 3) * 0.09, Math.cos(a) * 0.72);
    addStem(group, base, base.clone().add(dir.clone().multiplyScalar(h * 0.24)), '#708454', 0.006);
    addLeaf(group, base, dir, h * (variant === 'rubber' ? 0.38 : 0.34), potRadius * 0.95, leafColors[i % leafColors.length], a);
  }
}

function makeStand(group: THREE.Group, asset: CatalogAsset) {
  const width = asset.dimensions.x * 0.75;
  const depth = asset.dimensions.z * 0.75;
  const height = asset.dimensions.y;
  const wood = makeMaterial(asset.color, 0.7);
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.035, depth), wood);
  top.position.y = height - 0.02; top.castShadow = true; group.add(top);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, height, 0.035), wood);
    leg.position.set(x * width * 0.39, height / 2 - 0.015, z * depth * 0.39); leg.castShadow = true; group.add(leg);
  }
}

export function createAssetModel(asset: CatalogAsset): THREE.Group {
  const group = new THREE.Group();
  group.name = asset.name;
  const radius = Math.max(0.075, Math.min(asset.dimensions.x, asset.dimensions.z) * 0.34);
  if (asset.kind === 'stand') {
    makeStand(group, asset);
    return group;
  }
  if (asset.kind === 'decor') {
    if (asset.id === 'woven-basket') {
      addPot(group, radius * 1.1, asset.dimensions.y * 0.8, asset.color);
    } else {
      const stone = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), makeMaterial(asset.color));
      stone.scale.set(asset.dimensions.x, asset.dimensions.y * 0.85, asset.dimensions.z);
      stone.position.y = asset.dimensions.y * 0.78;
      stone.castShadow = true; group.add(stone);
    }
    return group;
  }
  const potHeight = Math.min(asset.dimensions.y * (asset.kind === 'planter' ? 0.82 : 0.24), Math.max(0.11, asset.dimensions.y * 0.25));
  addPot(group, radius, potHeight, asset.kind === 'planter' ? asset.color : '#bd8a69');
  if (asset.kind === 'plant') addPlantLeaves(group, asset, potHeight, radius);
  return group;
}
