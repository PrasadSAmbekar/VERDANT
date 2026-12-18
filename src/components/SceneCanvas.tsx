import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Project, SceneObject, Vec3 } from '../domain/types';
import { getAsset } from '../domain/catalog';
import { createAssetModel } from '../renderer/proceduralAssets';

export interface SceneCanvasHandle { exportPNG: () => string | null }
interface SceneCanvasProps {
  project: Project;
  selectedObjectId: string | null;
  onSelect: (id: string | null) => void;
  onMoveObject: (id: string, position: Vec3) => void;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    }
  });
}

function colorForWall(key: string) {
  const colors: Record<string, string> = {
    'warm-white': '#eee9df', sage: '#c8d3c0', 'soft-clay': '#d9b9a5', 'mist-grey': '#d4d8d4',
  };
  return colors[key] ?? colors['warm-white'];
}
function colorForFloor(key: string) {
  const colors: Record<string, string> = {
    oak: '#b99068', walnut: '#795b43', stone: '#aaa79b', 'light-ash': '#d1c8b5',
  };
  return colors[key] ?? colors.oak;
}

const SceneCanvas = forwardRef<SceneCanvasHandle, SceneCanvasProps>(function SceneCanvas({ project, selectedObjectId, onSelect, onMoveObject }, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const objectLayerRef = useRef<THREE.Group | null>(null);
  const objectMapRef = useRef<Map<string, THREE.Group>>(new Map());
  const selectionHelperRef = useRef<THREE.BoxHelper | null>(null);
  const dragRef = useRef<{ id: string; offsetX: number; offsetZ: number } | null>(null);
  const projectRef = useRef(project);
  const moveRef = useRef(onMoveObject);
  const selectRef = useRef(onSelect);
  projectRef.current = project;
  moveRef.current = onMoveObject;
  selectRef.current = onSelect;

  useImperativeHandle(ref, () => ({
    exportPNG: () => {
      const canvas = rendererRef.current?.domElement;
      if (!canvas) return null;
      try { return canvas.toDataURL('image/png'); } catch { return null; }
    },
  }), []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e9e6df');
    scene.fog = new THREE.Fog('#e9e6df', 10, 22);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);
    camera.position.set(5.8, 4.6, 6.2);
    camera.lookAt(0, 1.05, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.className = 'scene-canvas';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const hemisphere = new THREE.HemisphereLight('#fffaf0', '#a2a08d', 2.15);
    scene.add(hemisphere);
    const key = new THREE.DirectionalLight('#fff1d8', 3.1);
    key.position.set(-4.5, 8, 5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -7; key.shadow.camera.right = 7;
    key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
    scene.add(key);
    const fill = new THREE.DirectionalLight('#e2eee2', 1.1);
    fill.position.set(4, 4, -4); scene.add(fill);

    const roomLayer = new THREE.Group(); roomLayer.name = 'room-layer'; scene.add(roomLayer);
    const objectLayer = new THREE.Group(); objectLayer.name = 'object-layer'; scene.add(objectLayer);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.0, 0);
    controls.update();

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    controlsRef.current = controls;
    objectLayerRef.current = objectLayer;

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();

    const findObjectRoot = (object: THREE.Object3D): THREE.Group | null => {
      let current: THREE.Object3D | null = object;
      while (current && current !== objectLayer) {
        if (current.userData.objectId) return current as THREE.Group;
        current = current.parent;
      }
      return null;
    };
    const getPointerRay = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    };
    const clampPosition = (point: THREE.Vector3, objectId: string) => {
      const active = projectRef.current;
      const item = active.scene.objects.find((entry) => entry.id === objectId);
      const asset = item ? getAsset(item.assetId) : undefined;
      const halfW = (asset?.dimensions.x ?? 0.3) / 2;
      const halfD = (asset?.dimensions.z ?? 0.3) / 2;
      return {
        x: THREE.MathUtils.clamp(point.x, -active.scene.room.width / 2 + halfW, active.scene.room.width / 2 - halfW),
        y: 0,
        z: THREE.MathUtils.clamp(point.z, -active.scene.room.length / 2 + halfD, active.scene.room.length / 2 - halfD),
      };
    };

    const pointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      getPointerRay(event);
      const hits = raycaster.intersectObjects(objectLayer.children, true);
      const root = hits.length ? findObjectRoot(hits[0].object) : null;
      if (root) {
        const id = root.userData.objectId as string;
        selectRef.current(id);
        controls.enabled = false;
        raycaster.ray.intersectPlane(floorPlane, hitPoint);
        dragRef.current = { id, offsetX: root.position.x - hitPoint.x, offsetZ: root.position.z - hitPoint.z };
        renderer.domElement.setPointerCapture?.(event.pointerId);
        event.preventDefault();
      } else {
        selectRef.current(null);
      }
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragRef.current) return;
      getPointerRay(event);
      if (!raycaster.ray.intersectPlane(floorPlane, hitPoint)) return;
      const drag = dragRef.current;
      const root = objectMapRef.current.get(drag.id);
      if (!root) return;
      const point = hitPoint.clone();
      point.x += drag.offsetX; point.z += drag.offsetZ;
      const clamped = clampPosition(point, drag.id);
      root.position.set(clamped.x, 0, clamped.z);
    };
    const pointerUp = () => {
      if (!dragRef.current) return;
      const drag = dragRef.current;
      const root = objectMapRef.current.get(drag.id);
      controls.enabled = true;
      if (root) moveRef.current(drag.id, { x: root.position.x, y: 0, z: root.position.z });
      dragRef.current = null;
    };
    renderer.domElement.addEventListener('pointerdown', pointerDown);
    renderer.domElement.addEventListener('pointermove', pointerMove);
    renderer.domElement.addEventListener('pointerup', pointerUp);
    renderer.domElement.addEventListener('pointercancel', pointerUp);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      if (selectionHelperRef.current) selectionHelperRef.current.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', pointerDown);
      renderer.domElement.removeEventListener('pointermove', pointerMove);
      renderer.domElement.removeEventListener('pointerup', pointerUp);
      renderer.domElement.removeEventListener('pointercancel', pointerUp);
      if (selectionHelperRef.current) {
        scene.remove(selectionHelperRef.current);
        selectionHelperRef.current.geometry.dispose();
        (selectionHelperRef.current.material as THREE.Material).dispose();
      }
      objectLayer.children.forEach((child) => { if (child instanceof THREE.Group) disposeGroup(child); });
      roomLayer.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const mats = Array.isArray(object.material) ? object.material : [object.material]; mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      host.removeChild(renderer.domElement);
      objectMapRef.current.clear();
      sceneRef.current = null; rendererRef.current = null; objectLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const roomLayer = scene.getObjectByName('room-layer') as THREE.Group | undefined;
    if (!roomLayer) return;
    roomLayer.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const mats = Array.isArray(object.material) ? object.material : [object.material];
        mats.forEach((material) => material.dispose());
      }
    });
    roomLayer.clear();
    const { width, length, height } = project.scene.room;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(width, length),
      new THREE.MeshStandardMaterial({ color: colorForFloor(project.scene.room.floorMaterial), roughness: 0.82 }),
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = -0.008; roomLayer.add(floor);

    const wallMaterial = new THREE.MeshStandardMaterial({ color: colorForWall(project.scene.room.wallMaterial), roughness: 0.92, side: THREE.DoubleSide });
    const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, height, 0.12), wallMaterial);
    back.position.set(0, height / 2, -length / 2); back.receiveShadow = true; roomLayer.add(back);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.12, height, length), wallMaterial.clone());
    left.position.set(-width / 2, height / 2, 0); left.receiveShadow = true; roomLayer.add(left);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.12, height, length), wallMaterial.clone());
    right.position.set(width / 2, height / 2, 0); right.receiveShadow = true; roomLayer.add(right);
    const baseboardMaterial = new THREE.MeshStandardMaterial({ color: '#ded8cb', roughness: 0.8 });
    for (const [x, z, sx, sz] of [[0, -length / 2 + 0.07, width, 0.035], [-width / 2 + 0.07, 0, 0.035, length], [width / 2 - 0.07, 0, 0.035, length]] as const) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.11, sz), baseboardMaterial.clone());
      board.position.set(x, 0.055, z); roomLayer.add(board);
    }
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(width * 0.72, 3.0), Math.min(length * 0.68, 2.55)),
      new THREE.MeshStandardMaterial({ color: '#d8d1c2', roughness: 1, side: THREE.DoubleSide }),
    );
    rug.rotation.x = -Math.PI / 2; rug.position.set(0.1, 0.002, 0.22); rug.receiveShadow = true; roomLayer.add(rug);

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (camera && controls) {
      const distance = Math.max(width, length) * 1.65 + height * 0.5;
      camera.position.set(distance * 0.72, height * 1.65, distance * 0.84);
      controls.target.set(0, height * 0.38, 0); controls.update();
    }
  }, [project.scene.room]);

  useEffect(() => {
    const layer = objectLayerRef.current;
    if (!layer) return;
    layer.children.forEach((child) => { if (child instanceof THREE.Group) disposeGroup(child); });
    layer.clear();
    objectMapRef.current.clear();
    project.scene.objects.forEach((item: SceneObject) => {
      const asset = getAsset(item.assetId);
      if (!asset) return;
      const group = createAssetModel(asset);
      group.userData.objectId = item.id;
      group.position.set(item.position.x, item.position.y, item.position.z);
      group.rotation.set(item.rotation.x, item.rotation.y, item.rotation.z);
      layer.add(group);
      objectMapRef.current.set(item.id, group);
    });
  }, [project.scene.objects]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (selectionHelperRef.current) {
      scene.remove(selectionHelperRef.current);
      selectionHelperRef.current.geometry.dispose();
      (selectionHelperRef.current.material as THREE.Material).dispose();
      selectionHelperRef.current = null;
    }
    const group = selectedObjectId ? objectMapRef.current.get(selectedObjectId) : null;
    if (group) {
      const helper = new THREE.BoxHelper(group, '#a8bf91');
      selectionHelperRef.current = helper; scene.add(helper);
    }
  }, [selectedObjectId, project.scene.objects]);

  return (
    <div className="scene-host" ref={hostRef}>
      <div className="viewport-hint"><span className="hint-dot" /> Drag a plant to move <span className="hint-separator">·</span> Scroll to zoom <span className="hint-separator">·</span> Drag empty space to orbit</div>
      <div className="viewport-badge"><span className="live-dot" /> 3D STUDIO</div>
    </div>
  );
});

export default SceneCanvas;
