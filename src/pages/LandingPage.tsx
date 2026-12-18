import { ArrowRight, ArrowUpRight, Check, ChevronRight, Leaf, Move3D, PanelsTopLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const examples = [
  { name: 'Soft botanical', tag: 'LIVING ROOM', plants: 'Monstera · Areca · Oak', className: 'example-one' },
  { name: 'Quiet Japandi', tag: 'BEDROOM', plants: 'Snake plant · Stoneware', className: 'example-two' },
  { name: 'Urban oasis', tag: 'BALCONY', plants: 'Fern · Pothos · Clay', className: 'example-three' },
];

export default function LandingPage() {
  return (
    <div className="landing-page">
      <header className="marketing-nav">
        <Link to="/" className="brand-lockup"><span className="brand-mark"><Leaf size={17} /></span><span>verdant<span className="brand-period">.</span></span></Link>
        <nav className="marketing-links"><a href="#how-it-works">How it works</a><a href="#inspiration">Inspiration</a><Link to="/designs">My designs</Link></nav>
        <Link to="/studio/new" className="nav-cta">Open studio <ArrowUpRight size={15} /></Link>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> A little more nature, right where you live</div>
            <h1>Make room<br />for <em>the green.</em></h1>
            <p className="hero-description">A thoughtful 3D studio for bringing plants and natural textures into your space. Try an arrangement, find its place, and make it yours.</p>
            <div className="hero-actions"><Link to="/studio/new" className="button-primary">Start designing <ArrowRight size={17} /></Link><a href="#how-it-works" className="text-link">See how it works <ChevronRight size={16} /></a></div>
            <div className="hero-proof"><span className="proof-icon"><Check size={13} /></span> Free to explore <span className="proof-divider" /> No account needed <span className="proof-divider" /> Works in your browser</div>
          </div>
          <div className="hero-art">
            <div className="hero-art-label"><span>01 / YOUR SPACE</span><span>3D ROOM STUDIO</span></div>
            <div className="hero-room-image">
              <div className="room-backwall" /><div className="room-sidewall" /><div className="room-floor" />
              <div className="room-window"><i /><i /><i /><i /></div>
              <div className="room-sofa"><div className="sofa-back" /><div className="sofa-seat" /><div className="sofa-arm left" /><div className="sofa-arm right" /><div className="sofa-cushion c1" /><div className="sofa-cushion c2" /></div>
              <div className="room-table"><i /></div>
              <div className="hero-plant plant-large"><i className="pot" /><b /><b /><b /><b /><b /><b /></div>
              <div className="hero-plant plant-small"><i className="pot" /><b /><b /><b /><b /></div>
              <div className="hero-art-caption"><span className="caption-dot" /> A calmer corner, designed by you</div>
            </div>
            <div className="hero-art-foot"><span>DRAG · PLACE · EXPLORE</span><span>01 — 03</span></div>
            <div className="floating-note"><span className="floating-note-icon"><Move3D size={16} /></span><span><strong>True-to-scale objects</strong><small>Designed in metres</small></span></div>
          </div>
        </section>

        <section className="marquee-strip"><span>ROOM TO GROW</span><i /> <span>DESIGN WITH NATURE</span><i /> <span>MAKE IT YOURS</span><i /> <span>ROOM TO GROW</span></section>

        <section className="how-section" id="how-it-works">
          <div className="section-kicker">A SIMPLE WAY TO BEGIN</div>
          <div className="section-heading-row"><h2>From empty room<br />to <em>your kind of calm.</em></h2><p>No moodboard guesswork. Build a room at your own dimensions, add life to it, and see how each piece fits before you bring it home.</p></div>
          <div className="steps-grid">
            <article className="step-card"><div className="step-number">01</div><div className="step-icon icon-room"><PanelsTopLeft size={24} /></div><h3>Set your space</h3><p>Choose a room type or enter your own dimensions. Start with a clean, simple canvas.</p></article>
            <article className="step-card"><div className="step-number">02</div><div className="step-icon icon-leaf"><Leaf size={24} /></div><h3>Bring in the green</h3><p>Explore a curated collection of plants, planters and natural accents at real-world scale.</p></article>
            <article className="step-card"><div className="step-number">03</div><div className="step-icon icon-spark"><Sparkles size={24} /></div><h3>Find the feeling</h3><p>Move, rotate, compare and save the arrangement that makes your room feel like home.</p></article>
          </div>
        </section>

        <section className="inspiration-section" id="inspiration">
          <div className="section-kicker">A FEW PLACES TO START</div>
          <div className="inspiration-head"><h2>Find your <em>green mood.</em></h2><Link to="/studio/new" className="underlined-link">Create your own <ArrowUpRight size={15} /></Link></div>
          <div className="examples-grid">{examples.map((example, index) => <article className={`example-card ${example.className}`} key={example.name}><div className="example-scene"><div className="example-window" /><div className="example-furniture" /><div className={`example-foliage f${index}`}><b /><b /><b /><b /><b /></div><div className="example-pot" /></div><div className="example-meta"><div><span>{example.tag}</span><h3>{example.name}</h3><p>{example.plants}</p></div><span className="example-arrow"><ArrowUpRight size={17} /></span></div></article>)}</div>
        </section>

        <section className="closing-cta"><div><div className="section-kicker light">YOUR SPACE, YOUR PACE</div><h2>Good things grow<br /><em>with a little room.</em></h2><p>Make a space for something living.</p></div><Link to="/studio/new" className="button-light">Create a room <ArrowRight size={17} /></Link><div className="closing-leaf leaf-a" /><div className="closing-leaf leaf-b" /><div className="closing-leaf leaf-c" /></section>
      </main>
      <footer className="marketing-footer"><Link to="/" className="brand-lockup"><span className="brand-mark"><Leaf size={15} /></span><span>verdant<span className="brand-period">.</span></span></Link><span>Design a little more nature into everyday.</span><span>© 2026 VERDANT Studio</span></footer>
    </div>
  );
}
