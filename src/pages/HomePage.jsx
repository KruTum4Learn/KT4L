import { useState } from 'react';
import { MEDIA, SUBJECTS } from '../data/media.js';
import MediaCard from '../components/MediaCard.jsx';
import Icon from '../components/Icon.jsx';
import { SUBJECT_ICON, gradesOf, newestFirst, uniqueSorted } from '../lib/mediaView.js';
import { to, navigate } from '../lib/router.js';

const NEW_COUNT = 6; // จำนวนการ์ดในแถว "สื่อมาใหม่"

export default function HomePage() {
  const [q, setQ] = useState('');
  const ready = MEDIA.filter((m) => m.status === 'ready');
  const subjects = Object.entries(SUBJECTS)
    .map(([key, s]) => ({ key, ...s, count: ready.filter((m) => m.subject === key).length }))
    .filter((s) => s.count);
  const grades = uniqueSorted(ready.flatMap(gradesOf));

  const search = (e) => {
    e.preventDefault();
    navigate(to.library('', { q: q.trim() }));
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow">สื่อการสอนประถมศึกษา · เรียนรู้แบบ 5E</span>
          <h1 id="hero-title">ห้องเรียน<span>ครูตั้ม</span></h1>
          <p className="lead">
            รวมสื่อการสอน เกม และแบบฝึกหัดที่ครูทำเอง
            เปิดเรียนได้ทั้งบนโปรเจกเตอร์ในห้อง และบนมือถือที่บ้าน
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href={to.library()}>เลือกสื่อเลย <Icon name="arrow-right" /></a>
            <span>ฟรี ไม่ต้องสมัคร</span>
          </div>
        </div>
        <div className="hero-logo">
          <img src="/logo.webp" alt="โลโก้ KruTumForLearn (KT4L)" width="512" height="512" />
        </div>
      </section>

      <section className="section" aria-labelledby="browse-title">
        <div className="section-head"><h2 id="browse-title">วันนี้อยากเรียนอะไรดี</h2></div>
        <div className="browser">
          <form className="search has-submit" role="search" onSubmit={search}>
            <label className="sr-only" htmlFor="home-search">ค้นหาสื่อการสอน</label>
            <Icon name="search" className="search-icon" />
            <input
              id="home-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ค้นหา เช่น แสง, clock"
              autoComplete="off"
              enterKeyHint="search"
            />
            <button type="submit" className="btn btn-primary search-submit">ค้นหา</button>
          </form>

          <div className="subject-grid">
            {subjects.map((s) => (
              <a key={s.key} className={`subject-tile subj-${s.color}`} href={to.library(s.key)}>
                <span className="cover-badge"><Icon name={SUBJECT_ICON[s.key] || 'star'} /></span>
                <span><strong>{s.name}</strong>{s.count} ชิ้น</span>
                <Icon name="arrow-right" />
              </a>
            ))}
          </div>

          <div className="filter-group" role="group" aria-label="เลือกตามระดับชั้น">
            <span className="filter-label">ระดับชั้น</span>
            <div className="chip-row">
              {grades.map((g) => <a key={g} className="chip" href={to.library('', { grade: g })}>{g}</a>)}
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="new-title">
        <div className="section-head">
          <h2 id="new-title">สื่อมาใหม่</h2>
          <a className="link-arrow" href={to.library()}>ดูคลังสื่อทั้งหมด <Icon name="arrow-right" /></a>
        </div>
        <div className="card-grid">
          {newestFirst(ready).slice(0, NEW_COUNT).map((m) => <MediaCard key={m.id} item={m} />)}
        </div>
      </section>
    </>
  );
}
