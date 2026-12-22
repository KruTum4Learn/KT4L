import { SUBJECTS } from '../data/media.js';
import Icon from './Icon.jsx';
import { to, asset } from '../lib/router.js';
import { SUBJECT_ICON, KINDS, kindsOf, gradesOf, visibleTags } from '../lib/mediaView.js';

function Cover({ item, subj }) {
  if (item.thumbnail) {
    return (
      <img className="card-cover-img" src={asset(item.thumbnail)} alt="" loading="lazy" decoding="async" width="640" height="360" />
    );
  }
  // ไม่มีภาพปก: วาดปกจากสีวิชา + ไอคอน
  return (
    <span className="card-cover-art" aria-hidden="true">
      <span className="cover-badge"><Icon name={SUBJECT_ICON[item.subject] || 'star'} /></span>
      <span className="cover-title">{subj.name}</span>
    </span>
  );
}

export default function MediaCard({ item, level = 3 }) {
  const Title = 'h' + level; // ระดับหัวข้อตามหน้าที่ใช้ ให้โปรแกรมอ่านหน้าจอไล่ลำดับถูก
  const subj = SUBJECTS[item.subject] || SUBJECTS.other;
  const ready = item.status === 'ready';
  const tags = visibleTags(item);
  const href = to.learn(item.id);

  return (
    <article className={`media-card subj-${subj.color}` + (ready ? '' : ' is-soon')}>
      {ready ? (
        <a className="card-cover" href={href} tabIndex={-1} aria-hidden="true"><Cover item={item} subj={subj} /></a>
      ) : (
        <span className="card-cover"><Cover item={item} subj={subj} /></span>
      )}

      <div className="card-body">
        <div className="card-meta">
          {gradesOf(item).map((g) => <span key={g} className="badge badge-grade">{g}</span>)}
          <span className="badge badge-subject">{subj.name}</span>
          {kindsOf(item).map((k) => (
            <span key={k} className="badge badge-kind">
              <Icon name={KINDS[k].icon} /> {KINDS[k].name}
            </span>
          ))}
        </div>

        <Title className="card-title">
          {ready ? <a href={href}>{item.title}</a> : item.title}
        </Title>
        <p className="card-desc">{item.description}</p>

        {tags.length > 0 && (
          <ul className="card-tags" aria-label="แท็ก">
            {tags.map((t) => <li key={t}>#{t}</li>)}
          </ul>
        )}

        <div className="card-actions">
          {ready ? (
            <>
              <a className="btn btn-primary" href={href}>
                <Icon name="play" /> เปิดสื่อ
              </a>
              {item.download && (
                <a className="btn btn-secondary" href={asset(item.download)} download>
                  <Icon name="download" /> ดาวน์โหลด
                </a>
              )}
            </>
          ) : (
            <span className="soon-note">กำลังจัดทำ เร็วๆ นี้</span>
          )}
        </div>
      </div>
    </article>
  );
}
