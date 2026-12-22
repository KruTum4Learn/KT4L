import { SUBJECTS } from '../data/media.js';
import MediaBrowser from '../components/MediaBrowser.jsx';

export default function LibraryPage({ subject, query }) {
  const name = subject ? SUBJECTS[subject]?.name : 'สื่อทั้งหมด';
  return (
    <section className="section first" aria-labelledby="library-title">
      <div className="page-head">
        <span className="kicker">คลังสื่อ</span>
        <h1 id="library-title">{name || 'ไม่พบวิชานี้'}</h1>
        <p>ค้นหาด้วยชื่อเรื่องหรือคำในบทเรียน แล้วกดเปิดเรียนได้ทันที</p>
      </div>
      <MediaBrowser subject={subject} query={query} />
    </section>
  );
}
