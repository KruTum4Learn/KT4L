// ระบบเปลี่ยนหน้าแบบลิงก์ปกติ (ไม่มี #)
//   /                     หน้าแรก
//   /library              คลังสื่อทั้งหมด
//   /library/<วิชา>       คลังสื่อตามวิชา
//   /library?grade=ป.4&kind=game  คลังสื่อพร้อมตัวกรอง (ส่งลิงก์ต่อได้)
//   /learn/<id>           เปิดสื่อ
// ลิงก์แบบเก่า (#/media/<id>, #/library/...) ยังใช้ได้ ระบบจะพาไปลิงก์ใหม่ให้เอง
//
// หมายเหตุ: ใช้ /learn/ ไม่ใช้ /media/ เพราะ /media/ คือโฟลเดอร์ไฟล์สื่อใน public/
import { useEffect, useState } from 'react';

export const to = {
  home: () => '/',
  library: (subject, filters = {}) => {
    const s = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    return '/library' + (subject ? '/' + subject : '') + (s ? '?' + s : '');
  },
  learn: (id) => '/learn/' + id,
};

// แปลง path ไฟล์ใน media.js (เช่น 'media/x/index.html') ให้เป็น path เต็มจากรากเว็บ
export const asset = (p) => (!p || /^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p.replace(/^\.\//, ''));

// แปลงลิงก์ #/ แบบเก่าเป็น path ใหม่
function fromLegacyHash(hash) {
  const h = hash.replace(/^#\/?/, '');
  if (!h) return null;
  const [section, param] = h.split('/');
  if (section === 'media' && param) return to.learn(param);
  if (section === 'library') return to.library(param);
  return to.home();
}

// decodeURIComponent พังได้ถ้าลิงก์พิมพ์ผิด (เช่น %E0) ให้ถือว่าเป็นข้อความธรรมดา
const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

// หน้าคลังสื่อล่าสุด (พร้อมตัวกรอง) ให้ปุ่ม "กลับ" ในหน้าเล่นสื่อพาไปที่เดิม
let lastLibrary = '';
export const backToLibrary = (subject) => lastLibrary || to.library(subject);

function parse() {
  const { pathname, search } = window.location;
  const route = { ...parsePath(pathname), query: new URLSearchParams(search) };
  if (route.section === 'library') lastLibrary = pathname + search;
  if (route.section === 'home') lastLibrary = '';
  return route;
}

function parsePath(pathname) {
  const [section = '', param] = pathname.replace(/^\/+|\/+$/g, '').split('/').map(decode);
  if (section === 'learn') return { section: 'media', param };
  if (section === 'library') return { section: 'library', param };
  if (section === '') return { section: 'home' };
  return { section: 'notfound', param: section };
}

export function navigate(path, { replace = false } = {}) {
  if (path === window.location.pathname + window.location.search) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
  window.dispatchEvent(new Event('kt4l:navigate'));
}

// เปลี่ยนตัวกรองในลิงก์โดยอยู่หน้าเดิม ไม่เลื่อนจอ (ค่าว่าง = เอาตัวกรองนั้นออก)
export function setQuery(changes) {
  const query = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(changes)) v ? query.set(k, v) : query.delete(k);
  const s = query.toString();
  window.history.replaceState(null, '', window.location.pathname + (s ? '?' + s : ''));
  window.dispatchEvent(new Event('kt4l:query'));
}

export function useRoute() {
  const [route, setRoute] = useState(() => {
    const legacy = fromLegacyHash(window.location.hash);
    if (legacy) window.history.replaceState(null, '', legacy);
    return parse();
  });

  useEffect(() => {
    const update = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
      // ย้ายโฟกัสไปเนื้อหาใหม่ ให้โปรแกรมอ่านหน้าจออ่านต่อได้
      requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
    };
    const onQuery = () => setRoute(parse());
    // คลิกลิงก์ภายในเว็บ: เปลี่ยนหน้าโดยไม่โหลดใหม่
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!/^\/(learn|library)?(\/|$)/.test(url.pathname)) return; // ไฟล์สื่อ/ไฟล์อื่น ให้เบราว์เซอร์จัดการ
      e.preventDefault();
      navigate(url.pathname + url.search);
    };
    const onHash = () => {
      const legacy = fromLegacyHash(window.location.hash);
      if (legacy) navigate(legacy, { replace: true });
    };
    window.addEventListener('popstate', update);
    window.addEventListener('kt4l:navigate', update);
    window.addEventListener('kt4l:query', onQuery);
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('kt4l:navigate', update);
      window.removeEventListener('kt4l:query', onQuery);
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return route;
}
