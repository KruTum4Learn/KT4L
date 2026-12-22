import { useEffect, useId, useState } from 'react';
import { MEDIA, SUBJECTS } from '../data/media.js';
import MediaCard from './MediaCard.jsx';
import Icon from './Icon.jsx';
import { to, navigate, setQuery } from '../lib/router.js';
import {
  KINDS, STAGES, SUBJECT_ICON, gradesOf, kindsOf, stagesOf, matchesQuery, uniqueSorted,
} from '../lib/mediaView.js';

const READY = MEDIA.filter((m) => m.status === 'ready');

// ตัวกรองแต่ละแถว: key = ชื่อในลิงก์, of = ค่าของสื่อชิ้นนั้น (มีได้หลายค่า)
const FACETS = [
  { key: 'grade', label: 'ระดับชั้น', all: 'ทุกชั้น', of: gradesOf },
  { key: 'unit', label: 'หน่วย/เรื่อง', all: 'ทุกเรื่อง', of: (m) => (m.unit ? [m.unit] : []), needSubject: true },
  { key: 'kind', label: 'ประเภทสื่อ', all: 'ทุกประเภท', of: kindsOf, names: KINDS },
  { key: 'stage', label: 'ใช้ตอนไหน', all: 'ทุกช่วง', of: stagesOf, names: STAGES },
];

// ช่องค้นหา + ตัวกรอง + ผลลัพธ์ ของหน้าคลังสื่อ
// ค่าทั้งหมดอยู่ในลิงก์ เช่น /library/science?kind=lab ส่งต่อหรือกดย้อนกลับแล้วยังอยู่ครบ
export default function MediaBrowser({ subject = '', query }) {
  const urlQ = query.get('q') || '';
  const [q, setQ] = useState(urlQ);
  const [open, setOpen] = useState(false);
  const searchId = useId();
  const filtersId = useId();

  // ลิงก์เปลี่ยน (เช่น กดย้อนกลับ) → อัปเดตช่องค้นหา / พิมพ์เสร็จ → อัปเดตลิงก์
  useEffect(() => setQ(urlQ), [urlQ]);
  useEffect(() => {
    if (q === urlQ) return undefined;
    const t = setTimeout(() => setQuery({ q }), 300);
    return () => clearTimeout(t);
  }, [q, urlQ]);

  const value = (f) => query.get(f.key) || '';
  // เช็กว่าสื่อผ่านตัวกรองไหม โดยข้ามแถวที่ระบุ (ใช้นับจำนวนของแต่ละปุ่ม)
  const passes = (m, skip) =>
    FACETS.every((f) => f.key === skip || !value(f) || f.of(m).includes(value(f))) &&
    matchesQuery(m, SUBJECTS[m.subject]?.name, q);

  const inSubject = READY.filter((m) => !subject || m.subject === subject);
  const results = inSubject.filter((m) => passes(m));
  const subjects = Object.entries(SUBJECTS).filter(([k]) => READY.some((m) => m.subject === k));

  const facets = FACETS.map((f) => {
    const found = uniqueSorted(inSubject.flatMap(f.of));
    const options = f.names ? Object.keys(f.names).filter((k) => found.includes(k)) : found;
    return { ...f, options };
  // แถวที่มีตัวเลือกเดียวไม่ช่วยกรอง จึงซ่อนไว้ก่อน (ยกเว้นกำลังเลือกอยู่)
  }).filter((f) => value(f) || (f.options.length > 1 && (!f.needSubject || subject)));

  const active = FACETS.filter((f) => value(f)).length;
  const clearAll = () => {
    setQ('');
    navigate(to.library());
  };

  // เปลี่ยนวิชาแล้วเก็บตัวกรองอื่นไว้ ยกเว้นหน่วย เพราะแต่ละวิชาไม่เหมือนกัน
  const subjectHref = (key) => {
    const next = new URLSearchParams(query);
    next.delete('unit');
    if (q) next.set('q', q); else next.delete('q');
    const s = next.toString();
    return to.library(key) + (s ? '?' + s : '');
  };

  return (
    <div className="browser">
      <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="sr-only" htmlFor={searchId}>ค้นหาในคลังสื่อ</label>
        <Icon name="search" className="search-icon" />
        <input
          id={searchId}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ค้นหา เช่น แสง, clock, นาฬิกา"
          autoComplete="off"
          enterKeyHint="search"
        />
        {q && (
          <button type="button" className="search-clear" onClick={() => setQ('')} aria-label="ล้างคำค้นหา">
            <Icon name="x" />
          </button>
        )}
      </form>

      <div className="filters">
        <FilterGroup label="วิชา">
          <a className="chip" aria-current={!subject ? 'true' : undefined} href={subjectHref()}>ทั้งหมด</a>
          {subjects.map(([k, s]) => (
            <a key={k} className={`chip subj-${s.color}`} aria-current={subject === k ? 'true' : undefined} href={subjectHref(k)}>
              <Icon name={SUBJECT_ICON[k]} /> {s.name}
            </a>
          ))}
        </FilterGroup>

        {facets.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary filters-toggle"
            aria-expanded={open}
            aria-controls={filtersId}
            onClick={() => setOpen(!open)}
          >
            <Icon name="sliders" /> {open ? 'ซ่อนตัวกรอง' : 'ตัวกรองเพิ่มเติม'}{active > 0 && ` (${active})`}
          </button>
        )}

        <div id={filtersId} className={'filters-more' + (open ? ' is-open' : '')}>
          {facets.map((f) => (
            <FilterGroup key={f.key} label={f.label}>
              <Chip on={!value(f)} onClick={() => setQuery({ [f.key]: '' })}>{f.all}</Chip>
              {[...new Set([...f.options, value(f)])].filter(Boolean).map((o) => {
                const n = inSubject.filter((m) => f.of(m).includes(o) && passes(m, f.key)).length;
                const on = value(f) === o;
                return (
                  <Chip key={o} on={on} disabled={!n && !on} onClick={() => setQuery({ [f.key]: on ? '' : o })}>
                    {f.names?.[o]?.icon && <Icon name={f.names[o].icon} />} {f.names?.[o]?.name || o}
                    <span className="chip-count">{n}</span>
                  </Chip>
                );
              })}
            </FilterGroup>
          ))}
        </div>
      </div>

      <div className="results-bar">
        <p className="results-count" aria-live="polite">
          พบสื่อ <strong>{results.length}</strong> ชิ้น
        </p>
        {(q || active > 0 || subject) && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>
            <Icon name="x" /> ล้างตัวกรอง
          </button>
        )}
      </div>

      {results.length ? (
        <div className="card-grid">
          {results.map((m) => <MediaCard key={m.id} item={m} level={2} />)}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="search" /></span>
          <h2>ยังไม่พบสื่อที่ตรงกัน</h2>
          <p>ลองใช้คำค้นหาอื่น หรือล้างตัวกรองเพื่อดูสื่อทั้งหมด</p>
          <button type="button" className="btn btn-primary" onClick={clearAll}>ดูสื่อทั้งหมด</button>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ label, children }) {
  return (
    <div className="filter-group" role="group" aria-label={label}>
      <span className="filter-label">{label}</span>
      <div className="chip-row">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, disabled, children }) {
  return (
    <button type="button" className="chip" aria-pressed={on} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
