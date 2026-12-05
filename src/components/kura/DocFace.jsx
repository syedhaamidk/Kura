import '../../kura/docface.css';

/**
 * Small illustrated document faces in Kura style. Purely decorative (aria-hidden):
 * the text they echo is already available as real text elsewhere on screen.
 *   id     identity card   · med  emergency/medical card · fin  statement/invoice
 *   deed   property deed   · legal agreement with seal   · edu  report card
 */
const KIND = { identity: 'id', medical: 'med', financial: 'fin', property: 'deed', legal: 'legal', education: 'edu' };
export const kindOf = (cat) => KIND[cat] || 'doc';

const Lines = ({ n = 3 }) => <div className="df-lines">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;
const Seal = () => <span className="df-seal" lang="ja">蔵</span>;

export default function DocFace({ kind = 'doc', title = '', sub = '', num = '', ghost = '' }) {
  let face;
  if (ghost) {
    face = <div className="df df-ghost"><span>+</span><b>{ghost}</b></div>;
  } else if (kind === 'id') {
    face = (
      <div className="df df-id">
        <i className="df-holo" />
        <div className="df-photo" />
        <div className="df-main"><b>{title}</b><span>{sub}</span><code>{num}</code></div>
        <div className="df-bar" />
      </div>
    );
  } else if (kind === 'med') {
    face = (
      <div className="df df-med">
        <span className="df-cross" />
        <div className="df-main"><b>{title}</b><span>{sub}</span></div>
        <svg viewBox="0 0 100 20" preserveAspectRatio="none"><polyline points="0,12 24,12 30,2 37,19 43,12 100,12" /></svg>
      </div>
    );
  } else if (kind === 'fin') {
    face = (
      <div className="df df-fin">
        <div className="df-head"><b>{title}</b><i className="amt" /></div>
        {[0, 1, 2].map((r) => <div className="row" key={r}><i /><i /></div>)}
        <div className="tot"><span>{sub}</span><i /></div>
      </div>
    );
  } else if (kind === 'deed' || kind === 'legal') {
    face = (
      <div className={`df df-paper df-${kind}`}>
        <div className="df-frame" />
        <b className="df-title">{title}</b>
        <span className="df-sub">{sub}</span>
        <Lines n={3} />
        <Seal />
        <svg className="df-sign" viewBox="0 0 60 20"><path d="M2 15c6-13 9-13 7 0s6 4 10-4 6 6 12 0 8-4 12 2 5-1 8-4" /></svg>
      </div>
    );
  } else if (kind === 'edu') {
    face = (
      <div className="df df-edu">
        <div className="df-band"><b>{title}</b></div>
        <div className="df-grid">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
      </div>
    );
  } else {
    face = (
      <div className="df df-paper df-doc">
        <div className="df-frame" />
        <b className="df-title">{title}</b>
        <span className="df-sub">{sub}</span>
        <Lines n={4} />
      </div>
    );
  }
  return <div className="dfw" aria-hidden="true">{face}</div>;
}
