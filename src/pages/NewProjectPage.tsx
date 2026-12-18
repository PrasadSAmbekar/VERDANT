import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Leaf, Ruler, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROOM_LABELS, ROOM_TEMPLATES } from '../domain/catalog';
import type { RoomType } from '../domain/types';
import { useStudioStore } from '../store/useStudioStore';

const roomChoices: { id: RoomType; icon: string; detail: string }[] = [
  { id: 'living-room', icon: '▱', detail: 'A place to unwind' },
  { id: 'bedroom', icon: '⌂', detail: 'A softer retreat' },
  { id: 'balcony', icon: '▥', detail: 'A breath of fresh air' },
  { id: 'custom', icon: '＋', detail: 'Your own dimensions' },
];

export default function NewProjectPage() {
  const navigate = useNavigate();
  const createProject = useStudioStore((state) => state.createProject);
  const [roomType, setRoomType] = useState<RoomType>('living-room');
  const [name, setName] = useState('My green living room');
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const initial = ROOM_TEMPLATES['living-room'];
  const [width, setWidth] = useState(initial.width);
  const [length, setLength] = useState(initial.length);
  const [height, setHeight] = useState(initial.height);
  const [custom, setCustom] = useState(false);
  const displayValues = useMemo(() => unit === 'm' ? [width, length, height] : [width * 3.28084, length * 3.28084, height * 3.28084], [unit, width, length, height]);
  const setRoom = (type: RoomType) => {
    setRoomType(type);
    const template = ROOM_TEMPLATES[type];
    setWidth(template.width); setLength(template.length); setHeight(template.height);
    setCustom(type === 'custom');
  };
  const toMetres = (value: number) => unit === 'm' ? value : value / 3.28084;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if ([width, length, height].some((value) => !Number.isFinite(value) || value <= 0 || value > 30)) return;
    const id = createProject(name, roomType, { width: toMetres(width), length: toMetres(length), height: toMetres(height) });
    navigate(`/studio/${id}`);
  };

  return (
    <div className="new-project-page">
      <header className="studio-topbar create-topbar"><Link to="/" className="brand-lockup"><span className="brand-mark"><Leaf size={16} /></span><span>verdant<span className="brand-period">.</span></span></Link><div className="create-progress"><span className="progress-active" /> <span /> <span /> <small>NEW DESIGN</small></div><Link to="/" className="icon-button" aria-label="Close"><X size={18} /></Link></header>
      <main className="create-layout">
        <div className="create-form-column"><Link to="/" className="back-link"><ArrowLeft size={15} /> Back to home</Link><div className="section-kicker">LET'S START WITH THE SPACE</div><h1>Create your<br /><em>room canvas.</em></h1><p className="create-intro">A few details help us set the scale. You can change your room dimensions and surfaces any time in the studio.</p>
          <form onSubmit={submit}>
            <label className="field-label" htmlFor="project-name">Give your design a name</label><input className="text-field" id="project-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={48} placeholder="My green living room" />
            <div className="field-heading"><label className="field-label">Choose a room type</label><span className="field-note">STEP 01</span></div>
            <div className="room-choice-grid">{roomChoices.map((choice) => <button type="button" key={choice.id} onClick={() => setRoom(choice.id)} className={`room-choice ${roomType === choice.id ? 'active' : ''}`}><span className="room-choice-symbol">{choice.icon}</span><span className="room-choice-name">{ROOM_LABELS[choice.id]}</span><small>{choice.detail}</small>{roomType === choice.id && <span className="room-choice-check"><Check size={12} /></span>}</button>)}</div>
            <div className="field-heading dimensions-heading"><label className="field-label">Room dimensions</label><div className="unit-switch"><button type="button" onClick={() => setUnit('m')} className={unit === 'm' ? 'active' : ''}>Metres</button><button type="button" onClick={() => setUnit('ft')} className={unit === 'ft' ? 'active' : ''}>Feet</button></div></div>
            <div className="dimension-grid"><label><span>Width <small>↔</small></span><div className="number-wrap"><input type="number" min="1" max="30" step="0.1" value={displayValues[0].toFixed(2)} onChange={(event) => setWidth(toMetres(Number(event.target.value)))} /><b>{unit}</b></div></label><label><span>Length <small>↕</small></span><div className="number-wrap"><input type="number" min="1" max="30" step="0.1" value={displayValues[1].toFixed(2)} onChange={(event) => setLength(toMetres(Number(event.target.value)))} /><b>{unit}</b></div></label><label><span>Height <small>⌃</small></span><div className="number-wrap"><input type="number" min="1" max="30" step="0.1" value={displayValues[2].toFixed(2)} onChange={(event) => setHeight(toMetres(Number(event.target.value)))} /><b>{unit}</b></div></label></div>
            <div className="dimension-note"><Ruler size={15} /><span>These are your dimensions, not verified measurements. The studio uses metres internally for realistic object scale.</span></div>
            <button type="submit" className="button-primary create-submit">Build my room <ArrowRight size={17} /></button>
          </form>
        </div>
        <aside className="create-preview-column"><div className="preview-kicker"><span>YOUR CANVAS</span><span>01 / 01</span></div><div className="room-blueprint"><div className="blueprint-top">{(unit === 'm' ? width : width * 3.28084).toFixed(1)} {unit}</div><div className="blueprint-room"><span className="blueprint-dimension vertical">{(unit === 'm' ? length : length * 3.28084).toFixed(1)} {unit}</span><div className="blueprint-inside"><div className="blueprint-window" /><div className="blueprint-center"><Leaf size={25} /><span>{ROOM_LABELS[roomType].toUpperCase()}</span><small>YOUR SPACE</small></div><div className="blueprint-door" /></div></div><div className="blueprint-bottom"><span>FLOOR PLAN PREVIEW</span><span>{(width * length).toFixed(1)} m²</span></div></div><div className="preview-benefits"><div><span className="benefit-check"><Check size={12} /></span><span><b>Real-world scale</b><small>Objects use physical dimensions</small></span></div><div><span className="benefit-check"><Check size={12} /></span><span><b>Editable any time</b><small>Change colour, size and layout</small></span></div><div><span className="benefit-check"><Check size={12} /></span><span><b>Saved on this device</b><small>No account or sign-in required</small></span></div></div><p className="preview-footnote">{custom ? 'Custom room selected — dimensions are all yours.' : `${ROOM_LABELS[roomType]} template selected — adjust dimensions to match your space.`}</p></aside>
      </main>
    </div>
  );
}
