import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Copy, Leaf, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROOM_LABELS } from '../domain/catalog';
import { useStudioStore } from '../store/useStudioStore';

function RoomThumb({ objects }: { objects: number }) {
  return <div className="design-thumb"><div className="thumb-wall" /><div className="thumb-floor" /><div className="thumb-plant p1">🌿</div>{objects > 1 && <div className="thumb-plant p2">🪴</div>}<div className="thumb-rug" /></div>;
}

export default function DesignsPage() {
  const projects = useStudioStore((state) => state.projects);
  const openProject = useStudioStore((state) => state.openProject);
  const deleteProject = useStudioStore((state) => state.deleteProject);
  const createProject = useStudioStore((state) => state.createProject);
  const setToast = useStudioStore((state) => state.setToast);
  const navigate = useNavigate();
  const [menuId, setMenuId] = useState<string | null>(null);
  const open = (id: string) => { openProject(id); navigate(`/studio/${id}`); };
  const duplicate = (id: string) => {
    const project = projects.find((item) => item.id === id);
    if (!project) return;
    const newId = createProject(`${project.name} copy`, project.roomType, { width: project.scene.room.width, length: project.scene.room.length, height: project.scene.room.height });
    const created = useStudioStore.getState().projects.find((item) => item.id === newId);
    if (created) useStudioStore.getState().updateScene({ ...project.scene, room: { ...project.scene.room, id: created.scene.room.id }, objects: project.scene.objects.map((object) => ({ ...object, id: `${object.id}_copy_${Math.random().toString(36).slice(2, 5)}` })) });
    useStudioStore.getState().saveCurrent();
    setToast('A copy of your design is ready');
  };
  return (
    <div className="designs-page">
      <header className="studio-topbar designs-topbar"><Link to="/" className="brand-lockup"><span className="brand-mark"><Leaf size={16} /></span><span>verdant<span className="brand-period">.</span></span></Link><Link to="/" className="back-to-designs"><ArrowLeft size={14} /> Home</Link><Link to="/studio/new" className="topbar-button primary-small"><Plus size={15} /> New design</Link></header>
      <main className="designs-main"><div className="section-kicker">YOUR LITTLE CORNER OF THE WORLD</div><div className="designs-title-row"><div><h1>Your <em>designs.</em></h1><p>Every room you've imagined, all in one place.</p></div><span className="designs-count">{projects.length.toString().padStart(2, '0')} SAVED</span></div>
        {projects.length === 0 ? <div className="empty-designs"><div className="empty-design-illustration"><div className="empty-design-wall" /><div className="empty-design-floor" /><div className="empty-design-pot">🌿</div></div><h2>It's a blank canvas.</h2><p>Your saved rooms will live here. Start with one small corner and see where it grows.</p><Link to="/studio/new" className="button-primary">Create your first room <ArrowUpRight size={16} /></Link></div> : <div className="designs-grid">{projects.map((project) => <article className="design-card" key={project.id}><button className="design-thumb-button" onClick={() => open(project.id)} aria-label={`Open ${project.name}`}><RoomThumb objects={project.scene.objects.length} /><span className="design-open-label">OPEN DESIGN <ArrowUpRight size={13} /></span></button><div className="design-card-body"><div><span className="design-room-type">{ROOM_LABELS[project.roomType].toUpperCase()}</span><h3>{project.name}</h3><p>{project.scene.objects.length} {project.scene.objects.length === 1 ? 'object' : 'objects'} <span>·</span> Edited {new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(new Date(project.updatedAt))}</p></div><div className="design-menu-wrap"><button className="icon-button" onClick={() => setMenuId(menuId === project.id ? null : project.id)} aria-label={`More actions for ${project.name}`}><MoreHorizontal size={19} /></button>{menuId === project.id && <div className="design-menu"><button onClick={() => { duplicate(project.id); setMenuId(null); }}><Copy size={14} /> Duplicate</button><button className="danger" onClick={() => { if (window.confirm(`Delete “${project.name}”? This cannot be undone.`)) deleteProject(project.id); setMenuId(null); }}><Trash2 size={14} /> Delete</button></div>}</div></div></article>)}</div>}
      </main><footer className="marketing-footer designs-footer"><Link to="/" className="brand-lockup"><span className="brand-mark"><Leaf size={15} /></span><span>verdant<span className="brand-period">.</span></span></Link><span>Saved privately on this device</span><span>© 2026 VERDANT Studio</span></footer>
    </div>
  );
}
