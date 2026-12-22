// ตัวช่วยด้านการแสดงผลและการจัดหมวดหมู่ ไม่แก้ข้อมูลใน src/data/media.js
//
// ประเภทสื่อและช่วงที่ใช้สอน เพิ่ม/แก้ชื่อได้ที่นี่ที่เดียว
// รหัสภาษาอังกฤษ (ซ้ายมือ) ใช้ใน media.js และในลิงก์ เช่น /library?kind=game

export const KINDS = {
  animation: { name: 'แอนิเมชัน', icon: 'film' },
  game: { name: 'เกม', icon: 'gamepad' },
  lab: { name: 'ห้องทดลอง', icon: 'flask' },
  exercise: { name: 'แบบฝึกหัด', icon: 'pencil' },
  worksheet: { name: 'ใบงาน', icon: 'sheet' },
  lesson: { name: 'สื่อเรียน', icon: 'book' },
};

export const STAGES = {
  intro: { name: 'นำเข้าสู่บทเรียน' },
  teach: { name: 'สอนเนื้อหา' },
  practice: { name: 'ฝึก' },
  assess: { name: 'ประเมิน' },
};

export const SUBJECT_ICON = {
  science: 'flask',
  english: 'languages',
  computer: 'monitor',
  other: 'star',
};

const list = (v) => (Array.isArray(v) ? v : [v]).filter(Boolean);
// รับได้ทั้งรหัส ('game') และชื่อไทยแบบเดิม ('เกม')
const kindKey = (v) => (KINDS[v] ? v : Object.keys(KINDS).find((k) => KINDS[k].name === v));

// สื่อหนึ่งชิ้นมีได้หลายประเภท ถ้าไม่ใส่ kinds จะใช้ kind แบบเดิม หรือเดาจากแท็ก
export function kindsOf(item) {
  const own = list(item.kinds || item.kind).map(kindKey).filter(Boolean);
  if (own.length) return own;
  const fromTags = list(item.tags).map(kindKey).filter(Boolean);
  return fromTags.length ? fromTags : ['lesson'];
}

// grade ใส่ชั้นเดียว 'ป.4' หรือหลายชั้น ['ป.4', 'ป.5'] ก็ได้
export const gradesOf = (item) => list(item.grade);
export const gradeText = (item) => gradesOf(item).join(', ');
export const stagesOf = (item) => list(item.stages).filter((s) => STAGES[s]);

// แท็กที่ซ้ำกับประเภทสื่อ ไม่ต้องแสดงซ้ำบนการ์ด
export const visibleTags = (item) => list(item.tags).filter((t) => !kindKey(t));

export function matchesQuery(item, subjectName, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [
    item.title, item.description, item.unit, subjectName,
    ...gradesOf(item),
    ...kindsOf(item).map((k) => KINDS[k].name),
    ...stagesOf(item).map((s) => STAGES[s].name),
    ...list(item.tags),
    ...list(item.keywords),
  ].filter(Boolean).join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
}

// เรียงค่าไม่ซ้ำ เช่น ระดับชั้น ป.1 → ป.6
export const uniqueSorted = (values) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));

// ใหม่สุดก่อน (addedAt: 'ปปปป-ดด-วว')
export const newestFirst = (items) =>
  [...items].sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''));
