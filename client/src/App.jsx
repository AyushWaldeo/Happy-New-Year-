import React, { useEffect, useRef, useState } from 'react';

const wishes = [
  ['🌱', 'New beginnings', 'The courage to start again, try something new and grow into your best self.', '01 / GROW'],
  ['💛', 'More happiness', 'More laughter, peaceful days, kind people and moments worth remembering.', '02 / SHINE'],
  ['🌟', 'Dreams come true', 'May the goals you are working for turn into stories you are proud of.', '03 / BECOME']
];

function Fireworks({ burstKey }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, last = 0;
    let particles = [];
    const palette = ['#f8d78b', '#f4a8a8', '#a7c8ff', '#ffffff', '#d4a8ff'];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const launch = (x = Math.random() * w, y = h * (.14 + Math.random() * .35)) => {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const count = 58 + Math.floor(Math.random() * 35);
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count, speed = 1.1 + Math.random() * 3.5;
        particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 80, color, size: 1 + Math.random() * 1.7 });
      }
    };
    resize();
    window.addEventListener('resize', resize);
    const onClick = e => launch(e.clientX, e.clientY);
    canvas.addEventListener('pointerdown', onClick);
    if (burstKey) for (let i = 0; i < 5; i++) setTimeout(() => launch(w * (.15 + Math.random() * .7), h * (.2 + Math.random() * .3)), i * 160);
    const animate = time => {
      ctx.clearRect(0, 0, w, h);
      if (time - last > 1900) { launch(); last = time; }
      particles = particles.filter(p => p.life > 0);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy; p.vy += .018; p.vx *= .992; p.life--;
        ctx.globalAlpha = Math.max(0, p.life / 80); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1; raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); canvas.removeEventListener('pointerdown', onClick); };
  }, [burstKey]);
  return <canvas ref={canvasRef} className="fireworks" aria-hidden="true" />;
}

function Countdown() {
  const target = new Date('2027-01-01T00:00:00');
  const getTime = () => Math.max(0, target.getTime() - Date.now());
  const [remaining, setRemaining] = useState(getTime);
  useEffect(() => { const timer = setInterval(() => setRemaining(getTime()), 1000); return () => clearInterval(timer); }, []);
  const total = Math.floor(remaining / 1000);
  const parts = [['Days', Math.floor(total / 86400)], ['Hours', Math.floor(total % 86400 / 3600)], ['Minutes', Math.floor(total % 3600 / 60)], ['Seconds', total % 60]];
  return <div className="countdown-wrap">
    <p className="countdown-label">{remaining ? 'THE COUNTDOWN TO 2027' : 'WELCOME TO 2027 — THE NEW YEAR IS HERE!'}</p>
    <div className="countdown">{parts.map(([label, value], i) => <React.Fragment key={label}>
      {i > 0 && <i>:</i>}<div><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>
    </React.Fragment>)}</div>
  </div>;
}

function Memories() {
  const [photos, setPhotos] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ny27-photos') || '[]'); } catch { return []; }
  });
  const [notice, setNotice] = useState('');
  useEffect(() => { localStorage.setItem('ny27-photos', JSON.stringify(photos)); }, [photos]);
  const addPhotos = async e => {
    const files = [...e.target.files].filter(f => f.type.startsWith('image/')).slice(0, 10 - photos.length);
    const read = file => new Promise((resolve, reject) => {
      const reader = new FileReader(); reader.onerror = reject;
      reader.onload = () => {
        const image = new Image(); image.onerror = reject;
        image.onload = () => {
          const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', .78));
        };
        image.src = reader.result;
      }; reader.readAsDataURL(file);
    });
    try { const added = await Promise.all(files.map(read)); setPhotos(old => [...old, ...added].slice(0, 10)); setNotice('Your memories have been added ✨'); }
    catch { setNotice('Could not save those photos. Try smaller images.'); }
    e.target.value = ''; setTimeout(() => setNotice(''), 2600);
  };
  return <section className="section memories-section" id="moments">
    <div className="section-heading"><p className="eyebrow">MAKE IT YOUR OWN</p><h2>Save room for <em>new memories.</em></h2><p>Add photos or moments you want to carry into the new year.</p></div>
    <label className="upload-control">＋ Add photos<input type="file" accept="image/*" multiple onChange={addPhotos} /></label>
    {notice && <p className="notice">{notice}</p>}
    <div className="memory-grid">{photos.length ? photos.map((src, i) => <div className="memory-photo" key={i}><img src={src} alt={`Memory ${i + 1}`} /><button onClick={() => setPhotos(p => p.filter((_, index) => index !== i))} aria-label="Remove photo">×</button></div>) :
      [['📸', 'Favourite moments'], ['🌄', 'Places to remember'], ['🫶', 'People who matter']].map(([emoji, label]) => <div className="memory-placeholder" key={label}><span>{emoji}</span><p>{label}</p></div>)}</div>
    <p className="privacy-note">Photos stay in this browser on this device. Up to 10 photos.</p>
  </section>;
}

export default function App() {
  const [burstKey, setBurstKey] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [sender, setSender] = useState(() => localStorage.getItem('ny27-sender') || '');
  const [sound, setSound] = useState(false);
  const [toast, setToast] = useState('');
  const [serverStatus, setServerStatus] = useState('Connecting to the New Year server…');
  const audioRef = useRef(null);
  const words = ['beautiful beginnings', 'brave new adventures', 'unexpected happiness', 'dreams coming true', 'peace and possibility'];
  useEffect(() => { const timer = setInterval(() => setWordIndex(i => (i + 1) % words.length), 2600); return () => clearInterval(timer); }, []);
  useEffect(() => {
    if (import.meta.env.DEV) {
      fetch('/api/health')
        .then(r => r.json())
        .then(d => setServerStatus(d.message))
        .catch(() => setServerStatus('Frontend ready — start the Node server for API features.'));
    } else {
      setServerStatus('GitHub Pages — browser-only features are ready.');
    }
  }, []);
  const celebrate = () => setBurstKey(k => k + 1);
  const share = async () => {
    const text = 'Wishing you a beautiful 2027! May this year bring new beginnings, happiness and dreams come true. ✨';
    try {
      if (navigator.share) await navigator.share({ title: 'Happy New Year 2027', text });
      else { await navigator.clipboard.writeText(text); setToast('New Year wish copied!'); }
    } catch { setToast('Happy New Year 2027! ✨'); }
    setTimeout(() => setToast(''), 2500);
  };
  const toggleSound = async () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      try { await audioRef.current.play(); setSound(true); }
      catch { setToast('Add public-domain/royalty-free new-year-music.mp3 to the project root.'); setTimeout(() => setToast(''), 3000); }
    } else { audioRef.current.pause(); setSound(false); }
  };
  return <>
    <Fireworks burstKey={burstKey} />
    <div className="stars" aria-hidden="true" />
    <header className="topbar"><a className="brand" href="#home">✦ NEW YEAR <span>2027</span></a><nav><a href="#wishes">Wishes</a><a href="#moments">Memories</a><button className="nav-button" onClick={toggleSound}>♫ Sound {sound ? 'on' : 'off'}</button></nav></header>
    <main>
      <section className="hero section" id="home"><div className="hero-glow" /><p className="eyebrow"><span className="spark">✧</span> A NEW CHAPTER BEGINS <span className="spark">✧</span></p>
        <h1>HAPPY NEW<br /><span className="year">2027</span></h1>
        <p className="hero-copy">May this year bring you <span className="rotating-word">{words[wordIndex]}</span>,<br className="desktop" /> unforgettable memories and endless reasons to smile.</p>
        <Countdown />
        <div className="hero-actions"><a className="button primary" href="#wishes">Explore your wishes ↓</a><button className="button glass" onClick={celebrate}>Celebrate ✨</button></div>
        <div className="scroll-hint">SCROLL TO FEEL THE MAGIC <span>⌄</span></div>
      </section>
      <section className="section wishes-section" id="wishes"><div className="section-heading"><p className="eyebrow">A LITTLE MAGIC FOR YOUR YEAR</p><h2>Dear 2027, <em>be wonderful.</em></h2><p>May these little wishes follow you through every day of the year.</p></div>
        <div className="wish-grid">{wishes.map(([icon, title, body, number], i) => <article className={`wish-card ${i === 1 ? 'featured' : ''}`} key={title}><span className="wish-icon">{icon}</span><h3>{title}</h3><p>{body}</p><span className="card-number">{number}</span></article>)}</div>
      </section>
      <section className="section note-section"><div className="note-layout"><div className="note-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="big-star">✦</div><span className="mini-star s1">✧</span><span className="mini-star s2">✦</span><span className="mini-star s3">✧</span><span className="note-year">2027</span></div>
        <div className="note-content"><p className="eyebrow">A MESSAGE FROM THE HEART</p><h2>Here's to the<br /><em>good days ahead.</em></h2><p className="note-copy">Leave behind what weighs you down. Carry forward the lessons, the love and the memories. May you find strength when things are difficult, gratitude in the little things, and joy in the unexpected.</p><p className="note-sign">Wishing you a beautiful 2027 ✨</p><button className="button primary" onClick={share}>Share this wish ↗</button></div></div></section>
      <Memories />
      <section className="final-section section" id="final"><div className="final-stars">✧ ✦ ✧</div><p className="eyebrow">365 NEW OPPORTUNITIES</p><h2>Make it a year<br />to <em>remember.</em></h2><p>Happy New Year 2027!</p><button className="button glass" onClick={celebrate}>Send some fireworks ✨</button><div className="signature">With love, <input value={sender} onChange={e => { setSender(e.target.value); localStorage.setItem('ny27-sender', e.target.value); }} maxLength="35" placeholder="Your name" /></div><small className="server-status">{serverStatus}</small></section>
    </main>
    <footer><span>✦</span> A fresh start. A brighter year. <b>2027</b> <span>✦</span></footer>
    <audio ref={audioRef} loop preload="none"><source src={`${import.meta.env.BASE_URL}new-year-music.mp3`} type="audio/mpeg" /></audio>
    {toast && <div className="toast" role="status">{toast}</div>}
  </>;
}