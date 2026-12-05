import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { VAULT_CAT } from '../../data.js';
import { daysLeft } from '../../utils.jsx';
import DocFace, { kindOf } from './DocFace.jsx';
import '../../kura/app.css';

const SKIN = { // drawer colours from the Kura palette: [background, text]
  identity: ['#E8641E', '#240804'], medical: ['#1560B0', '#ffffff'], financial: ['#F2A65A', '#240804'],
  property: ['#5c1a10', '#F6EBD3'], legal: ['#d9c49a', '#240804'],
};
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const Icon = ({ d }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const mask = (n) => (n.length > 4 ? `•••• ${n.slice(-4)}` : '••••');

function status(exp) {
  const d = daysLeft(exp);
  if (d === null) return ['No expiry', false];
  if (d < 0) return ['Expired', true];
  if (d <= 90) return [`Expires in ${d} days`, false];
  return ['Valid', false];
}

function Roll({ word, onClick }) {
  return (
    <button type="button" className="roll" aria-label={word} onClick={onClick}>
      {[...word].map((c, i) => (
        <span key={i} className="ch" style={{ '--i': i }} aria-hidden="true"><span>{c}</span><span>{c}</span></span>
      ))}
    </button>
  );
}

/**
 * Kura vault shell: drawers (FLIP-animated), dock, gooey alerts bubble and the
 * "More" sheet. Presentation only — every action is a prop wired by VaultApp.
 */
export default function KuraShell({
  docs, q, setQ, stats, notifs, cpId, onOpenDoc, onCopy, onAdd, onEmergency, onChangeSecret, onExport, onImport,
  onAuditLog, onLock, onBack, onInstall, showInstall, vaultVersion, user, supabaseEnabled, authBusy, syncing, syncErr,
  onGoogleSignIn, onSignOut, onUpgrade, setDark,
}) {
  const [openId, setOpenId] = useState(null);
  const [revealed, setRevealed] = useState(() => new Set());
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const gridRef = useRef(null); const before = useRef(null);
  const homeRef = useRef(null); const dockRef = useRef(null);
  const sheetRef = useRef(false); const restore = useRef(false); const closeRef = useRef(null); const opener = useRef(null); const gooRef = useRef(null); const gooText = useRef(null); const [gooH, setGooH] = useState(230); const alertBtn = useRef(null);

  const cats = useMemo(() => Object.keys(VAULT_CAT).filter((k) => k !== 'all'), []);
  const s = q.trim().toLowerCase();
  const match = (d) => !s || d.name.toLowerCase().includes(s) || d.by.toLowerCase().includes(s) || d.num.toLowerCase().includes(s);
  const hits = (k) => docs.filter((d) => d.cat === k && match(d));
  const totalHits = cats.reduce((n, k) => n + hits(k).length, 0);

  // FLIP: remember positions, let React re-layout, then animate from old to new.
  function snapshot() { before.current = new Map([...gridRef.current.children].map((e) => [e, e.getBoundingClientRect()])); }
  useLayoutEffect(() => {
    const b = before.current; if (!b) return; before.current = null;
    if (reduced()) return;
    [...gridRef.current.children].forEach((e) => {
      const f = b.get(e); if (!f) return; const l = e.getBoundingClientRect();
      e.animate([{ transform: `translate(${f.left - l.left}px,${f.top - l.top}px)`, width: `${f.width}px`, height: `${f.height}px` }, { transform: 'none', width: `${l.width}px`, height: `${l.height}px` }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }, [openId, q]);
  const toggle = (k) => { snapshot(); setOpenId((c) => (c === k ? null : k)); if (openId !== k) setTimeout(() => scrollTo({ top: (gridRef.current?.offsetTop || 0) - 90, behavior: reduced() ? 'auto' : 'smooth' }), 30); };
  const onSearch = (v) => { snapshot(); setQ(v); };

  // alerts bubble: close on outside press / Escape
  useEffect(() => {
    const down = (e) => { if (!gooRef.current?.contains(e.target) && !alertBtn.current?.contains(e.target)) setAlertsOpen(false); };
    const key = (e) => {
      if (e.key !== 'Escape') return;
      setAlertsOpen(false);
      if (sheetRef.current) setSheet(false);
    };
    addEventListener('pointerdown', down); addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', down); removeEventListener('keydown', key); };
  }, []);
  useLayoutEffect(() => {
    if (gooText.current) setGooH(Math.min(gooText.current.offsetHeight + 26, Math.round(innerHeight * 0.7)));
  }, [alertsOpen, notifs.length]);
  // while the sheet is open the page behind it is inert
  useEffect(() => {
    sheetRef.current = sheet;
    [homeRef.current, dockRef.current].forEach((el) => { if (el) el.inert = sheet; });
    if (sheet) setTimeout(() => closeRef.current?.focus(), 60);
    else if (restore.current) { restore.current = false; opener.current?.focus?.(); } // inert is cleared above, so focus can return
  }, [sheet]);
  const openSheet = () => { opener.current = document.activeElement; restore.current = true; setAlertsOpen(false); setSheet(true); };
  const closeSheet = () => setSheet(false);
  const run = (fn) => () => { restore.current = false; setSheet(false); fn?.(); }; // a modal takes focus next, so don't pull it back
  const toggleShow = (id) => setRevealed((r) => { const n = new Set(r); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const expired = stats.expired;
  return (
    <div className="kx kshell">
      <main className="wrap" id="main-content" tabIndex={-1} ref={homeRef}>
        <header>
          <span className="brand">Kura <span lang="ja">蔵</span></span>
          <input id="search" type="search" placeholder="Search documents" aria-label="Search documents" value={q} onChange={(e) => onSearch(e.target.value)} />
          <button type="button" className="pill" onClick={() => setDark((d) => !d)}>Theme</button>
        </header>

        {vaultVersion === 'v1' && onUpgrade && (
          <div className="nudge" role="note">
            <span>This vault is protected by a 6-digit PIN, which gives limited protection if someone copies your data. A passphrase is much stronger.</span>
            <button type="button" className="pill solid" onClick={onUpgrade}>Upgrade to passphrase</button>
          </div>
        )}

        <div className="title">
          <div className="hand">your papers, in drawers</div>
          <h1>{stats.total} document{stats.total === 1 ? '' : 's'}</h1>
          <p className="sub">{expired ? `${expired} expired. ` : ''}Encryption on (AES-256).</p>
        </div>

        <div id="grid" ref={gridRef}>
          {stats.total === 0 && !s && (
            <div className="empty" style={{ order: -2 }}>
              <div>Nothing filed yet. Use Add to file your first document.</div>
              <button type="button" className="pill solid" onClick={onAdd}>Add document</button>
            </div>
          )}
          {s && totalHits === 0 && <div className="empty" role="status">No documents match your search.</div>}
          {cats.map((k) => {
            const all = docs.filter((d) => d.cat === k); const list = hits(k);
            const [bg, fg] = SKIN[k] || ['#d9c49a', '#240804'];
            const open = openId === k || (!!s && list.length > 0);
            const bad = all.filter((d) => daysLeft(d.expires) !== null && daysLeft(d.expires) < 0).length;
            const label = VAULT_CAT[k].label;
            if (s && list.length === 0) return null;
            return (
              <section key={k} className={`cat${open ? ' open' : ''}`} style={{ background: bg, color: fg }}>
                <div className="peek">
                  {all.length ? all.slice(0, 3).map((d, i) => (
                    <div className="pk" key={d.id} style={{ '--n': i }}><DocFace kind={kindOf(k)} title={d.name} sub={d.by} num={mask(d.num)} /></div>
                  )) : <div className="pk" style={{ '--n': 0 }}><DocFace ghost={`Add ${label.toLowerCase()}`} /></div>}
                </div>
                <div className="face">
                  <div><h2>{label}</h2><div>{all.length} {all.length === 1 ? 'document' : 'documents'}</div></div>
                  <div>{bad ? `${bad} expired` : all.length ? 'Up to date' : 'Nothing filed yet'}</div>
                </div>
                <button type="button" className="hit" aria-expanded={open} aria-label={`${label}, ${all.length} documents`} onClick={() => toggle(k)} />
                <div className="docs">
                  {list.map((d) => {
                    const [tag, x] = status(d.expires); const on = revealed.has(d.id);
                    return (
                      <article className="doc" key={d.id}>
                        <span className={`tag${x ? ' x' : ''}`}>{tag}</span>
                        <div><h3>{d.name}</h3><small>{d.by}</small></div>
                        <div className="num">
                          <span aria-live="polite">{on ? d.num : mask(d.num)}</span>
                          <span>
                            <button type="button" className="lk" aria-label={`${on ? 'Hide' : 'Show'} ${d.name} number`} onClick={() => toggleShow(d.id)}>{on ? 'Hide' : 'Show'}</button>
                            <button type="button" className="lk" aria-label={`Copy ${d.name} number`} onClick={(e) => onCopy(e, d.id, d.num)}>{cpId === d.id ? 'Copied' : 'Copy'}</button>
                            <button type="button" className="lk" aria-label={`Open ${d.name}`} onClick={() => onOpenDoc(d)}>Open</button>
                          </span>
                        </div>
                      </article>
                    );
                  })}
                  {all.length === 0 && (
                    <div className="none">
                      <div>No {label.toLowerCase()} documents yet.</div>
                      <button type="button" className="pill solid" onClick={onAdd}>Add a {label.toLowerCase()} document</button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* gooey alerts bubble */}
      <div id="goo" ref={gooRef} style={{ height: gooH }} className={alertsOpen ? 'open' : ''} role="region" aria-label="Alerts">
        <div className="shape" aria-hidden="true"><i className="card" /><i className="dot" /></div>
        <div className="text" ref={gooText}>
          <h2>{notifs.length ? `${notifs.length} alert${notifs.length > 1 ? 's' : ''}` : 'No alerts'}</h2>
          <ul>{notifs.length ? notifs.slice(0, 5).map((n) => <li key={`${n.id}-${n.type}`}>{n.msg}</li>) : <li>Everything is up to date.</li>}</ul>
        </div>
      </div>

      <nav id="dock" ref={dockRef} aria-label="Vault">
        <button type="button" onClick={() => { snapshot(); setOpenId(null); scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); }}><Icon d="M3 11l9-8 9 8M6 9v11h12V9" />Drawers</button>
        <button type="button" id="alertBtn" ref={alertBtn} aria-expanded={alertsOpen} onClick={() => setAlertsOpen((o) => !o)}><Icon d="M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4" />Alerts{notifs.length ? ` ${notifs.length}` : ''}</button>
        <button type="button" id="addBtn" onClick={onAdd}><Icon d="M12 5v14M5 12h14" />Add</button>
        <button type="button" onClick={onEmergency}><Icon d="M13 2L4 14h7l-1 8 9-12h-7z" />SOS</button>
        <button type="button" data-return-focus onClick={openSheet}><Icon d="M4 7h16M4 12h16M4 17h16" />More</button>
      </nav>

      <div className={`sheet${sheet ? ' open' : ''}`} id="more" role="dialog" aria-label="More" aria-hidden={!sheet}>
        <button type="button" className="pill close" ref={closeRef} onClick={closeSheet}>Close</button>
        <div className="mid" id="menu">
          <Roll word={vaultVersion === 'v2' ? 'Change passphrase' : 'Change PIN'} onClick={run(onChangeSecret)} />
          {vaultVersion === 'v1' && onUpgrade && <Roll word="Upgrade to passphrase" onClick={run(onUpgrade)} />}
          <Roll word="Audit log" onClick={run(onAuditLog)} />
          <Roll word="Export" onClick={run(onExport)} />
          <Roll word="Import" onClick={run(onImport)} />
          {showInstall && <Roll word="Install app" onClick={run(onInstall)} />}
          {supabaseEnabled && (user ? <Roll word="Sign out" onClick={run(onSignOut)} /> : <Roll word="Sign in with Google" onClick={run(onGoogleSignIn)} />)}
          {onBack && <Roll word="Back to site" onClick={run(onBack)} />}
          <Roll word="Lock vault" onClick={run(onLock)} />
          {supabaseEnabled && user && <small>{authBusy ? 'Signing in…' : syncing ? 'Syncing…' : `Synced as ${user.email || 'your account'}`}</small>}
          {syncErr && <small role="alert">{syncErr}</small>}
        </div>
      </div>
    </div>
  );
}
