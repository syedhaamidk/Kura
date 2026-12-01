import { useState } from 'react';
import { Loader2, Check } from 'lucide-react';
import '../../kura/app.css';

/**
 * Kura lock screen — v1 PIN keypad and v2 passphrase. All unlock logic lives in
 * VaultApp; this component is presentation only.
 */
export default function LockScreen({
  phase, onBack, vaultVersion, pin, setPin, pinErr, unlockErr, unlockOk,
  lockedOut, lockRemain, pressKey, passphraseInput, setPassphraseInput, handlePassphraseSubmit,
  setShowPassphraseSetup, supabaseEnabled, user, authBusy, handleGoogleSignIn, syncErr,
  DEMO_MODE, DEMO_PIN, PIN_LEN,
}) {
  const [show, setShow] = useState(false);
  const turn = vaultVersion === 'v2' ? Math.min((passphraseInput || '').length, 24) * 15 : (pin?.length || 0) * 60;
  const status = phase === 'boot' ? 'Loading…' : phase === 'unlocking' ? 'Opening the Kura…'
    : vaultVersion === 'v2' ? 'Enter your passphrase' : vaultVersion === 'none' ? 'Create a passphrase to begin' : 'Enter your PIN';

  return (
    <div className="kx app lock-wrap" data-t="dark" style={{ background: '#3A0F0A' }}>
      <main id="main-content" tabIndex={-1}>
      <div id="lock">
        {onBack && <button className="lk" type="button" onClick={onBack} style={{ position: 'absolute', top: 16, left: 16 }}>← Back to site</button>}
        <div id="seal" lang="ja" aria-hidden="true" style={{ transform: unlockOk ? 'rotate(120deg) scale(1.2)' : `rotate(${turn}deg)` }}>
          {phase === 'unlocking' ? <Loader2 size={44} className="spin" /> : unlockOk ? <Check size={48} strokeWidth={2.5} /> : <span style={{ display: 'inline-block', transform: `rotate(${-turn}deg)`, transition: 'transform .6s var(--spring)' }}>蔵</span>}
        </div>
        <h1>Kura</h1>
        <div aria-live="polite">{status}</div>

        {phase !== 'boot' && vaultVersion === 'v2' && (<>
          <input className="pp" type={show ? 'text' : 'password'} value={passphraseInput} placeholder="Passphrase" aria-label="Passphrase"
            autoComplete="current-password" onChange={(e) => setPassphraseInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handlePassphraseSubmit(); }} />
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="pill" type="button" style={{ minHeight: 44 }} onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'}</button>
            <button className="pill solid" type="button" style={{ minHeight: 44 }} onClick={handlePassphraseSubmit}>Unlock</button>
          </div>
        </>)}

        {phase !== 'boot' && vaultVersion === 'v1' && (<>
          <div className={`dots${pinErr ? ' shk' : ''}`} role="status" aria-label={`${pin.length} of ${PIN_LEN} digits entered`}>
            {Array.from({ length: PIN_LEN }).map((_, i) => <i key={i} className={pin.length > i ? 'on' : ''} />)}
          </div>
          <div className="keys">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} type="button" aria-label={`Enter ${n}`} onClick={() => pressKey(String(n))}>{n}</button>)}
            <span />
            <button type="button" aria-label="Enter 0" onClick={() => pressKey('0')}>0</button>
            <button type="button" className="del" aria-label="Delete last digit" onClick={() => setPin((p) => p.slice(0, -1))}>Delete</button>
          </div>
          <small>A PIN gives limited security. Upgrade to a passphrase for stronger protection.</small>
          {DEMO_MODE && <small>Demo PIN: <b>{DEMO_PIN}</b></small>}
        </>)}

        {phase !== 'boot' && vaultVersion === 'none' && (
          <button className="pill solid" type="button" style={{ minHeight: 48 }} onClick={() => setShowPassphraseSetup(true)}>Create passphrase</button>
        )}

        {lockedOut && <small role="alert" className="bad">Too many attempts. Try again in {lockRemain}s.</small>}
        {!lockedOut && pinErr && <small role="alert" className="bad">Incorrect PIN. Try again.</small>}
        {!lockedOut && unlockErr && <small role="alert" className="bad">{unlockErr}</small>}

        {supabaseEnabled && (user
          ? <small>Cloud account connected: {user.email || user.user_metadata?.full_name || 'signed in'}</small>
          : <button className="lk" type="button" onClick={handleGoogleSignIn} disabled={authBusy}>{authBusy ? 'Signing in…' : 'Sign in with Google to restore cloud vault'}</button>)}
        {syncErr && <small role="alert" className="bad">{syncErr}</small>}
        <small>AES-256-GCM encryption on this device</small>
      </div>
      </main>
    </div>
  );
}
