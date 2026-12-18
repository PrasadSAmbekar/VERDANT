import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Download, Leaf, MousePointer2, Move, Redo2, RotateCcw, Save, Search, Settings2, Trash2, Undo2, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import SceneCanvas, { type SceneCanvasHandle } from '../components/SceneCanvas';
import { CATALOG, ROOM_LABELS, getAsset } from '../domain/catalog';
import type { AssetCategory, Vec3 } from '../domain/types';
import { clampRoomPosition } from '../domain/scene';
import { getActiveProject, useStudioStore } from '../store/useStudioStore';

const CATEGORIES: AssetCategory[] = ['All', 'Floor plants', 'Tabletop', 'Planters', 'Stands', 'Decor'];
const WALL_SWATCHES = [{ key: 'warm-white', color: '#eee9df', name: 'Warm white' }, { key: 'sage', color: '#c8d3c0', name: 'Sage' }, { key: 'soft-clay', color: '#d9b9a5', name: 'Soft clay' }, { key: 'mist-grey', color: '#d4d8d4', name: 'Mist grey' }];
const FLOOR_SWATCHES = [{ key: 'oak', color: '#b99068', name: 'Natural oak' }, { key: 'walnut', color: '#795b43', name: 'Walnut' }, { key: 'stone', color: '#aaa79b', name: 'Stone' }, { key: 'light-ash', color: '#d1c8b5', name: 'Light ash' }];

function round(value: number) { return Math.round(value * 100) / 100; }

export default function StudioPage() {
  const { projectId } = useParams();
  const state = useStudioStore();
  const project = useStudioStore((store) => getActiveProject(store));
  const openProject = useStudioStore((store) => store.openProject);
  const closeProject = useStudioStore((store) => store.closeProject);
  const addAsset = useStudioStore((store) => store.addAsset);
  const updateScene = useStudioStore((store) => store.updateScene);
  const moveObject = useStudioStore((store) => store.moveObject);
  const rotateObject = useStudioStore((store) => store.rotateObject);
  const removeObject = useStudioStore((store) => store.removeObject);
  const duplicateObject = useStudioStore((store) => store.duplicateObject);
  const saveCurrent = useStudioStore((store) => store.saveCurrent);
  const setSelected = useStudioStore((store) => store.setSelected);
  const undo = useStudioStore((store) => store.undo);
  const redo = useStudioStore((store) => store.redo);
  const setToast = useStudioStore((store) => store.setToast);
  const canvasRef = useRef<SceneCanvasHandle>(null);
  const [category, setCategory] = useState<AssetCategory>('All');
  const [search, setSearch] = useState('');
  const [showRoomSettings, setShowRoomSettings] = useState(false);
  const [showMobileCatalogue, setShowMobileCatalogue] = useState(false);
  const [arStatus, setArStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');

  useEffect(() => {
    if (projectId) openProject(projectId);
    return () => closeProject();
  }, [projectId, openProject, closeProject]);

  useEffect(() => {
    let active = true;
    const xr = (navigator as Navigator & { xr?: { isSessionSupported?: (mode: string) => Promise<boolean> } }).xr;
    if (!window.isSecureContext || !xr?.isSessionSupported) {
      setArStatus('unavailable');
      return () => { active = false; };
    }
    xr.isSessionSupported('immersive-ar').then((supported) => {
      if (active) setArStatus(supported ? 'available' : 'unavailable');
    }).catch(() => { if (active) setArStatus('unavailable'); });
    return () => { active = false; };
  }, []);

  const filteredAssets = useMemo(() => CATALOG.filter((asset) => {
    const inCategory = category === 'All' || asset.category === category;
    const needle = search.trim().toLowerCase();
    const inSearch = !needle || `${asset.name} ${asset.category} ${asset.subtitle}`.toLowerCase().includes(needle);
    return inCategory && inSearch;
  }), [category, search]);

  if (!project) {
    const found = state.projects.some((item) => item.id === projectId);
    return <div className="loading-page"><Leaf size={24} />{found ? 'Opening your room…' : 'This design could not be found.'}<Link to="/designs">View saved designs</Link></div>;
  }

  const selectedObject = project.scene.objects.find((object) => object.id === state.selectedObjectId) ?? null;
  const selectedAsset = selectedObject ? getAsset(selectedObject.assetId) : undefined;
  const changeRoom = (patch: Partial<typeof project.scene.room>) => {
    const room = { ...project.scene.room, ...patch };
    const objects = project.scene.objects.map((object) => {
      const asset = getAsset(object.assetId);
      const position = clampRoomPosition(object.position.x, object.position.z, room.width, room.length, asset?.dimensions.x, asset?.dimensions.z);
      return { ...object, position };
    });
    updateScene({ ...project.scene, room, objects });
  };

  const exportSnapshot = () => {
    const image = canvasRef.current?.exportPNG();
    if (!image) { setToast('Could not export this snapshot'); return; }
    const link = document.createElement('a');
    link.href = image;
    link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'verdant-design'}.png`;
    link.click();
    setToast('Snapshot exported as PNG');
  };

  const editPosition = (axis: 'x' | 'z', value: number) => {
    if (!selectedObject) return;
    const next: Vec3 = { ...selectedObject.position, [axis]: value };
    moveObject(selectedObject.id, next);
  };
  const rotateBy = (amount: number) => {
    if (!selectedObject) return;
    rotateObject(selectedObject.id, selectedObject.rotation.y + amount);
  };
  const arAction = () => {
    setToast('This secure browser reports immersive AR support. Live hit-test placement is not included in this prototype yet; your design is safe in 3D Studio.');
  };

  return (
    <div className="studio-page">
      <header className="studio-topbar">
        <div className="studio-brand-row"><Link to="/" className="brand-lockup"><span className="brand-mark"><Leaf size={16} /></span><span>verdant<span className="brand-period">.</span></span></Link><span className="topbar-separator" /><Link to="/designs" className="back-to-designs"><ArrowLeft size={14} /> Designs</Link></div>
        <div className="project-title-block"><span className="project-name-top">{project.name}</span><span className={`save-indicator ${state.dirty ? 'unsaved' : ''}`}><i /> {state.dirty ? 'Unsaved changes' : 'Saved'}</span></div>
        <div className="studio-actions"><button className="icon-button" title="Undo" aria-label="Undo" disabled={!state.past.length} onClick={undo}><Undo2 size={17} /></button><button className="icon-button" title="Redo" aria-label="Redo" disabled={!state.future.length} onClick={redo}><Redo2 size={17} /></button><span className="topbar-separator" /><button className="topbar-button secondary" onClick={exportSnapshot}><Download size={15} /> <span>Export</span></button><button className="topbar-button primary-small" onClick={saveCurrent}><Save size={15} /> Save design</button></div>
      </header>

      <div className="studio-workspace">
        <aside className={`catalog-panel ${showMobileCatalogue ? 'mobile-open' : ''}`}>
          <div className="panel-heading"><div><span className="panel-kicker">THE COLLECTION</span><h2>Find your green.</h2></div><button className="mobile-panel-close icon-button" onClick={() => setShowMobileCatalogue(false)} aria-label="Close catalogue"><X size={17} /></button></div>
          <div className="catalog-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search plants & objects" aria-label="Search plants and objects" />{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={13} /></button>}</div>
          <div className="category-scroll">{CATEGORIES.map((item) => <button key={item} onClick={() => setCategory(item)} className={`category-chip ${category === item ? 'active' : ''}`}>{item}</button>)}</div>
          <div className="catalog-count"><span>{filteredAssets.length} pieces</span><span>CURATED OBJECTS</span></div>
          <div className="asset-grid">{filteredAssets.map((asset) => <button key={asset.id} className="asset-card" onClick={() => { addAsset(asset); setShowMobileCatalogue(false); }} title={`Add ${asset.name} to room`}><div className="asset-art" style={{ '--asset-color': asset.color } as CSSProperties}><span className="asset-emoji">{asset.emoji}</span><span className="asset-dimensions">{Math.round(asset.dimensions.y * 100)} cm</span><i className="asset-art-shadow" /></div><span className="asset-name">{asset.name}</span><span className="asset-subtitle">{asset.subtitle}</span><span className="asset-add"><span>+</span> Add</span></button>)}</div>
          {filteredAssets.length === 0 && <div className="empty-catalogue">No objects match that search. Try another name or category.</div>}
          <div className="catalog-footer"><span className="footer-leaf"><Leaf size={14} /></span><span>Every object is represented at approximate real-world scale.</span></div>
        </aside>

        <main className="studio-main">
          <div className="canvas-toolbar"><div className="canvas-breadcrumb"><span>{ROOM_LABELS[project.roomType]}</span><ChevronDown size={13} /><span className="canvas-room-size">{project.scene.room.width.toFixed(1)} × {project.scene.room.length.toFixed(1)} m</span></div><div className="canvas-tools"><span className="canvas-tool-label">VIEW</span><button className="view-tool active" title="Select objects"><MousePointer2 size={15} /></button><button className="view-tool" title="Pan and orbit"><Move size={15} /></button><button className="view-tool" title="Room settings" onClick={() => setShowRoomSettings(true)}><Settings2 size={15} /></button><span className="tool-divider" />{arStatus === 'available' ? <button className="ar-launch-button" onClick={arAction}>AR capability <ArrowRight size={12} /></button> : <span className="ar-fallback-label">{arStatus === 'checking' ? 'Checking AR…' : 'Live AR unavailable · 3D works here'}</span>}<span className="tool-divider" /><button className="canvas-tool-label-btn" onClick={() => setToast('Your room is shown in 3D at a consistent scale.')}>3D View <ChevronDown size={12} /></button></div></div>
          <div className="scene-stage"><SceneCanvas ref={canvasRef} project={project} selectedObjectId={state.selectedObjectId} onSelect={setSelected} onMoveObject={moveObject} /><div className="scene-stats"><span><i /> {project.scene.objects.length} {project.scene.objects.length === 1 ? 'object' : 'objects'} in scene</span><span>METRES · REAL SCALE</span></div><button className="mobile-add-button" onClick={() => setShowMobileCatalogue(true)}><span>+</span> Add an object</button></div>
          <div className="studio-bottom-bar"><div className="bottom-tip"><span className="tip-key">TIP</span> Select an object to adjust its placement, rotation and details.</div><div className="bottom-right"><span>SCENE 01</span><span className="bottom-separator" /><button onClick={() => setShowRoomSettings(true)}>Room settings <ArrowRight size={13} /></button></div></div>
        </main>

        <aside className="inspector-panel">
          <div className="inspector-header"><div><span className="panel-kicker">DETAILS</span><h2>{selectedAsset ? 'Object settings' : 'Your room'}</h2></div><button className="icon-button" aria-label="Room settings" onClick={() => setShowRoomSettings(true)}><Settings2 size={17} /></button></div>
          {selectedAsset && selectedObject ? <div className="inspector-object">
            <div className="selected-asset-card" style={{ '--asset-color': selectedAsset.color } as CSSProperties}><span>{selectedAsset.emoji}</span><div><b>{selectedAsset.name}</b><small>{selectedAsset.category} · {selectedAsset.subtitle.split('·')[0].trim()}</small></div></div>
            <div className="inspector-section"><div className="inspector-section-title">OBJECT DIMENSIONS <span>LOCKED TO SCALE</span></div><div className="dimension-readout"><div><small>WIDTH</small><b>{selectedAsset.dimensions.x.toFixed(2)} <i>m</i></b></div><div><small>HEIGHT</small><b>{selectedAsset.dimensions.y.toFixed(2)} <i>m</i></b></div><div><small>DEPTH</small><b>{selectedAsset.dimensions.z.toFixed(2)} <i>m</i></b></div></div></div>
            <div className="inspector-section"><div className="inspector-section-title">POSITION <span>METRES</span></div><div className="transform-grid"><label><span>X</span><div><input type="number" step="0.05" value={round(selectedObject.position.x)} onChange={(event) => editPosition('x', Number(event.target.value))} /></div></label><label><span>Z</span><div><input type="number" step="0.05" value={round(selectedObject.position.z)} onChange={(event) => editPosition('z', Number(event.target.value))} /></div></label></div></div>
            <div className="inspector-section"><div className="inspector-section-title">ROTATION <span>Y AXIS</span></div><div className="rotation-control"><button onClick={() => rotateBy(-Math.PI / 12)} title="Rotate left 15 degrees"><RotateCcw size={15} /></button><div><b>{Math.round((selectedObject.rotation.y * 180 / Math.PI + 360) % 360)}°</b><small>Horizontal rotation</small></div><button onClick={() => rotateBy(Math.PI / 12)} title="Rotate right 15 degrees"><RotateCcw size={15} className="flip-icon" /></button></div><input className="rotation-slider" type="range" min="0" max="360" step="5" value={Math.round((selectedObject.rotation.y * 180 / Math.PI + 360) % 360)} onChange={(event) => rotateObject(selectedObject.id, Number(event.target.value) * Math.PI / 180)} aria-label="Object rotation" /></div>
            <div className="inspector-section plant-care"><div className="inspector-section-title">PLANT NOTES <span>QUICK GUIDE</span></div><div className="care-row"><span>Light</span><b>{selectedAsset.light ?? '—'}</b></div><div className="care-row"><span>Care level</span><b>{selectedAsset.care ?? '—'}</b></div></div>
            <div className="object-actions"><button onClick={() => duplicateObject(selectedObject.id)}><Copy size={14} /> Duplicate</button><button className="delete-action" onClick={() => removeObject(selectedObject.id)}><Trash2 size={14} /> Remove</button></div>
          </div> : <div className="room-inspector">
            <div className="room-summary-art"><div className="mini-room-icon"><span /><span /><span /></div><div><b>{ROOM_LABELS[project.roomType]}</b><small>{project.scene.room.width.toFixed(1)} m × {project.scene.room.length.toFixed(1)} m × {project.scene.room.height.toFixed(1)} m</small></div></div>
            <div className="inspector-section"><div className="inspector-section-title">ROOM SURFACES <span>PRESETS</span></div><div className="surface-heading">Wall colour</div><div className="swatch-row">{WALL_SWATCHES.map((swatch) => <button key={swatch.key} className={`surface-swatch ${project.scene.room.wallMaterial === swatch.key ? 'selected' : ''}`} title={swatch.name} onClick={() => changeRoom({ wallMaterial: swatch.key })} style={{ background: swatch.color }}>{project.scene.room.wallMaterial === swatch.key && <Check size={13} />}</button>)}</div><div className="surface-heading floor-heading">Floor finish</div><div className="swatch-row">{FLOOR_SWATCHES.map((swatch) => <button key={swatch.key} className={`surface-swatch ${project.scene.room.floorMaterial === swatch.key ? 'selected' : ''}`} title={swatch.name} onClick={() => changeRoom({ floorMaterial: swatch.key })} style={{ background: swatch.color }}>{project.scene.room.floorMaterial === swatch.key && <Check size={13} />}</button>)}</div></div>
            <div className="inspector-empty"><div className="empty-plant-icon"><Leaf size={22} /></div><b>Your room is ready for a little life.</b><p>Choose a plant from the collection and add it to the room. You can move it around and adjust the details later.</p><button onClick={() => document.querySelector('.catalog-panel')?.scrollTo({ top: 0, behavior: 'smooth' })}>Explore the collection <ArrowRight size={14} /></button></div>
            <button className="room-settings-link" onClick={() => setShowRoomSettings(true)}>Edit room dimensions <ArrowRight size={14} /></button>
          </div>}
          <div className="inspector-bottom-note"><span><Check size={13} /></span> Your changes are saved locally on this device.</div>
        </aside>
      </div>

      {showRoomSettings && <div className="modal-scrim" onClick={() => setShowRoomSettings(false)}><div className="room-modal" onClick={(event) => event.stopPropagation()}><div className="modal-top"><div><span className="panel-kicker">SPACE SETTINGS</span><h2>Make it your room.</h2></div><button className="icon-button" onClick={() => setShowRoomSettings(false)} aria-label="Close room settings"><X size={18} /></button></div><p>Adjust the room's dimensions. Existing objects stay in place where possible.</p><div className="modal-dimensions">{(['width', 'length', 'height'] as const).map((axis) => <label key={axis}><span>{axis[0].toUpperCase() + axis.slice(1)}</span><div><input type="number" min="1" max="12" step="0.1" value={project.scene.room[axis]} onChange={(event) => changeRoom({ [axis]: Math.max(1, Math.min(12, Number(event.target.value))) } as Partial<typeof project.scene.room>)} /><b>m</b></div></label>)}</div><div className="modal-info"><Check size={14} /> User-entered dimensions are estimates and are not verified measurements.</div><button className="button-primary modal-done" onClick={() => setShowRoomSettings(false)}>Done <Check size={15} /></button></div></div>}
      <div className="mobile-catalogue-scrim" style={{ display: showMobileCatalogue ? 'block' : 'none' }} onClick={() => setShowMobileCatalogue(false)} />
      <div className="mobile-studio-hint" aria-hidden="true">{project.scene.objects.length} objects <span>·</span> {state.dirty ? 'Unsaved' : 'Saved'} <span>·</span> <button onClick={exportSnapshot}><Download size={13} /> Export</button></div>
    </div>
  );
}
