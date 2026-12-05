import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { usePwaInstall } from '../utils/usePwaInstall.js';
import { useLowEndDevice } from '../utils/useLowEndDevice.js';
import DocFace from '../components/kura/DocFace.jsx';
import InstallHelpSheet from '../components/InstallHelpSheet.jsx';
import '../kura/landing.css';
import '../kura/app.css'; // drawers on this page reuse the app's styles

const DRAWERS = [
  { k: 'Identity', kind: 'id', bg: '#E8641E', fg: '#240804', docs: [['Identity card', 'Sample registry', 'Valid until 2031', '5678'], ['Passport', 'Sample passport office', 'Expires in 3 months', '4521']] },
  { k: 'Medical', kind: 'med', bg: '#1560B0', fg: '#ffffff', docs: [['Blood test report', 'Sample diagnostics', 'No expiry', '0042']] },
  { k: 'Education', kind: 'edu', bg: '#F2A65A', fg: '#240804', docs: [['Degree certificate', 'Sample university', 'No expiry', '9917']] },
  { k: 'Property', kind: 'deed', bg: '#5c1a10', fg: '#F6EBD3', docs: [['Property deed', 'Sample land registry', 'No expiry', '3310']] },
];

/** The vault screen, as drawers. Same markup and FLIP motion as the real app; all data is sample. */
function SampleDrawers() {
  const [open, setOpen] = useState(null);
  const grid = useRef(null); const before = useRef(null);
  useLayoutEffect(() => {
    const b = before.current; if (!b) return; before.current = null;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [...grid.current.children].forEach((e) => {
      const f = b.get(e); if (!f) return; const l = e.getBoundingClientRect();
      e.animate([{ transform: `translate(${f.left - l.left}px,${f.top - l.top}px)`, width: `${f.width}px`, height: `${f.height}px` }, { transform: 'none', width: `${l.width}px`, height: `${l.height}px` }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }, [open]);
  const toggle = (k) => { before.current = new Map([...grid.current.children].map((e) => [e, e.getBoundingClientRect()])); setOpen((c) => (c === k ? null : k)); };
  return (
    <div className="kx sampled">
      <div id="grid" ref={grid}>
        {DRAWERS.map(({ k, kind, bg, fg, docs }) => (
          <div key={k} role="group" aria-label={`${k} drawer`} className={`cat${open === k ? ' open' : ''}`} style={{ background: bg, color: fg }}>
            <div className="peek">{docs.map((d, i) => <div className="pk" key={d[0]} style={{ '--n': i }}><DocFace kind={kind} title={d[0]} sub={d[1]} num={`•••• ${d[3]}`} /></div>)}</div>
            <div className="face"><div><h2>{k}</h2><div>{docs.length} {docs.length === 1 ? 'document' : 'documents'}</div></div><div>Sample drawer</div></div>
            <button type="button" className="hit" aria-expanded={open === k} aria-label={`${k}, ${docs.length} sample documents`} onClick={() => toggle(k)} />
            <div className="docs">
              {docs.map(([n, by, tag, last]) => (
                <article className="doc" key={n}>
                  <span className="tag">{tag}</span>
                  <div><h3>{n}</h3><small>{by}</small></div>
                  <div className="num"><span>•••• {last}</span><span style={{ fontWeight: 400, fontSize: 12 }}>Sample</span></div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage({ onEnterVault, onPrivacy }) {
  const root = useRef(null);
  const grain = useRef(null);
  const lowEnd = useLowEndDevice();
  const [no3d, setNo3d] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { canInstall, installed, platform, promptInstall } = usePwaInstall();
  const onInstall = () => (canInstall ? promptInstall() : setHelpOpen(true));

  // film grain (static noise texture)
  useEffect(() => {
    const g = grain.current; if (!g) return;
    const c = g.getContext('2d'); g.width = g.height = 256;
    const d = c.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
  }, []);

  // 3D scene: loaded on demand, fully disposed on unmount
  useEffect(() => {
    if (lowEnd) { setNo3d(true); return undefined; }
    let stop = null; let cancelled = false;
    // Start the scene when the browser is idle, so the headline, buttons and layout are
    // interactive first (the scene's texture and shader setup is a long task).
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 250));
    const unidle = window.cancelIdleCallback || clearTimeout;
    const handle = idle(() => {
      import('../kura/scene.js').then(({ default: start }) => {
        if (cancelled) return;
        stop = start(root.current);
        if (!stop) setNo3d(true);
      }).catch(() => setNo3d(true));
    }, { timeout: 2000 });
    return () => { cancelled = true; unidle(handle); if (stop) stop(); };
  }, [lowEnd]);

  return (
    <div className={`kl${no3d ? ' no3d' : ''}`} ref={root} data-s="0">
      <div id="bg" /><div id="sun" />
      <canvas id="grain" ref={grain} aria-hidden="true" />
      <header>
        <span className="mark">Kura <small lang="ja">蔵</small></span>
        <button className="btn" type="button" onClick={onEnterVault}>Open your vault</button>
      </header>
      <main id="main-content" tabIndex={-1}>
        <canvas id="stage" aria-label="3D sample passport, identity card, certificate and Kura wax seal" role="img" />
        <section data-scene="0">
          <h1 className="enter"><span className="script">your papers,</span><span className="big">Kura</span></h1>
          {no3d && <div className="seal-still" lang="ja" aria-hidden="true">蔵</div>}
          <div className="foot">
            <p>Kura means storehouse. Keep IDs, medical records and certificates in one private vault, protected with AES-256 encryption.</p>
            <div className="row">
              <button className="btn solid" type="button" onClick={onEnterVault}>Open your vault</button>
              <a className="btn" href="#lock">Try the lock</a>
              {!installed && <button className="btn" type="button" onClick={onInstall}><Download size={16} style={{ marginRight: 8 }} />Install app</button>}
            </div>
          </div>
        </section>

        <section data-scene="1" id="lock">
          <h2 className="enter"><span className="script">lock it and</span><span className="big">Hidden</span></h2>
          <div className="foot">
            <p><span id="lockState" aria-live="polite">The card is unlocked. This is a visual demonstration with made-up data.</span></p>
            <div className="row"><button className="btn solid" id="lockBtn" type="button">Lock the card</button></div>
          </div>
        </section>

        <section data-scene="2">
          <h2 className="enter"><span className="script">each in its own</span><span className="big">Shape</span></h2>
          <div className="foot">
            <p>Passports, cards and certificates look like themselves, so you find the right one at a glance.</p>
            <div className="row">
              {['Passport', 'Card', 'Certificate'].map((n, i) => (
                <button key={n} className="btn" type="button" data-doc={i} aria-pressed={i === 0}>{n}</button>
              ))}
            </div>
          </div>
        </section>

        <section data-scene="3">
          <h2><span className="script">all in one</span><span className="big">Place</span></h2>
          <div className="screen"><SampleDrawers /></div>
          <div className="foot"><p>Open a drawer. This is how your vault looks, with made-up documents.</p><div className="row" /></div>
        </section>

        <section data-scene="4">
          <h2 className="enter"><span className="script">close the</span><span className="big">Kura</span></h2>
          <div className="foot">
            <p>Add your first document and keep it where you can reach it.</p>
            <div className="row"><button className="btn solid" type="button" onClick={onEnterVault}>Open your vault</button></div>
          </div>
        </section>
      </main>
      <footer>
        All documents shown are samples.
        {onPrivacy && <> · <button type="button" className="btn-link" onClick={onPrivacy}>Privacy policy</button></>}
      </footer>
      <InstallHelpSheet open={helpOpen} platform={platform} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
