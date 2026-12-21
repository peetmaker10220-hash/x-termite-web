'use strict';
/* ===================== ตั้งค่า Firebase =====================
 * ใส่ค่า firebaseConfig ของโปรเจกต์ Firebase ใหม่ที่นี่ (Project settings > Your apps > Web app)
 * ถ้ายังเป็น null เว็บจะทำงานแบบ "โหมดทดลอง" เก็บข้อมูลไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น
 */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBrBj0snz-qqZckA7x2df9KBDYJM256IeI",
  authDomain: "x-termite.firebaseapp.com",
  projectId: "x-termite",
  storageBucket: "x-termite.firebasestorage.app",
  messagingSenderId: "172436208036",
  appId: "1:172436208036:web:04508b2f7525086d25e931"
};

/* ===================== เครื่องมือทั่วไป ===================== */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const TH_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const TH_MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

/** วันที่เก็บเป็น dd/MM/yyyy (ค.ศ.) แบบเดียวกับโปรแกรมบนเครื่อง */
function parseDate(s) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s || '').trim());
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? d : null;
}
const fmtDate = d => d ? pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() : '';
const todayD = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const today = () => fmtDate(todayD());
const sortable = s => { const d = parseDate(s); return d ? d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) : ''; };
function addMonths(d, n) {
  const y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), last));
}
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a, b) => a && b && a.getTime() === b.getTime();
const longDate = s => { const d = typeof s === 'string' ? parseDate(s) : s; return d ? d.getDate() + ' ' + TH_MONTHS[d.getMonth()] + ' พ.ศ. ' + (d.getFullYear() + 543) : ''; };
const toISO = s => { const d = parseDate(s); return d ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) : ''; };
const fromISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
function amount(s) { const v = String(s ?? '').replace(/,/g, '').trim(); if (!v) return null; const n = Number(v); return isFinite(n) ? n : null; }
const money = n => Number(n || 0).toLocaleString('en-US', {maximumFractionDigits: 2});
const money2 = n => Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});

function normalizeTime(t) {
  let v = String(t || '').replace('น.', '').trim().replace('.', ':');
  if (!v) return '';
  const m = /^(\d{1,2})(?::?(\d{2}))?$/.exec(v);
  if (!m || +m[1] > 23 || +(m[2] || 0) > 59) throw new Error('เวลาไม่ถูกต้อง (ตัวอย่าง 09:30)');
  return pad(+m[1]) + ':' + pad(+(m[2] || 0));
}
function timeChoices() { const o = ['']; for (let m = 7 * 60; m <= 19 * 60; m += 30) o.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60)); return o; }

/** จำนวนเงินเป็นตัวอักษรไทย */
function bahtText(n) {
  n = Math.round(Number(n) * 100) / 100;
  if (!isFinite(n)) return '';
  const D = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'], P = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];
  const read = num => {
    let s = String(num), out = '';
    if (s.length > 6) { out += read(Math.floor(num / 1e6)) + 'ล้าน'; s = String(num % 1e6).padStart(6, '0'); }
    const L = s.length;
    for (let i = 0; i < L; i++) {
      const d = +s[i], p = L - i - 1;
      if (!d) continue;
      if (p === 1 && d === 1) out += 'สิบ';
      else if (p === 1 && d === 2) out += 'ยี่สิบ';
      else if (p === 0 && d === 1 && L > 1 && (+s.slice(0, -1) > 0)) out += 'เอ็ด';
      else out += D[d] + P[p];
    }
    return out;
  };
  const b = Math.floor(n), st = Math.round((n - b) * 100);
  let t = (b ? read(b) + 'บาท' : (st ? '' : 'ศูนย์บาท'));
  return t + (st ? read(st) + 'สตางค์' : 'ถ้วน');
}

/* ---------- CSV (UTF-8 มี BOM, CRLF แบบเดียวกับโปรแกรมบนเครื่อง) ---------- */
function parseCSV(text) {
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const csvEsc = s => { s = String(s ?? ''); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCSV = (headers, rows) => '\uFEFF' + [headers, ...rows].map(r => r.map(csvEsc).join(',')).join('\r\n') + '\r\n';
function download(name, text, type = 'text/csv;charset=utf-8') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ===================== ข้อมูล (หัวตารางตรงกับไฟล์ CSV ของโปรแกรมบนเครื่อง) ===================== */
const C_FIELDS = ['code', 'createdDate', 'name', 'address', 'phone', 'note'];
const C_HEADERS = ['รหัส', 'วันที่เพิ่ม', 'ชื่อ', 'ที่อยู่', 'เบอร์โทร', 'หมายเหตุลูกค้า'];
const J_FIELDS = ['no', 'customerCode', 'status', 'createdDate', 'serviceDate', 'jobType', 'area', 'chemical', 'technician', 'price',
  'paidAmount', 'paymentMethod', 'paymentDate', 'nextCheckDate', 'followUpDate', 'remark', 'serviceTime', 'checkEvery', 'checkTimes'];
const J_HEADERS = ['เลขงาน', 'รหัสลูกค้า', 'สถานะ', 'วันที่เพิ่ม', 'วันที่ลงหน้างาน', 'ประเภทงาน', 'พื้นที่ (ตร.ม.)', 'น้ำยาที่ใช้', 'ช่าง',
  'ค่าบริการ', 'ยอดที่ชำระ', 'วิธีชำระ', 'วันที่ชำระ', 'นัดตรวจซ้ำ', 'ติดตามแล้ว', 'หมายเหตุหน้างาน', 'เวลานัดหมาย', 'รอบตรวจซ้ำ (เดือน)', 'เวลานัดตรวจแต่ละครั้ง'];
const QUOTE = 'เสนอราคา', CONFIRMED = 'ยืนยันงาน';
const DEFAULT_TYPES = ['ฉีดพ่นป้องกันรอบบ้าน', 'เจาะอัดน้ำยาใต้พื้น', 'วางระบบท่ออัดน้ำยาใต้ดิน', 'วางเหยื่อกำจัดปลวก', 'กำจัดปลวกในเฟอร์นิเจอร์', 'ตรวจเช็คประจำปี'];
const DEFAULT_CHEMICALS = ['ฟิโพรนิล (Fipronil)', 'อิมิดาโคลพริด (Imidacloprid)', 'ไบเฟนทริน (Bifenthrin)', 'คลอแรนทรานิลิโพรล', 'เหยื่อเฮกซะฟลูมูรอน'];
const PAY_METHODS = ['เงินสด', 'โอนเงิน', 'พร้อมเพย์', 'บัตรเครดิต', 'เช็ค'];
const DEFAULT_TERMS = [
  'ผู้ให้บริการตกลงให้บริการ{รายละเอียดงาน} ณ สถานที่ของผู้รับบริการตามที่อยู่ข้างต้น โดยเริ่มลงหน้างานในวันที่ {วันที่ลงหน้างาน}',
  'ผู้รับบริการตกลงชำระค่าบริการเป็นเงินทั้งสิ้น {ค่าบริการ} บาท {ค่าบริการตัวอักษร} ภายในวันที่ลงหน้างาน หรือตามที่ทั้งสองฝ่ายตกลงกัน{การชำระแล้ว}',
  'ผู้ให้บริการรับประกันผลงานเป็นระยะเวลา {ประกันเดือน} เดือน นับจากวันที่ลงหน้างาน และจะเข้าตรวจเช็คซ้ำทุก {ตรวจซ้ำเดือน} เดือน หากพบปลวกในพื้นที่ที่ให้บริการภายในระยะเวลารับประกัน ผู้ให้บริการจะเข้าแก้ไขโดยไม่คิดค่าใช้จ่ายเพิ่ม',
  'ผู้รับบริการยินยอมให้ผู้ให้บริการเข้าตรวจสอบพื้นที่ตามวันและเวลาที่นัดหมาย และจะแจ้งให้ผู้ให้บริการทราบโดยเร็วเมื่อพบปลวก',
  'การรับประกันเป็นอันสิ้นสุด หากมีการต่อเติม รื้อถอน หรือปรับปรุงพื้นที่ที่ได้รับบริการ โดยไม่แจ้งให้ผู้ให้บริการทราบล่วงหน้า'];
const DEFAULT_SHOP = {name: 'X ฉีดปลวก', address: '', phone: '', taxId: '', warrantyMonths: 12, inspectionMonths: 6, reminderDays: 14, quoteValidDays: 30, terms: DEFAULT_TERMS.join('\n\n')};

const blankJob = () => Object.fromEntries(J_FIELDS.map(k => [k, '']));
const blankCustomer = () => Object.fromEntries(C_FIELDS.map(k => [k, '']));

/* ---------- ตรรกะงาน (เหมือนโปรแกรมบนเครื่อง) ---------- */
const J = {
  isQuote: j => j.status === QUOTE,
  price: j => amount(j.price) || 0,
  paid: j => amount(j.paidAmount) || 0,
  balance: j => J.isQuote(j) ? 0 : Math.max(0, J.price(j) - J.paid(j)),
  pay: j => J.isQuote(j) ? 'QUOTE' : J.paid(j) <= 0 ? 'UNPAID' : J.paid(j) < J.price(j) ? 'PARTIAL' : 'PAID',
  type: j => j.jobType || 'บริการกำจัดและป้องกันปลวก',
  every(j) { if (!j.checkEvery) return -1; const n = parseInt(String(j.checkEvery).replace(/\D/g, ''), 10); return isNaN(n) ? -1 : Math.max(0, n); },
  everyText(j) { const n = J.every(j); return n < 0 ? 'ครั้งเดียว' : n === 0 ? 'ไม่นัดตรวจซ้ำ' : 'ทุก ' + n + ' เดือน'; },
  checkDates(j, warranty = shop.warrantyMonths) {
    const out = [], first = parseDate(j.nextCheckDate);
    if (!first || J.isQuote(j)) return out;
    out.push(first);
    const n = J.every(j);
    if (n <= 0) return out;
    const service = parseDate(j.serviceDate);
    const until = addMonths(service || first, Math.max(+warranty || 0, n));
    const fromService = service && sameDay(first, addMonths(service, n));
    for (let k = 1; k < 600; k++) {
      const d = fromService ? addMonths(service, (k + 1) * n) : addMonths(first, k * n);
      if (d > until) break;
      out.push(d);
    }
    return out;
  },
  currentCheck(j) {
    const follow = parseDate(j.followUpDate), rd = +shop.reminderDays || 14;
    for (const d of J.checkDates(j)) if (!follow || follow < addDays(d, -rd)) return d;
    return null;
  },
  timeMap(j) {
    const m = new Map();
    for (const part of String(j.checkTimes || '').split('|')) {
      const kv = part.trim().split(/\s+/);
      if (kv.length === 2 && parseDate(kv[0]) && kv[1]) m.set(kv[0], kv[1]);
    }
    return m;
  },
  timesText(m) { return [...m.entries()].filter(e => e[1]).sort((a, b) => sortable(a[0]).localeCompare(sortable(b[0]))).map(e => e[0] + ' ' + e[1]).join('|'); },
  checkTimeOf(j, d) { return J.timeMap(j).get(fmtDate(d)) ?? j.serviceTime ?? ''; },
  warrantyEnd(j) { const d = parseDate(j.serviceDate); return d ? addMonths(d, +shop.warrantyMonths || 0) : null; },
  defaultNextCheck(service, every) { const d = parseDate(service); if (!d || every === 0) return ''; return fmtDate(addMonths(d, every > 0 ? every : (+shop.inspectionMonths || 6))); },
};

/** งานที่ต้องติดตาม: นัดตรวจซ้ำใกล้ถึง/เลยกำหนด หรือประกันใกล้หมด */
function reminders() {
  const t = todayD(), rd = +shop.reminderDays || 14, limit = addDays(t, rd), latest = {};
  for (const j of jobs) if (!J.isQuote(j)) { const s = sortable(j.serviceDate); if (!latest[j.customerCode] || s > latest[j.customerCode]) latest[j.customerCode] = s; }
  const out = [];
  for (const j of jobs) {
    if (J.isQuote(j)) continue;
    const follow = parseDate(j.followUpDate), check = J.currentCheck(j);
    if (check && check <= limit) { out.push({job: j, kind: 'นัดตรวจซ้ำ', due: check}); continue; }
    const end = J.warrantyEnd(j);
    if (end && sortable(j.serviceDate) === latest[j.customerCode] && end <= addDays(t, 30) && end >= addDays(t, -30) && (!follow || follow < addDays(end, -30)))
      out.push({job: j, kind: end < t ? 'ประกันหมดแล้ว' : 'ประกันใกล้หมด', due: end});
  }
  return out.sort((a, b) => a.due - b.due);
}

/* ===================== ที่เก็บข้อมูล ===================== */
let customers = [], jobs = [], shop = {...DEFAULT_SHOP}, user = null, access = [], profiles = {}, brand = {};
const DEFAULT_APP_LOGO = '__APP_LOGO__', DEFAULT_DOC_LOGO = '__DOC_LOGO__';
const appLogo = () => brand.appLogo || DEFAULT_APP_LOGO, docLogo = () => brand.docLogo || DEFAULT_DOC_LOGO;
const LOCAL_KEY = 'termiteWeb_v1';
const Store = {
  mode: FIREBASE_CONFIG ? 'firebase' : 'local', db: null,
  async init(onChange) {
    if (this.mode === 'local') {
      try { const d = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); if (d) { customers = d.customers || []; jobs = d.jobs || []; shop = {...DEFAULT_SHOP, ...(d.shop || {})}; profiles = d.profiles || {}; brand = d.brand || {}; } } catch (e) {}
      onChange(); return;
    }
    this.db = firebase.firestore();
    const loaded = {c: 0, j: 0, s: 0}, ch = () => { if (loaded.c && loaded.j && loaded.s) onChange(); };
    const fail = e => showError('อ่านข้อมูลจาก Firebase ไม่ได้: ' + e.message + '\n\nตรวจว่าอีเมลนี้อยู่ในรายชื่อที่อนุญาตใน Firestore rules แล้ว');
    this.db.collection('customers').onSnapshot(s => { customers = s.docs.map(d => ({...blankCustomer(), ...d.data()})); loaded.c = 1; ch(); }, fail);
    this.db.collection('jobs').onSnapshot(s => { jobs = s.docs.map(d => ({...blankJob(), ...d.data()})); loaded.j = 1; ch(); }, fail);
    this.db.collection('profiles').onSnapshot(s => { profiles = {}; s.docs.forEach(d => profiles[d.id] = d.data()); if (loaded.c && loaded.j && loaded.s) onChange(); }, () => {});
    this.db.collection('meta').doc('brand').onSnapshot(s => { brand = s.exists ? s.data() : {}; if (loaded.c && loaded.j && loaded.s) onChange(); }, () => {});
    this.db.collection('meta').doc('access').onSnapshot(s => { access = s.exists ? (s.data().emails || []) : []; }, () => {});
    this.db.collection('meta').doc('shop').onSnapshot(s => { shop = {...DEFAULT_SHOP, ...(s.exists ? s.data() : {})}; loaded.s = 1; ch(); }, fail);
  },
  saveLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify({customers, jobs, shop, profiles, brand})); } catch (e) { showError('เก็บข้อมูลในเบราว์เซอร์ไม่ได้ (พื้นที่เต็ม): ' + e.message); } },
  async putProfile(email, p) {
    email = email.toLowerCase();
    if (this.mode === 'local') { if (p) profiles[email] = p; else delete profiles[email]; this.saveLocal(); return; }
    if (p) await this.db.collection('profiles').doc(email).set(this.stamp(p)); else await this.db.collection('profiles').doc(email).delete();
  },
  async putBrand(b) {
    if (this.mode === 'local') { brand = b; this.saveLocal(); return; }
    await this.db.collection('meta').doc('brand').set(this.stamp(b));
  },
  stamp: o => ({...o, updatedAt: new Date().toISOString(), updatedBy: user ? user.email : 'local'}),
  async putCustomer(c) {
    if (this.mode === 'local') { const i = customers.findIndex(x => x.code === c.code); i >= 0 ? customers[i] = c : customers.push(c); this.saveLocal(); return; }
    await this.db.collection('customers').doc(c.code).set(this.stamp(c));
  },
  async putJob(j) {
    if (this.mode === 'local') { const i = jobs.findIndex(x => x.no === j.no); i >= 0 ? jobs[i] = j : jobs.push(j); this.saveLocal(); return; }
    await this.db.collection('jobs').doc(j.no).set(this.stamp(j));
  },
  async delCustomer(code) {
    if (this.mode === 'local') { customers = customers.filter(c => c.code !== code); this.saveLocal(); return; }
    await this.db.collection('customers').doc(code).delete();
  },
  async delJob(no) {
    if (this.mode === 'local') { jobs = jobs.filter(j => j.no !== no); this.saveLocal(); return; }
    await this.db.collection('jobs').doc(no).delete();
  },
  async putShop(s) {
    if (this.mode === 'local') { shop = s; this.saveLocal(); return; }
    await this.db.collection('meta').doc('shop').set(this.stamp(s));
  },
  async bulk(cs, js, replace) {
    if (this.mode === 'local') {
      if (replace) { customers = cs; jobs = js; }
      else { for (const c of cs) { const i = customers.findIndex(x => x.code === c.code); i >= 0 ? customers[i] = c : customers.push(c); } for (const j of js) { const i = jobs.findIndex(x => x.no === j.no); i >= 0 ? jobs[i] = j : jobs.push(j); } }
      this.saveLocal(); return;
    }
    const ops = [];
    if (replace) {
      const keepC = new Set(cs.map(c => c.code)), keepJ = new Set(js.map(j => j.no));
      for (const c of customers) if (!keepC.has(c.code)) ops.push(b => b.delete(this.db.collection('customers').doc(c.code)));
      for (const j of jobs) if (!keepJ.has(j.no)) ops.push(b => b.delete(this.db.collection('jobs').doc(j.no)));
    }
    for (const c of cs) ops.push(b => b.set(this.db.collection('customers').doc(c.code), this.stamp(c)));
    for (const j of js) ops.push(b => b.set(this.db.collection('jobs').doc(j.no), this.stamp(j)));
    for (let i = 0; i < ops.length; i += 400) { const b = this.db.batch(); ops.slice(i, i + 400).forEach(f => f(b)); await b.commit(); }
  },
};

/* ===================== บริการ (ตรวจข้อมูลก่อนบันทึก) ===================== */
const nextNo = (list, key, prefix) => prefix + String(list.reduce((m, x) => Math.max(m, parseInt(String(x[key]).slice(1), 10) || 0), 0) + 1).padStart(4, '0');
function checkDate(v, label) { if (v && !parseDate(v)) throw new Error(label + ' ไม่ถูกต้อง (รูปแบบ วว/ดด/ปปปป)'); }
function num(v, label) { const s = String(v || '').replace(/,/g, '').trim(); if (!s) return ''; const n = Number(s); if (!isFinite(n) || n < 0) throw new Error(label + ' ต้องเป็นตัวเลข'); return String(n); }
function validateJob(j) {
  j = {...blankJob(), ...j};
  for (const k of J_FIELDS) j[k] = k === 'remark' ? String(j[k] || '').trim() : String(j[k] ?? '').trim();
  if (!j.customerCode) throw new Error('กรุณาเลือกลูกค้า');
  if (!customers.some(c => c.code === j.customerCode)) throw new Error('ไม่พบลูกค้ารหัส ' + j.customerCode);
  if (j.status !== QUOTE) j.status = CONFIRMED;
  checkDate(j.serviceDate, 'วันที่ลงหน้างาน'); checkDate(j.paymentDate, 'วันที่ชำระ'); checkDate(j.nextCheckDate, 'วันนัดตรวจซ้ำ'); checkDate(j.followUpDate, 'วันที่ติดตามแล้ว');
  j.serviceTime = normalizeTime(j.serviceTime);
  if (J.every(j) === 0) j.nextCheckDate = '';
  if (J.every(j) > 120) throw new Error('รอบตรวจซ้ำต้องไม่เกิน 120 เดือน');
  const dates = J.checkDates(j).map(fmtDate), m = new Map();
  for (const [d, t] of J.timeMap(j)) if (dates.includes(d)) { try { m.set(d, normalizeTime(t)); } catch (e) { throw new Error('เวลานัดตรวจวันที่ ' + d + ' ไม่ถูกต้อง (ตัวอย่าง 09:30)'); } }
  j.checkTimes = J.timesText(m);
  j.price = num(j.price, 'ค่าบริการ'); j.paidAmount = num(j.paidAmount, 'ยอดที่ชำระ'); j.area = num(j.area, 'พื้นที่');
  if (j.paymentDate && !j.paidAmount && j.price) j.paidAmount = j.price;
  if (J.paid(j) > 0 && !j.paymentDate) throw new Error('กรุณาใส่วันที่ชำระ');
  if (j.price && J.paid(j) > J.price(j)) throw new Error('ยอดที่ชำระมากกว่าค่าบริการ');
  return j;
}
async function saveJob(data, no) {
  const j = validateJob(data);
  if (no) { const old = jobs.find(x => x.no === no); j.no = no; j.createdDate = old ? old.createdDate : today(); }
  else { j.no = nextNo(jobs, 'no', 'J'); j.createdDate = today(); if (!j.nextCheckDate && !J.isQuote(j) && J.every(j) !== 0) j.nextCheckDate = J.defaultNextCheck(j.serviceDate, J.every(j)); }
  await Store.putJob(j); return j;
}
async function saveCustomer(data, code) {
  const c = {...blankCustomer(), ...data};
  for (const k of C_FIELDS) c[k] = String(c[k] ?? '').trim();
  if (!c.name) throw new Error('กรุณาใส่ชื่อลูกค้า');
  if (code) { const old = customers.find(x => x.code === code); c.code = code; c.createdDate = old ? old.createdDate : today(); }
  else { c.code = nextNo(customers, 'code', 'C'); c.createdDate = today(); }
  await Store.putCustomer(c); return c;
}

/* ===================== UI ส่วนกลาง ===================== */
const custOf = j => customers.find(c => c.code === j.customerCode) || {...blankCustomer(), code: j.customerCode, name: '(ไม่พบลูกค้า)'};
let toastT = 0;
function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2600); }
function showError(t) { alert(t); }
const AVA_COLORS = [['#E3F2FD', '#1565C0'], ['#FCE4EC', '#AD1457'], ['#E8F5E9', '#2E7D32'], ['#FFF3E0', '#B26A00'], ['#F3E5F5', '#6A1B9A'], ['#E0F2F1', '#00695C'], ['#EFEBE9', '#5D4037']];
function ava(name) { const s = String(name || '?').trim(); let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const [bg, fg] = AVA_COLORS[h % AVA_COLORS.length]; const first = [...s.replace(/^(นาย|นาง|นางสาว|คุณ)\s*/, '')].find(c => /[ก-ฮA-Za-z0-9]/.test(c)) || '?'; return `<span class="ava" style="background:${bg};color:${fg}">${esc(first)}</span>`; }
function closeMenu() { $$('.menu').forEach(m => m.remove()); }
function menu(x, y, items) {
  closeMenu();
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : it.head ? `<div class="mh">${esc(it.head)}</div>` : `<button data-i="${i}">${esc(it[0])}</button>`).join('');
  document.body.appendChild(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px'; m.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px';
  m.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; closeMenu(); items[+b.dataset.i][1](); });
  setTimeout(() => addEventListener('click', closeMenu, {once: true}), 0);
}
function dialog(html, cls = '') {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="dlg ${cls}">${html}</div>`;
  document.body.appendChild(ov);
  const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape' && document.body.lastElementChild === ov) close(); };
  document.addEventListener('keydown', key);
  ov.addEventListener('mousedown', e => { if (e.target === ov) ov._down = true; });
  ov.addEventListener('click', e => { if (e.target === ov && ov._down) close(); ov._down = false; });
  return {el: ov, close};
}
const confirmBox = t => confirm(t);
const optionList = (vals, sel) => vals.map(v => `<option${v === sel ? ' selected' : ''}>${esc(v)}</option>`).join('');
function suggestions(field, defs) { const s = new Set(defs); for (const j of jobs) if (j[field]) s.add(j[field]); return [...s]; }
const dataList = (id, vals) => `<datalist id="${id}">${vals.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;

/* ===================== หน้าหลัก ===================== */
let tab = 'jobs';
const view = {jobs: {q: '', field: 'all', status: 'all', page: 0}, cust: {q: '', page: 0}, cal: {y: new Date().getFullYear(), m: new Date().getMonth(), shown: new Set(['DONE', 'PLANNED', 'QUOTE', 'CHECK'])}, rep: {y: new Date().getFullYear()}};
let remCache = null;
function render() {
  remCache = reminders();
  $('#shopName').textContent = shop.name || 'X ฉีดปลวก';
  document.title = (shop.name || 'X ฉีดปลวก') + ' - บันทึกข้อมูลลูกค้า';
  const d = new Date(); $('#hdate').textContent = 'วัน' + TH_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + TH_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  renderHeader();
  renderCards();
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  ({jobs: renderJobs, cust: renderCustomers, cal: renderCalendar, rep: renderReport})[tab]();
  $('#modeNote').innerHTML = Store.mode === 'local'
    ? '<div class="banner">โหมดทดลอง: ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้เท่านั้น (ยังไม่ได้ตั้งค่า Firebase) • นำเข้าไฟล์ CSV จากโปรแกรมบนเครื่องได้ที่ปุ่ม "ข้อมูลร้าน"</div>' : '';
}
function renderCards() {
  const conf = jobs.filter(j => !J.isQuote(j)), ym = '/' + pad(new Date().getMonth() + 1) + '/' + new Date().getFullYear();
  const month = conf.filter(j => j.serviceDate.endsWith(ym)), due = conf.filter(j => J.balance(j) > 0), paid = conf.filter(j => J.pay(j) === 'PAID');
  const rem = remCache, nCheck = rem.filter(r => r.kind === 'นัดตรวจซ้ำ').length;
  const card = (k, ic, bg, fg, lb, v, unit, d, dc) => `<div class="card" data-go="${k}"><div class="ic" style="background:${bg};color:${fg}">${ic}</div><div><div class="lb">${lb}</div><div class="v">${v}<small>${unit}</small></div><div class="d" style="color:${dc}">${d}</div></div></div>`;
  $('#cards').innerHTML =
    card('cust', '👤', '#E0F2F1', '#00695C', 'ลูกค้าทั้งหมด', customers.length, 'ราย', `รวม ${jobs.length - jobs.filter(J.isQuote).length} งาน • เสนอราคา ${jobs.filter(J.isQuote).length}`, 'var(--blue)') +
    card('month', '📅', '#E3EEFB', '#1565C0', 'งานเดือนนี้', month.length, 'งาน', 'มูลค่า ' + money(month.reduce((s, j) => s + J.price(j), 0)) + ' บาท', 'var(--blue)') +
    card('due', '⏰', '#FDECEC', '#C62828', 'ค้างชำระ', due.length, 'งาน', 'ยอดค้าง ' + money(due.reduce((s, j) => s + J.balance(j), 0)) + ' บาท', 'var(--red)') +
    card('paid', '✅', '#E8F5E9', '#2E7D32', 'ชำระครบแล้ว', paid.length, 'งาน', 'รับแล้ว ' + money(conf.reduce((s, j) => s + J.paid(j), 0)) + ' บาท', 'var(--g)') +
    card('follow', '🔔', '#FFF3E0', '#B26A00', 'ต้องติดตาม', rem.length, 'งาน', `ตรวจซ้ำ ${nCheck} • ประกัน ${rem.length - nCheck}`, 'var(--org)');
}

/* ---------- รูปโปรไฟล์ และโลโก้ร้าน ---------- */
function photoOf(email) {
  email = String(email || '').toLowerCase();
  const p = profiles[email];
  if (p && p.photo) return p.photo;
  if (user && user.email && user.email.toLowerCase() === email && user.photoURL) return user.photoURL;
  return '';
}
function nameOf(email) { const p = profiles[String(email || '').toLowerCase()]; return (p && p.name) || (user && user.email === email && user.displayName) || String(email || '').split('@')[0]; }
function avatarHTML(email, size = 34) {
  const ph = photoOf(email), n = nameOf(email) || '?';
  return ph ? `<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle">`
    : `<span style="width:${size}px;height:${size}px;border-radius:50%;background:#E8F5E9;color:#2E7D32;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:${Math.round(size * .45)}px;vertical-align:middle">${esc([...n][0].toUpperCase())}</span>`;
}
function renderHeader() {
  $('#hlogo').innerHTML = `<img src="${esc(appLogo())}" alt="${esc(shop.name)}">`;
  const me = user ? user.email : 'local';
  $('#avatar').innerHTML = user ? avatarHTML(me, 40) : '👤';
  $('#avatar').title = user ? nameOf(me) + ' • ' + me : 'โหมดทดลอง';
}
/** ย่อรูปก่อนเก็บ (เก็บใน Firestore เป็นข้อความ ไม่ต้องใช้ Storage) */
function pickImage({max = 256, square = false, png = false} = {}) {
  return new Promise((res, rej) => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => {
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; }
        const k = Math.min(1, max / Math.max(sw, sh)), cv = document.createElement('canvas');
        cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
        const g = cv.getContext('2d'); if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); }
        g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        const out = cv.toDataURL(png ? 'image/png' : 'image/jpeg', .85);
        if (out.length > 700000) rej(new Error('รูปใหญ่เกินไป ลองใช้รูปที่เล็กลง')); else res(out);
      };
      img.onerror = () => rej(new Error('เปิดไฟล์รูปไม่ได้'));
      img.src = url;
    };
    inp.click();
  });
}
async function changePhoto(email) {
  try {
    const ph = await pickImage({max: 200, square: true});
    await Store.putProfile(email, {...(profiles[email.toLowerCase()] || {}), photo: ph});
    toast('เปลี่ยนรูปโปรไฟล์แล้ว'); afterWrite(); return ph;
  } catch (e) { showError(e.message); }
}
function profileMenu(x, y) {
  if (!user) { toast('โหมดทดลอง: ยังไม่ได้ล็อกอิน'); return; }
  const me = user.email;
  menu(x, y, [{head: nameOf(me) + ' • ' + me}, ['📷 เปลี่ยนรูปโปรไฟล์', () => changePhoto(me)],
    ...(profiles[me.toLowerCase()] && profiles[me.toLowerCase()].photo ? [['↺ ใช้รูปจากบัญชี Google', async () => { const p = {...profiles[me.toLowerCase()]}; delete p.photo; await Store.putProfile(me, p); afterWrite(); }]] : []),
    ['✏️ เปลี่ยนชื่อที่แสดง', async () => { const n = prompt('ชื่อที่แสดง', nameOf(me)); if (n == null) return; await Store.putProfile(me, {...(profiles[me.toLowerCase()] || {}), name: n.trim()}); afterWrite(); }],
    '-', ['🚪 ออกจากระบบ', () => firebase.auth().signOut().then(() => location.reload())]]);
}

/* ---------- แท็บงาน ---------- */
const STATUS_FILTERS = [['all', 'ทุกสถานะ'], ['due', 'ค้างชำระ'], ['paid', 'ชำระครบแล้ว'], ['quote', 'ใบเสนอราคา'], ['follow', 'ต้องติดตาม'], ['month', 'งานเดือนนี้']];
const SEARCH_FIELDS = [['all', 'ทั้งหมด'], ['name', 'ชื่อลูกค้า'], ['address', 'ที่อยู่'], ['phone', 'เบอร์โทร'], ['no', 'เลขงาน/รหัส'], ['date', 'วันที่']];
function jobMatches(j, q, field) {
  if (!q) return true;
  const c = custOf(j), has = v => String(v || '').toLowerCase().includes(q);
  const sets = {name: [c.name], address: [c.address], phone: [c.phone, String(c.phone).replace(/\D/g, '')], no: [j.no, c.code],
    date: [j.createdDate, j.serviceDate, j.paymentDate, j.nextCheckDate, c.createdDate]};
  if (field !== 'all') return sets[field].some(has);
  return [...Object.values(sets).flat(), j.jobType, j.chemical, j.technician, j.remark, j.paymentMethod, c.note].some(has);
}
function filteredJobs() {
  const v = view.jobs, q = v.q.trim().toLowerCase(), ym = '/' + pad(new Date().getMonth() + 1) + '/' + new Date().getFullYear();
  const remJobs = new Set(remCache.map(r => r.job.no));
  let list = jobs.filter(j => jobMatches(j, q, v.field));
  const f = {due: j => J.balance(j) > 0, paid: j => J.pay(j) === 'PAID', quote: J.isQuote, follow: j => remJobs.has(j.no), month: j => !J.isQuote(j) && j.serviceDate.endsWith(ym)}[v.status];
  if (f) list = list.filter(f);
  return list.sort((a, b) => sortable(b.serviceDate).localeCompare(sortable(a.serviceDate)) || b.no.localeCompare(a.no));
}
function payPill(j) {
  const p = J.pay(j);
  if (p === 'QUOTE') return '<span class="pill p">ใบเสนอราคา</span>';
  if (p === 'PAID') return '<span class="pill g">ชำระครบ</span>';
  if (p === 'PARTIAL') return `<span class="pill o">ค้าง ${money(J.balance(j))}</span>`;
  return '<span class="pill r">ค้างชำระ</span>';
}
function followPill(j) {
  if (J.isQuote(j)) return '<span class="mut">-</span>';
  const r = remCache.find(x => x.job.no === j.no);
  if (r) return `<span class="pill ${r.due < todayD() ? 'r' : 'o'}">${r.kind.replace('นัด', '')} ${fmtDate(r.due)}</span>`;
  const next = J.currentCheck(j);
  if (!next && j.followUpDate) return `<span class="pill g">ติดตามแล้ว ${esc(j.followUpDate)}</span>`;
  return `<span class="mut">${next ? fmtDate(next) : '-'}</span>`;
}
const PAGE = 100;
function pager(total, page, key) {
  const pages = Math.max(1, Math.ceil(total / PAGE)); if (page >= pages) page = pages - 1;
  let b = `<div class="pager"><span class="mut">แสดง ${total ? page * PAGE + 1 : 0}–${Math.min(total, (page + 1) * PAGE)} จาก ${total} รายการ</span><span class="sp"></span>`;
  if (pages > 1) { b += `<button class="btn sm" data-pg="${key}" data-p="${page - 1}" ${page ? '' : 'disabled'}>‹ ก่อนหน้า</button>`; for (let i = 0; i < pages; i++) b += `<button class="btn sm${i === page ? ' on' : ''}" data-pg="${key}" data-p="${i}">${i + 1}</button>`; b += `<button class="btn sm" data-pg="${key}" data-p="${page + 1}" ${page < pages - 1 ? '' : 'disabled'}>ถัดไป ›</button>`; }
  return b + '</div>';
}
function renderJobs() {
  const v = view.jobs, list = filteredJobs(), pages = Math.max(1, Math.ceil(list.length / PAGE)); v.page = Math.min(v.page, pages - 1);
  const rows = list.slice(v.page * PAGE, (v.page + 1) * PAGE).map((j, i) => { const c = custOf(j); return `<tr class="row" data-job="${esc(j.no)}">
    <td class="c mut">${v.page * PAGE + i + 1}</td><td class="b grn">${esc(j.no)}</td><td class="mut">${esc(c.code)}</td><td class="b">${ava(c.name)}${esc(c.name)}</td><td>${esc(c.phone)}</td>
    <td>${esc(j.jobType)}</td><td class="c">${esc(j.serviceDate)}${j.serviceTime ? ' <span class="mut">' + esc(j.serviceTime) + '</span>' : ''}</td><td>${esc(j.technician) || '<span class="mut">-</span>'}</td>
    <td class="r">${j.price ? money(J.price(j)) : '-'}</td><td class="c">${payPill(j)}</td><td class="c">${followPill(j)}</td><td style="max-width:160px">${j.remark ? '<span style="color:var(--org)">• </span>' + esc(j.remark) : '<span class="mut">-</span>'}</td>
    <td class="c"><button class="btn sm" data-jmenu="${esc(j.no)}">⋯</button></td></tr>`; }).join('');
  $('#content').innerHTML = `<div class="bar">
    <input type="search" id="jq" placeholder="ค้นหา ชื่อ ที่อยู่ เบอร์ เลขงาน หรือ วว/ดด/ปปปป" value="${esc(v.q)}" style="max-width:340px">
    <select id="jf" style="width:auto">${SEARCH_FIELDS.map(([k, t]) => `<option value="${k}"${k === v.field ? ' selected' : ''}>ค้นจาก: ${t}</option>`).join('')}</select>
    <select id="js" style="width:auto">${STATUS_FILTERS.map(([k, t]) => `<option value="${k}"${k === v.status ? ' selected' : ''}>${t}</option>`).join('')}</select>
    <span class="sp"></span><button class="btn" id="expJobs">⬇ ส่งออก CSV</button><button class="btn p" id="newJob">＋ เพิ่มงานใหม่</button></div>
    <div class="panel"><h3>งาน${v.status === 'all' && !v.q ? 'ทั้งหมด (ล่าสุดอยู่บน)' : 'ที่ค้นพบ'} — ${list.length} รายการ<span class="hint">คลิกแถวเพื่อแก้ไข • ปุ่ม ⋯ เพื่อดูเมนู</span></h3>
    <div class="tw"><table class="t"><thead><tr><th>ลำดับ</th><th>เลขงาน</th><th>รหัส</th><th>ชื่อลูกค้า</th><th>เบอร์โทร</th><th>ประเภทงาน</th><th>วันที่ลงหน้างาน</th><th>ช่าง</th><th>ค่าบริการ</th><th>การชำระ</th><th>ตรวจซ้ำ / ประกัน</th><th>หมายเหตุ</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="13" class="c mut" style="padding:30px">ไม่มีรายการ</td></tr>'}</tbody></table></div>
    ${pager(list.length, v.page, 'jobs')}</div>`;
  const re = () => { v.page = 0; renderJobs(); };
  $('#jq').addEventListener('input', e => { v.q = e.target.value; clearTimeout(renderJobs.t); renderJobs.t = setTimeout(() => { re(); const el = $('#jq'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }, 250); });
  $('#jf').onchange = e => { v.field = e.target.value; re(); };
  $('#js').onchange = e => { v.status = e.target.value; re(); };
  $('#newJob').onclick = () => openJob(null);
  $('#expJobs').onclick = () => exportData();
}
function jobMenu(j, x, y) {
  const c = custOf(j), rem = remCache.some(r => r.job.no === j.no);
  const it = [{head: j.no + ' • ' + c.name}, ['✏️ แก้ไขงาน', () => openJob(j)], ['👤 ข้อมูลลูกค้า / ประวัติงาน', () => openCustomer(c)], ['🗺️ เปิดแผนที่ (Google Maps)', () => openMap(c)], ['＋ เพิ่มงานใหม่ให้ลูกค้ารายนี้', () => openJob(null, c.code)], '-'];
  if (J.isQuote(j)) it.push(['📄 ใบเสนอราคา', () => printDoc('quote', j)], ['✅ ลูกค้าตกลง → ยืนยันงานและออกสัญญา', () => confirmQuote(j)]);
  else {
    it.push(['📄 สัญญาบริการ', () => printDoc('contract', j)], ['🧾 ใบเสร็จรับเงิน', () => printDoc('receipt', j)], ['📋 รายงานผลการปฏิบัติงาน', () => printDoc('report', j)]);
    if (rem) it.push('-', ['🔔 บันทึกว่าติดตามแล้ว (วันนี้)', () => markFollowed(j)]);
  }
  it.push('-', ['🗑️ ลบงานนี้', () => deleteJob(j)]);
  menu(x, y, it);
}
async function markFollowed(j) { try { await Store.putJob({...j, followUpDate: today()}); toast('บันทึกว่าติดตาม ' + j.no + ' แล้ว — นัดครั้งถัดไปจะลงให้อัตโนมัติ'); afterWrite(); } catch (e) { showError(e.message); } }
async function confirmQuote(j) {
  if (!confirmBox('ลูกค้าตกลงตามใบเสนอราคา ' + j.no + ' ใช่หรือไม่?\n\nระบบจะเปลี่ยนเป็น "ยืนยันงาน" และเปิดสัญญาบริการให้พิมพ์')) return;
  const n = {...j, status: CONFIRMED};
  if (!n.nextCheckDate && J.every(n) !== 0) n.nextCheckDate = J.defaultNextCheck(n.serviceDate, J.every(n));
  try { const s = await saveJob(n, j.no); afterWrite(); printDoc('contract', s); } catch (e) { showError(e.message); }
}
async function deleteJob(j) { if (!confirmBox('ลบงาน ' + j.no + ' ของ ' + custOf(j).name + ' ใช่หรือไม่?\nลบแล้วกู้คืนไม่ได้')) return; await Store.delJob(j.no); toast('ลบงาน ' + j.no + ' แล้ว'); afterWrite(); }
const openMap = c => window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address || c.name), '_blank');
function afterWrite() { if (Store.mode === 'local') render(); }

/* ---------- หน้าต่างงาน ---------- */
function openJob(j, presetCustomer, presetDate) {
  const isNew = !j; j = j ? {...j} : {...blankJob(), status: CONFIRMED, serviceDate: presetDate || '', checkEvery: String(+shop.inspectionMonths || 6)};
  if (presetCustomer) j.customerCode = presetCustomer;
  const every0 = J.every(j);
  let touched = !isNew && j.nextCheckDate !== J.defaultNextCheck(j.serviceDate, every0);
  const everyOpts = [1, 2, 3, 4, 6, 12].map(n => 'ทุก ' + n + ' เดือน').concat(['ตรวจครั้งเดียว', 'ไม่นัดตรวจซ้ำ']);
  const everyLabel = n => n < 0 ? 'ตรวจครั้งเดียว' : n === 0 ? 'ไม่นัดตรวจซ้ำ' : 'ทุก ' + n + ' เดือน';
  const custOpts = () => customers.slice().sort((a, b) => b.code.localeCompare(a.code)).map(c => `<option value="${esc(c.code)}"${c.code === j.customerCode ? ' selected' : ''}>${esc(c.code)}  ${esc(c.name)}${c.phone ? '  •  ' + esc(c.phone) : ''}</option>`).join('');
  const d = dialog(`<div class="hd"><h2>${isNew ? 'เพิ่มงานใหม่' : 'แก้ไขงาน ' + esc(j.no)}</h2><div class="mut">${isNew ? 'ช่องที่มี * ต้องกรอก • วันนัดตรวจซ้ำคำนวณให้อัตโนมัติตามรอบที่เลือก' : 'เพิ่มเข้าระบบเมื่อ ' + esc(j.createdDate || '-') + (j.updatedBy && j.updatedBy !== 'local' ? ' • แก้ไขล่าสุดโดย ' + avatarHTML(j.updatedBy, 20) + ' ' + esc(nameOf(j.updatedBy)) : '') + ' • แก้ไขข้อมูลแล้วกดบันทึก'}</div></div>
  <div class="bd"><div class="cols"><div>
    <div class="sec">👤 ลูกค้า</div>
    <div class="f"><input id="fcq" placeholder="พิมพ์ชื่อ เบอร์ หรือรหัส เพื่อค้นหาลูกค้า"></div>
    <div class="f"><label>ลูกค้า *</label><div class="line"><select id="fcust"><option value="">— เลือกลูกค้า —</option>${custOpts()}</select><button class="btn" id="fnewc">＋ ลูกค้าใหม่</button></div></div>
    <div class="sec">📄 รายละเอียดงาน</div>
    <div class="f"><label>สถานะ</label><div class="radio"><label><input type="radio" name="fst" value="${CONFIRMED}"${J.isQuote(j) ? '' : ' checked'}> ยืนยันงานแล้ว</label><label><input type="radio" name="fst" value="${QUOTE}"${J.isQuote(j) ? ' checked' : ''}> ใบเสนอราคา (ยังไม่ยืนยัน)</label></div></div>
    <div class="pair"><div class="f"><label>วันที่ลงหน้างาน</label><div class="line"><input type="date" id="fsd" value="${toISO(j.serviceDate)}"><button class="btn sm" data-today="fsd">วันนี้</button></div></div>
      <div class="f"><label>เวลานัดหมาย</label><input id="ftime" type="time" value="${esc(j.serviceTime)}"><div class="note">ปล่อยว่าง = ไม่ระบุเวลา</div></div></div>
    <div class="pair"><div class="f"><label>ประเภทงาน</label><input id="ftype" list="dlType" value="${esc(j.jobType)}"></div><div class="f"><label>ช่างที่รับผิดชอบ</label><input id="ftech" list="dlTech" value="${esc(j.technician)}"></div></div>
    <div class="pair"><div class="f"><label>พื้นที่ (ตร.ม.)</label><input id="farea" inputmode="decimal" value="${esc(j.area)}" placeholder="เช่น 120"></div><div class="f"><label>น้ำยาที่ใช้</label><input id="fchem" list="dlChem" value="${esc(j.chemical)}"></div></div>
    <div class="f"><label>หมายเหตุหน้างาน</label><textarea id="fremark" placeholder="เช่น บ้านเข้าถึงยาก, มีไม้ผุ, ไม่มีจุดฉีดปลวก ต้องเจาะท่อเพิ่ม">${esc(j.remark)}</textarea></div>
  </div><div>
    <div class="sec">💰 ค่าบริการและการชำระเงิน</div>
    <div class="pair"><div class="f"><label>ค่าบริการ (บาท)</label><input id="fprice" inputmode="decimal" value="${esc(j.price)}" placeholder="เช่น 3500"></div>
      <div class="f"><label>ยอดที่ชำระแล้ว (บาท)</label><div class="line"><input id="fpaid" inputmode="decimal" value="${esc(j.paidAmount)}" placeholder="0"><button class="btn sm" id="ffull">เต็มจำนวน</button></div></div></div>
    <div class="pair"><div class="f"><label>วิธีชำระ</label><select id="fmethod"><option></option>${optionList(suggestions('paymentMethod', PAY_METHODS), j.paymentMethod)}</select></div>
      <div class="f"><label>วันที่ชำระ (ล่าสุด)</label><div class="line"><input type="date" id="fpd" value="${toISO(j.paymentDate)}"><button class="btn sm" data-today="fpd">วันนี้</button></div></div></div>
    <div id="fbal" class="b" style="margin-bottom:6px"></div>
    <div class="sec">🔔 การติดตามลูกค้า</div>
    <div class="pair"><div class="f"><label>รอบนัดตรวจซ้ำ</label><div class="line"><select id="fevery">${[1, 2, 3, 4, 6, 12].map(n => `<option value="${n}"${every0 === n ? ' selected' : ''}>ทุก ${n} เดือน</option>`).join('')}
        <option value="-1"${every0 < 0 ? ' selected' : ''}>ตรวจครั้งเดียว</option><option value="0"${every0 === 0 ? ' selected' : ''}>ไม่นัดตรวจซ้ำ</option>
        <option value="c"${every0 > 0 && ![1, 2, 3, 4, 6, 12].includes(every0) ? ' selected' : ''}>กำหนดเอง (เดือน)…</option></select>
        <input id="feveryN" type="number" min="1" max="120" style="max-width:90px" value="${every0 > 0 ? every0 : ''}" placeholder="เดือน"></div></div>
      <div class="f"><label>นัดตรวจครั้งแรก</label><div class="line"><input type="date" id="fnc" value="${toISO(j.nextCheckDate)}"></div></div></div>
    <div class="note" id="fckinfo"></div>
    <div class="ckt" id="fckt"></div>
    <div class="f" style="margin-top:9px"><label>ติดตามแล้วเมื่อ</label><div class="line"><input type="date" id="ffu" value="${toISO(j.followUpDate)}"><button class="btn sm" data-today="ffu">วันนี้</button></div></div>
    <div class="note">ระบบจะเตือนในการ์ด "ต้องติดตาม" เมื่อใกล้ถึงนัดตรวจซ้ำ หรือประกัน ${shop.warrantyMonths} เดือนใกล้หมด • ใส่วันที่ในช่อง "ติดตามแล้วเมื่อ" เมื่อโทรหาลูกค้าแล้ว ระบบจะเลื่อนไปเตือนนัดครั้งถัดไปเอง</div>
    <div class="note" style="margin-top:6px">📷 รูปถ่ายหน้างานใช้ได้ในโปรแกรมบนเครื่อง</div>
  </div></div></div>
  <div class="ft"><span class="err" id="ferr"></span><button class="btn" id="fcancel">ยกเลิก</button><button class="btn p" id="fsave">✔ บันทึก</button></div>
  ${dataList('dlTime', timeChoices().slice(1))}${dataList('dlType', suggestions('jobType', DEFAULT_TYPES))}${dataList('dlTech', suggestions('technician', []))}${dataList('dlChem', suggestions('chemical', DEFAULT_CHEMICALS))}${dataList('dlEvery', everyOpts)}`);
  const el = d.el, g = id => $('#' + id, el);
  let times = J.timeMap(j), rowsDates = [], prevByIndex = null;
  const everyVal = () => { const v = g('fevery').value; if (v !== 'c') return +v; const n = parseInt(g('feveryN').value, 10); return n >= 1 && n <= 120 ? n : -2; };
  const showN = () => { g('feveryN').style.display = g('fevery').value === 'c' ? '' : 'none'; };
  const readTimes = () => { const arr = $$('[data-ckt]', el).map(i => i.value.trim()); return arr; };
  function refreshChecks(keepIndex) {
    const ev = everyVal(), info = g('fckinfo'), box = g('fckt');
    if (keepIndex) prevByIndex = readTimes();
    g('fnc').disabled = ev === 0;
    if (ev === -2) { info.innerHTML = '<span class="red">พิมพ์รอบเป็นจำนวนเดือน เช่น 6</span>'; box.innerHTML = ''; rowsDates = []; return; }
    if (ev === 0) { info.textContent = 'งานนี้ไม่มีนัดตรวจซ้ำ'; box.innerHTML = ''; rowsDates = []; return; }
    const tmp = {...blankJob(), status: CONFIRMED, serviceDate: fromISO(g('fsd').value), nextCheckDate: fromISO(g('fnc').value), followUpDate: fromISO(g('ffu').value), checkEvery: ev < 0 ? '' : String(ev)};
    const all = J.checkDates(tmp), next = J.currentCheck(tmp);
    if (!all.length) { info.textContent = 'ใส่วันที่ลงหน้างานหรือวันนัดตรวจครั้งแรก เพื่อดูวันนัดทุกครั้ง'; box.innerHTML = ''; rowsDates = []; return; }
    info.textContent = ev < 0 ? 'นัดตรวจ 1 ครั้ง — กำหนดเวลาได้ในตาราง' : `นัดตรวจทั้งหมด ${all.length} ครั้ง (ตลอดระยะประกัน ${shop.warrantyMonths} เดือน) — กำหนดเวลาแต่ละครั้งได้ในตาราง`;
    const main = normalizeSafe(g('ftime').value);
    box.innerHTML = `<table><thead><tr><th>ครั้งที่</th><th>วันนัดตรวจ</th><th>เวลา</th><th>สถานะ</th></tr></thead><tbody>${all.map((dt, k) => {
      const ds = fmtDate(dt), t = prevByIndex ? (prevByIndex[k] || '') : (times.get(ds) || '');
      const st = !next || dt < next ? '<span class="grn">ติดตามแล้ว</span>' : sameDay(dt, next) ? '<b style="color:var(--org)">ครั้งถัดไป</b>' : '';
      return `<tr><td class="c">${k + 1}</td><td class="c">${ds}</td><td><div class="line" style="align-items:center"><input data-ckt="${k}" type="time" value="${esc(t)}" style="max-width:130px"><span class="note">${t ? '' : main ? 'ตามนัดหลัก ' + esc(main) : ''}</span></div></td><td class="c">${st}</td></tr>`;
    }).join('')}</tbody></table>`;
    rowsDates = all; prevByIndex = null;
  }
  function normalizeSafe(t) { try { return normalizeTime(t); } catch (e) { return t; } }
  function updateNext() {
    const ev = everyVal();
    if (!touched || ev === 0) g('fnc').value = toISO(J.defaultNextCheck(fromISO(g('fsd').value), ev === -2 ? -1 : ev));
    refreshChecks(true);
  }
  function updateBal() {
    const p = amount(g('fprice').value), pd = amount(g('fpaid').value), b = g('fbal');
    if (p == null) { b.textContent = ''; return; }
    const left = p - (pd || 0);
    b.textContent = left <= 0 ? 'ชำระครบแล้ว' : 'คงเหลือ ' + money(left) + ' บาท'; b.style.color = left <= 0 ? 'var(--g)' : !pd ? 'var(--red)' : 'var(--org)';
  }
  g('fsd').addEventListener('change', updateNext);
  g('fevery').addEventListener('change', () => { showN(); if (g('fevery').value === 'c') g('feveryN').focus(); touched = false; updateNext(); });
  g('feveryN').addEventListener('input', () => { touched = false; updateNext(); });
  showN();
  g('fnc').addEventListener('change', () => { touched = true; refreshChecks(true); });
  g('ffu').addEventListener('change', () => refreshChecks(true));
  g('ftime').addEventListener('change', () => refreshChecks(true));
  g('fckt').addEventListener('change', e => { if (e.target.matches('[data-ckt]')) refreshChecks(true); });
  g('fprice').addEventListener('input', updateBal); g('fpaid').addEventListener('input', updateBal);
  g('ffull').onclick = () => { g('fpaid').value = g('fprice').value; if (!g('fpd').value) g('fpd').value = toISO(today()); updateBal(); };
  $$('[data-today]', el).forEach(b => b.onclick = () => { const i = g(b.dataset.today); i.value = toISO(today()); i.dispatchEvent(new Event('change')); });
  g('fcq').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase(), sel = g('fcust'), cur = sel.value;
    const list = customers.filter(c => !q || [c.code, c.name, c.phone, String(c.phone).replace(/\D/g, ''), c.address].some(v => String(v).toLowerCase().includes(q))).sort((a, b) => b.code.localeCompare(a.code));
    sel.innerHTML = '<option value="">— เลือกลูกค้า —</option>' + list.map(c => `<option value="${esc(c.code)}">${esc(c.code)}  ${esc(c.name)}${c.phone ? '  •  ' + esc(c.phone) : ''}</option>`).join('');
    sel.value = list.some(c => c.code === cur) ? cur : (list[0] ? list[0].code : '');
  });
  g('fnewc').onclick = () => openCustomer(null, c => { g('fcq').value = ''; g('fcq').dispatchEvent(new Event('input')); g('fcust').value = c.code; });
  g('fcancel').onclick = d.close;
  g('fsave').onclick = async () => {
    const ev = everyVal();
    if (ev === -2) { g('ferr').textContent = 'รอบนัดตรวจซ้ำไม่ถูกต้อง (พิมพ์จำนวนเดือน เช่น 6)'; return; }
    const m = new Map(); readTimes().forEach((t, k) => { if (t && rowsDates[k]) m.set(fmtDate(rowsDates[k]), t); });
    const data = {...j, customerCode: g('fcust').value, status: $('input[name=fst]:checked', el).value, serviceDate: fromISO(g('fsd').value), serviceTime: g('ftime').value,
      jobType: g('ftype').value, technician: g('ftech').value, area: g('farea').value, chemical: g('fchem').value, remark: g('fremark').value,
      price: g('fprice').value, paidAmount: g('fpaid').value, paymentMethod: g('fmethod').value, paymentDate: fromISO(g('fpd').value),
      nextCheckDate: ev === 0 ? '' : fromISO(g('fnc').value), followUpDate: fromISO(g('ffu').value), checkEvery: ev < 0 ? '' : String(ev), checkTimes: J.timesText(m)};
    g('fsave').disabled = true;
    try { const s = await saveJob(data, isNew ? null : j.no); d.close(); toast((isNew ? 'เพิ่มงาน ' : 'บันทึกงาน ') + s.no + ' แล้ว'); afterWrite(); }
    catch (e) { g('ferr').textContent = e.message; g('fsave').disabled = false; }
  };
  updateBal();
  if (isNew) updateNext(); else refreshChecks(false);
}

/* ---------- แท็บลูกค้า ---------- */
function custStats() {
  const st = {}, rem = remCache;
  for (const j of jobs) {
    const s = st[j.customerCode] ||= {n: 0, last: '', total: 0, due: 0, rem: null};
    if (!J.isQuote(j)) { s.n++; s.total += J.price(j); s.due += J.balance(j); if (sortable(j.serviceDate) > sortable(s.last)) s.last = j.serviceDate; }
  }
  for (const r of rem) { const s = st[r.job.customerCode]; if (s && (!s.rem || r.due < s.rem.due)) s.rem = r; }
  return st;
}
function renderCustomers() {
  const v = view.cust, q = v.q.trim().toLowerCase(), st = custStats();
  const list = customers.filter(c => !q || C_FIELDS.some(k => String(c[k]).toLowerCase().includes(q)) || String(c.phone).replace(/\D/g, '').includes(q)).sort((a, b) => a.code.localeCompare(b.code));
  const pages = Math.max(1, Math.ceil(list.length / PAGE)); v.page = Math.min(v.page, pages - 1);
  const rows = list.slice(v.page * PAGE, (v.page + 1) * PAGE).map((c, i) => { const s = st[c.code] || {n: 0, last: '', total: 0, due: 0}; return `<tr class="row" data-cust="${esc(c.code)}">
    <td class="c mut">${v.page * PAGE + i + 1}</td><td class="mut b">${esc(c.code)}</td><td class="b">${ava(c.name)}${esc(c.name)}</td><td style="max-width:280px">${esc(c.address)}</td><td>${esc(c.phone)}</td><td class="c mut">${esc(c.createdDate)}</td>
    <td class="c">${s.n}</td><td class="c">${esc(s.last) || '-'}</td><td class="r">${s.total ? money(s.total) : '-'}</td><td class="r ${s.due ? 'red b' : 'mut'}">${s.due ? money(s.due) : '-'}</td>
    <td class="c">${s.rem ? `<span class="pill ${s.rem.due < todayD() ? 'r' : 'o'}">${s.rem.kind.replace('นัด', '')} ${fmtDate(s.rem.due)}</span>` : '<span class="mut">-</span>'}</td>
    <td class="c"><button class="btn sm" data-cmenu="${esc(c.code)}">⋯</button></td></tr>`; }).join('');
  $('#content').innerHTML = `<div class="bar"><input type="search" id="cq" placeholder="ค้นหาลูกค้า: ชื่อ ที่อยู่ เบอร์ รหัส" value="${esc(v.q)}" style="max-width:340px"><span class="sp"></span><button class="btn p" id="newCust">＋ เพิ่มลูกค้าใหม่</button></div>
  <div class="panel"><h3>ลูกค้าทั้งหมด — ${list.length} ราย<span class="hint">คลิกแถวเพื่อดูข้อมูลและประวัติงาน</span></h3>
  <div class="tw"><table class="t"><thead><tr><th>ลำดับ</th><th>รหัส</th><th>ชื่อลูกค้า</th><th>ที่อยู่</th><th>เบอร์โทร</th><th>วันที่เพิ่ม</th><th>จำนวนงาน</th><th>งานล่าสุด</th><th>ยอดรวม</th><th>ยอดค้าง</th><th>ต้องติดตาม</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="12" class="c mut" style="padding:30px">ไม่มีรายการ</td></tr>'}</tbody></table></div>${pager(list.length, v.page, 'cust')}</div>`;
  $('#cq').addEventListener('input', e => { v.q = e.target.value; clearTimeout(renderCustomers.t); renderCustomers.t = setTimeout(() => { v.page = 0; renderCustomers(); const el = $('#cq'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }, 250); });
  $('#newCust').onclick = () => openCustomer(null);
}
function custMenu(c, x, y) {
  menu(x, y, [{head: c.code + ' • ' + c.name}, ['👤 ข้อมูล / ประวัติงาน', () => openCustomer(c)], ['＋ เพิ่มงานให้ลูกค้านี้', () => openJob(null, c.code)], ['🗺️ เปิดแผนที่', () => openMap(c)], '-', ['🗑️ ลบลูกค้า', () => deleteCustomer(c)]]);
}
async function deleteCustomer(c) {
  const n = jobs.filter(j => j.customerCode === c.code).length;
  if (n) { showError('ลบไม่ได้: ลูกค้ารายนี้มีงาน ' + n + ' งาน กรุณาลบงานก่อน'); return; }
  if (!confirmBox('ลบลูกค้า ' + c.code + ' ' + c.name + ' ใช่หรือไม่?')) return;
  await Store.delCustomer(c.code); toast('ลบลูกค้าแล้ว'); afterWrite();
}
function openCustomer(c, onSaved) {
  const isNew = !c; c = c ? {...c} : blankCustomer();
  const hist = isNew ? [] : jobs.filter(j => j.customerCode === c.code).sort((a, b) => sortable(b.serviceDate).localeCompare(sortable(a.serviceDate)));
  const d = dialog(`<div class="hd"><h2>${isNew ? 'เพิ่มลูกค้าใหม่' : esc(c.code) + ' • ' + esc(c.name)}</h2><div class="mut">${isNew ? 'ช่องที่มี * ต้องกรอก' : 'เพิ่มเข้าระบบเมื่อ ' + esc(c.createdDate || '-')}</div></div>
  <div class="bd"><div class="f"><label>ชื่อลูกค้า *</label><input id="cn" value="${esc(c.name)}"></div>
  <div class="f"><label>เบอร์โทร</label><input id="cp" inputmode="tel" value="${esc(c.phone)}"></div>
  <div class="f"><label>ที่อยู่</label><textarea id="ca">${esc(c.address)}</textarea></div>
  <div class="f"><label>หมายเหตุลูกค้า</label><textarea id="cnote" placeholder="เช่น โทรนัดก่อนเข้า">${esc(c.note)}</textarea></div>
  ${isNew ? '' : `<div class="sec">ประวัติงาน (${hist.length})<span style="flex:1"></span><button class="btn sm" id="caddjob">＋ เพิ่มงาน</button></div>
  <div class="tw"><table class="t"><thead><tr><th>เลขงาน</th><th>วันที่ลงหน้างาน</th><th>ประเภทงาน</th><th>ค่าบริการ</th><th>การชำระ</th></tr></thead><tbody>${hist.map(j => `<tr class="row" data-hjob="${esc(j.no)}"><td class="b grn">${esc(j.no)}</td><td class="c">${esc(j.serviceDate)}</td><td>${esc(j.jobType)}</td><td class="r">${j.price ? money(J.price(j)) : '-'}</td><td class="c">${payPill(j)}</td></tr>`).join('') || '<tr><td colspan="5" class="c mut">ยังไม่มีงาน</td></tr>'}</tbody></table></div>`}
  </div><div class="ft"><span class="err" id="cerr"></span><button class="btn" id="ccancel">ยกเลิก</button><button class="btn p" id="csave">✔ บันทึก</button></div>`, 'sm');
  const el = d.el;
  $('#ccancel', el).onclick = d.close;
  if (!isNew) { $('#caddjob', el).onclick = () => { d.close(); openJob(null, c.code); }; $$('[data-hjob]', el).forEach(r => r.onclick = () => { d.close(); openJob(jobs.find(j => j.no === r.dataset.hjob)); }); }
  $('#csave', el).onclick = async () => {
    try { const s = await saveCustomer({...c, name: $('#cn', el).value, phone: $('#cp', el).value, address: $('#ca', el).value, note: $('#cnote', el).value}, isNew ? null : c.code); d.close(); toast('บันทึกลูกค้า ' + s.code + ' แล้ว'); afterWrite(); if (onSaved) onSaved(s); }
    catch (e) { $('#cerr', el).textContent = e.message; }
  };
  setTimeout(() => $('#cn', el).focus(), 50);
}

/* ---------- แท็บปฏิทิน ---------- */
const KINDS = {DONE: ['งานที่ทำแล้ว', '#E8F5E9', '#2E7D32'], PLANNED: ['นัดลงหน้างาน', '#E3EEFB', '#1565C0'], QUOTE: ['ใบเสนอราคา', '#F1EAFB', '#6A3FB5'], CHECK: ['นัดตรวจซ้ำ', '#FFF3E0', '#B26A00']};
let calChips = new Map();
function buildCalChips() {
  const v = view.cal, chips = new Map(), t = todayD(); let nJobs = 0, nChecks = 0;
  const add = (d, ch) => { const k = fmtDate(d); if (!chips.has(k)) chips.set(k, []); chips.get(k).push(ch); };
  const inMonth = d => d.getFullYear() === v.y && d.getMonth() === v.m;
  for (const j of jobs) {
    const c = custOf(j), d = parseDate(j.serviceDate), tt = j.serviceTime ? j.serviceTime + ' ' : '';
    const kind = J.isQuote(j) ? 'QUOTE' : d && d > t ? 'PLANNED' : 'DONE';
    if (d && v.shown.has(kind)) { add(d, {j, kind, text: tt + c.name, tip: KINDS[kind][0] + ' ' + j.no + (j.serviceTime ? ' เวลา ' + j.serviceTime + ' น.' : '')}); if (inMonth(d)) nJobs++; }
    if (!v.shown.has('CHECK')) continue;
    const all = J.checkDates(j), pending = J.currentCheck(j);
    all.forEach((cd, k) => {
      const done = !pending || cd < pending, ct = J.checkTimeOf(j, cd);
      add(cd, {j, kind: 'CHECK', check: cd, done, text: 'ตรวจซ้ำ: ' + (ct ? ct + ' ' : '') + c.name,
        tip: 'นัดตรวจซ้ำ' + (all.length > 1 ? ` ครั้งที่ ${k + 1}/${all.length} ${J.everyText(j)}` : '') + ' (งาน ' + j.no + ')' + (ct ? ' เวลา ' + ct + ' น.' : '') + (done && j.followUpDate ? ' — ติดตามแล้ว' : '')});
      if (inMonth(cd)) nChecks++;
    });
  }
  for (const list of chips.values()) list.sort((a, b) => (a.kind === 'CHECK') - (b.kind === 'CHECK') || (a.text.match(/^\d\d:\d\d/) || ['99'])[0].localeCompare((b.text.match(/^\d\d:\d\d/) || ['99'])[0]) || a.j.no.localeCompare(b.j.no));
  calChips = chips; return {nJobs, nChecks};
}
function chipHTML(ch, i, key) {
  const [, bg, fg] = KINDS[ch.kind], done = ch.kind === 'CHECK' && ch.done;
  return `<button class="chip" data-day="${key}" data-ci="${i}" title="${esc(ch.tip)}" style="background:${done ? '#F1F3F2' : bg};color:${done ? 'var(--muted)' : fg}">${esc(ch.text)}</button>`;
}
function renderCalendar() {
  const v = view.cal, {nJobs, nChecks} = buildCalChips(), first = new Date(v.y, v.m, 1), start = addDays(first, -((first.getDay() + 6) % 7)), t = todayD();
  const max = innerWidth < 800 ? 3 : 4;
  let cells = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'].map((n, i) => `<div class="dh${i >= 5 ? ' we' : ''}">${innerWidth < 800 ? n.slice(0, 2) : n}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i), key = fmtDate(d), list = calChips.get(key) || [];
    cells += `<div class="day${d.getMonth() !== v.m ? ' out' : ''}${sameDay(d, t) ? ' today' : ''}" data-dayc="${key}"><span class="n${i % 7 >= 5 ? ' we' : ''}">${d.getDate()}</span>${list.slice(0, max).map((ch, k) => chipHTML(ch, k, key)).join('')}${list.length > max ? `<button class="more" data-more="${key}">+ อีก ${list.length - max} รายการ</button>` : ''}</div>`;
  }
  $('#content').innerHTML = `<div class="bar"><button class="btn" id="cprev">‹ เดือนก่อน</button><button class="btn" id="cnow">เดือนนี้</button><button class="btn" id="cnext">เดือนถัดไป ›</button>
    <b style="font-size:19px;margin:0 8px">${TH_MONTHS[v.m]} ${v.y}</b><span class="mut">งาน ${nJobs} รายการ • นัดตรวจซ้ำ ${nChecks} รายการ</span><span class="sp"></span>
    <span class="mut">แสดง:</span>${Object.entries(KINDS).map(([k, [n, bg, fg]]) => { const on = v.shown.has(k); return `<button class="lg" data-kind="${k}" title="กดเพื่อ${on ? 'ซ่อน' : 'แสดง'}${n}" style="background:${on ? bg : '#F1F3F2'};color:${on ? fg : 'var(--muted)'};border-color:${on ? fg : 'var(--border)'}">${on ? '✓ ' : ''}${n}</button>`; }).join('')}
    <button class="btn p" id="cnew">＋ นัดงานใหม่</button></div>
  <div class="panel"><div class="cal">${cells}</div><div class="note" style="padding:8px 12px">คลิกรายการเพื่อดูเมนู (แก้ไขงาน / ตั้งเวลานัดตรวจครั้งนี้) • ดับเบิลคลิกช่องว่างเพื่อนัดงานวันนั้น</div></div>`;
  $('#cprev').onclick = () => { const d = new Date(v.y, v.m - 1, 1); v.y = d.getFullYear(); v.m = d.getMonth(); renderCalendar(); };
  $('#cnext').onclick = () => { const d = new Date(v.y, v.m + 1, 1); v.y = d.getFullYear(); v.m = d.getMonth(); renderCalendar(); };
  $('#cnow').onclick = () => { v.y = new Date().getFullYear(); v.m = new Date().getMonth(); renderCalendar(); };
  $('#cnew').onclick = () => openJob(null);
  $$('[data-kind]').forEach(b => b.onclick = () => { const k = b.dataset.kind; v.shown.has(k) ? v.shown.delete(k) : v.shown.add(k); renderCalendar(); });
  $$('[data-dayc]').forEach(c => c.ondblclick = e => { if (e.target === c || e.target.classList.contains('n')) openJob(null, null, c.dataset.dayc); });
}
function chipMenu(ch, x, y) {
  const j = ch.j, it = [{head: ch.tip}, ['✏️ แก้ไขงาน ' + j.no, () => openJob(j)]];
  if (ch.kind === 'CHECK') it.push(['⏰ ตั้งเวลานัดตรวจวันที่ ' + fmtDate(ch.check), () => askCheckTime(j, ch.check)]);
  if (remCache.some(r => r.job.no === j.no)) it.push(['🔔 บันทึกว่าติดตามแล้ว (วันนี้)', () => markFollowed(j)]);
  it.push(['👤 ข้อมูลลูกค้า', () => openCustomer(custOf(j))], ['🗺️ เปิดแผนที่', () => openMap(custOf(j))]);
  menu(x, y, it);
}
function askCheckTime(j, d) {
  const dl = dialog(`<div class="hd"><h2>เวลานัดตรวจซ้ำ</h2><div class="mut">งาน ${esc(j.no)} • ${esc(custOf(j).name)} • วันที่ ${fmtDate(d)}</div></div>
  <div class="bd"><div class="f"><label>เวลา</label><input id="ctm" type="time" value="${esc(J.timeMap(j).get(fmtDate(d)) || '')}"></div><div class="note">ปล่อยว่าง = ใช้เวลาเดียวกับนัดลงหน้างาน${j.serviceTime ? ' (' + esc(j.serviceTime) + ')' : ''}</div>${dataList('dlTime2', timeChoices().slice(1))}</div>
  <div class="ft"><span class="err" id="cterr"></span><button class="btn" id="ctc">ยกเลิก</button><button class="btn p" id="cts">✔ บันทึก</button></div>`, 'sm');
  $('#ctc', dl.el).onclick = dl.close;
  $('#cts', dl.el).onclick = async () => {
    try { const t = normalizeTime($('#ctm', dl.el).value), m = J.timeMap(j); t ? m.set(fmtDate(d), t) : m.delete(fmtDate(d)); await saveJob({...j, checkTimes: J.timesText(m)}, j.no); dl.close(); toast('บันทึกเวลานัดตรวจแล้ว'); afterWrite(); }
    catch (e) { $('#cterr', dl.el).textContent = e.message; }
  };
}

/* ---------- แท็บรายงาน ---------- */
function reportData(y) {
  const rows = TH_MONTHS.map(() => ({n: 0, value: 0, paid: 0, due: 0}));
  for (const j of jobs) { if (J.isQuote(j)) continue; const d = parseDate(j.serviceDate); if (!d || d.getFullYear() !== y) continue; const r = rows[d.getMonth()]; r.n++; r.value += J.price(j); r.paid += J.paid(j); r.due += J.balance(j); }
  return rows;
}
function renderReport() {
  const v = view.rep, years = [...new Set(jobs.map(j => (parseDate(j.serviceDate) || {}).getFullYear?.()).filter(Boolean))].sort((a, b) => b - a);
  if (!years.includes(v.y)) years.unshift(v.y);
  const rows = reportData(v.y), tot = rows.reduce((a, r) => ({n: a.n + r.n, value: a.value + r.value, paid: a.paid + r.paid, due: a.due + r.due}), {n: 0, value: 0, paid: 0, due: 0});
  const maxV = Math.max(1, ...rows.map(r => Math.max(r.value, r.paid))), nice = niceMax(maxV), W = 760, H = 380, L = 70, B = 40, T = 20, cw = (W - L - 10) / 12;
  let svg = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;font-family:inherit">`;
  for (let i = 0; i <= 4; i++) { const y = T + (H - T - B) * (1 - i / 4); svg += `<line x1="${L}" x2="${W - 10}" y1="${y}" y2="${y}" stroke="#EEF2EF"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#6B7A72">${money(nice * i / 4)}</text>`; }
  rows.forEach((r, i) => {
    const x = L + i * cw, h = v => (H - T - B) * v / nice, bw = cw * .32;
    const vx = x + cw * .16, px = x + cw * .52, base = H - B;
    const paidPart = Math.min(r.paid, r.value);
    svg += `<rect x="${vx}" y="${base - h(paidPart)}" width="${bw}" height="${h(paidPart)}" fill="#A5D6A7"><title>มูลค่างาน ${money(r.value)}</title></rect>`;
    if (r.due) svg += `<rect x="${vx}" y="${base - h(r.value)}" width="${bw}" height="${h(r.due)}" fill="#E57373"><title>ค้างรับ ${money(r.due)}</title></rect>`;
    svg += `<rect x="${px}" y="${base - h(r.paid)}" width="${bw}" height="${h(r.paid)}" fill="#2E7D32"><title>รับเงินแล้ว ${money(r.paid)}</title></rect>`;
    if (r.n) svg += `<text x="${x + cw / 2}" y="${base - h(Math.max(r.value, r.paid)) - 6}" text-anchor="middle" font-size="11" fill="#6B7A72">${r.n} งาน</text>`;
    svg += `<text x="${x + cw / 2}" y="${H - 16}" text-anchor="middle" font-size="12" fill="#6B7A72">${TH_MS[i]}</text>`;
  });
  svg += '</svg>';
  $('#content').innerHTML = `<div class="bar"><b>รายงานประจำ</b><select id="ry" style="width:auto">${years.map(y => `<option value="${y}"${y === v.y ? ' selected' : ''}>ปี ${y} (พ.ศ. ${y + 543})</option>`).join('')}</select>
   <span class="mut">งาน ${tot.n} งาน • มูลค่า ${money(tot.value)} • รับแล้ว ${money(tot.paid)} • ค้างรับ ${money(tot.due)} บาท</span><span class="sp"></span><button class="btn p" id="rexp">⬇ ส่งออก Excel (CSV)</button></div>
  <div class="rep"><div class="panel"><h3>มูลค่างาน และ รายรับ รายเดือน (บาท) <span class="pill g" style="background:#A5D6A7">มูลค่างาน</span><span class="pill" style="background:#2E7D32;color:#fff">รับเงินแล้ว</span><span class="pill" style="background:#E57373;color:#fff">ค้างรับ</span></h3><div style="padding:0 12px 12px">${svg}</div></div>
  <div class="panel"><div class="tw"><table class="t"><thead><tr><th>เดือน</th><th>งาน</th><th>มูลค่างาน</th><th>รับแล้ว</th><th>ค้างรับ</th></tr></thead><tbody>
  ${rows.map((r, i) => `<tr><td>${TH_MONTHS[i]}</td><td class="r">${r.n}</td><td class="r">${money(r.value)}</td><td class="r">${money(r.paid)}</td><td class="r ${r.due ? 'red' : 'mut'}">${r.due ? money(r.due) : '-'}</td></tr>`).join('')}
  <tr style="background:var(--gbg)" class="b"><td>รวมทั้งปี</td><td class="r">${tot.n}</td><td class="r">${money(tot.value)}</td><td class="r">${money(tot.paid)}</td><td class="r red">${money(tot.due)}</td></tr></tbody></table></div></div></div>`;
  $('#ry').onchange = e => { v.y = +e.target.value; renderReport(); };
  $('#rexp').onclick = () => {
    const out = [['เดือน', 'จำนวนงาน', 'มูลค่างาน', 'รับแล้ว', 'ค้างรับ'], ...rows.map((r, i) => [TH_MONTHS[i], r.n, r.value, r.paid, r.due]), ['รวมทั้งปี', tot.n, tot.value, tot.paid, tot.due], [],
      ['เลขงาน', 'วันที่ลงหน้างาน', 'เวลา', 'รหัสลูกค้า', 'ชื่อลูกค้า', 'เบอร์โทร', 'ที่อยู่', 'ประเภทงาน', 'ช่าง', 'ค่าบริการ', 'ชำระแล้ว', 'คงเหลือ', 'วิธีชำระ', 'วันที่ชำระ', 'นัดตรวจครั้งถัดไป', 'รอบตรวจซ้ำ', 'หมายเหตุ']];
    jobs.filter(j => !J.isQuote(j) && (parseDate(j.serviceDate) || {}).getFullYear?.() === v.y).sort((a, b) => sortable(a.serviceDate).localeCompare(sortable(b.serviceDate))).forEach(j => { const c = custOf(j), n = J.currentCheck(j);
      out.push([j.no, j.serviceDate, j.serviceTime, c.code, c.name, c.phone, c.address, j.jobType, j.technician, J.price(j), J.paid(j), J.balance(j), j.paymentMethod, j.paymentDate, n ? fmtDate(n) : '', J.everyText(j), j.remark.replace(/\n/g, ' / ')]); });
    download('รายงาน_' + v.y + '.csv', '\uFEFF' + out.map(r => r.map(csvEsc).join(',')).join('\r\n'));
  };
}
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }

/* ===================== เอกสาร (พิมพ์ / บันทึกเป็น PDF จากเบราว์เซอร์) ===================== */
function docHead(no, dateTxt) {
  return `<div class="dh"><div class="dl"><img src="${docLogo()}" alt=""><div><div class="sn">${esc(shop.name)}</div><div class="si">${esc(shop.address)}${shop.phone ? '<br>โทร ' + esc(shop.phone) : ''}${shop.taxId ? '<br>เลขประจำตัวผู้เสียภาษี ' + esc(shop.taxId) : ''}</div></div></div>
  <div class="dr">${no}<br>${dateTxt}</div></div>`;
}
const DOC_CSS = `@page{size:A4;margin:16mm 16mm 14mm}*{box-sizing:border-box}body{font-family:"Sarabun","Leelawadee UI",Tahoma,sans-serif;font-size:14.5px;color:#111;margin:0}
.dh{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #2E7D32;padding-bottom:10px}.dl{display:flex;gap:14px;align-items:center}.dl img{height:62px}
.sn{font-size:19px;font-weight:700;color:#2E7D32}.si{font-size:12.5px;color:#555}.dr{text-align:right;font-size:13px}.dr b{font-size:14px}
h1{text-align:center;font-size:24px;margin:18px 0 6px}.meta{display:grid;grid-template-columns:90px 1fr;gap:4px 10px;margin:14px 0}.meta b{font-weight:700}
table{width:100%;border-collapse:collapse;margin-top:8px}th{background:#E8F5E9;padding:7px;border:1px solid #C8E6C9}td{padding:7px;border:1px solid #DDE7DF;vertical-align:top}
.r{text-align:right}.c{text-align:center}.tot td{background:#E8F5E9;font-weight:700}.small{font-size:12.5px;color:#555}
ol{padding-left:22px}ol li{margin-bottom:6px;line-height:1.6}p{line-height:1.7}
.sig{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:40px;text-align:center;font-size:13.5px}.sig div{line-height:2}
.noprint{position:fixed;top:10px;right:10px}@media print{.noprint{display:none}}`;
function docVars(j, c) {
  return {'{รายละเอียดงาน}': J.type(j) + (j.area ? ' พื้นที่ประมาณ ' + j.area + ' ตารางเมตร' : '') + (j.chemical ? ' โดยใช้น้ำยา ' + j.chemical : ''),
    '{วันที่ลงหน้างาน}': j.serviceDate ? longDate(j.serviceDate) : '......................', '{ค่าบริการ}': j.price ? money2(J.price(j)) : '......................',
    '{ค่าบริการตัวอักษร}': j.price ? '(' + bahtText(J.price(j)) + ')' : '',
    '{การชำระแล้ว}': J.paid(j) > 0 ? ' ทั้งนี้ ผู้รับบริการได้ชำระแล้ว ' + money2(J.paid(j)) + ' บาท' + (J.balance(j) > 0 ? ' คงเหลือ ' + money2(J.balance(j)) + ' บาท' : '') : '',
    '{ประกันเดือน}': String(shop.warrantyMonths), '{ตรวจซ้ำเดือน}': String(J.every(j) > 0 ? J.every(j) : shop.inspectionMonths), '{ชื่อร้าน}': shop.name, '{ชื่อลูกค้า}': c.name};
}
const compact = s => (s || '').replace(/\//g, '').replace(/^(\d\d)(\d\d)(\d{4})$/, '$3$2$1');
function printDoc(kind, j) {
  const c = custOf(j), t = todayD(), sd = j.serviceDate || today();
  const itemRow = `<tr><td class="c">1</td><td>ค่า${esc(J.type(j))}<div class="small">${j.area ? 'พื้นที่ ' + esc(j.area) + ' ตร.ม.' : ''}${j.chemical ? ' • น้ำยา ' + esc(j.chemical) : ''}<br>ลงหน้างานวันที่ ${longDate(sd)}${j.serviceTime ? ' เวลา ' + esc(j.serviceTime) + ' น.' : ''} (งานเลขที่ ${esc(j.no)})</div></td><td class="r">${money2(J.price(j))}</td></tr>`;
  const custMeta = label => `<div class="meta"><b>${label}</b><span>${esc(c.name)}</span><b>ที่อยู่</b><span>${esc(c.address) || '-'}</span><b>โทรศัพท์</b><span>${esc(c.phone) || '-'}</span></div>`;
  let body = '', title = '';
  if (kind === 'quote') {
    title = 'ใบเสนอราคา';
    const until = addDays(t, +shop.quoteValidDays || 30);
    body = docHead('เลขที่ <b>Q' + compact(sd) + '-' + esc(j.no) + '</b>', 'วันที่ ' + longDate(t)) + `<h1>ใบเสนอราคา</h1>${custMeta('เสนอต่อ')}
    <table><tr><th style="width:60px">ลำดับ</th><th>รายการ</th><th style="width:150px">จำนวนเงิน (บาท)</th></tr>${itemRow}
    <tr class="tot"><td colspan="2" class="r">(${bahtText(J.price(j))}) &nbsp; รวมเป็นเงิน</td><td class="r">${money2(J.price(j))}</td></tr></table>
    <h3 style="margin:18px 0 4px">เงื่อนไข</h3><ol><li>ใบเสนอราคานี้ยืนราคา ${shop.quoteValidDays} วัน (ถึงวันที่ ${longDate(until)})</li><li>รับประกันผลงาน ${shop.warrantyMonths} เดือน นับจากวันที่ลงหน้างาน พร้อมนัดตรวจซ้ำ${J.every(j) > 0 ? 'ทุก ' + J.every(j) + ' เดือน' : J.every(j) === 0 ? ' (ไม่มี)' : 'ทุก ' + shop.inspectionMonths + ' เดือน'}</li><li>เมื่อตกลงใช้บริการ ทางร้านจะออกสัญญาบริการให้ลงนามก่อนเริ่มงาน</li></ol>
    ${j.remark ? `<h3 style="margin:14px 0 4px">รายละเอียดหน้างาน</h3><p>${esc(j.remark).replace(/\n/g, '<br>')}</p>` : ''}
    <div class="sig"><div>ลงชื่อ ..................................... ผู้เสนอราคา<br>( ${esc(shop.name)} )<br>วันที่ ......../......../........</div><div>ลงชื่อ ..................................... ผู้อนุมัติ / ลูกค้า<br>( ${esc(c.name)} )<br>วันที่ ......../......../........</div></div>`;
  } else if (kind === 'contract') {
    title = 'สัญญาบริการ';
    const vars = docVars(j, c), terms = String(shop.terms || DEFAULT_TERMS.join('\n\n')).split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).map(s => s.replace(/\{[^}]+\}/g, m => vars[m] ?? m));
    body = docHead('เลขที่สัญญา <b>C' + compact(sd) + '-' + esc(j.no) + '</b>', '') + `<h1>สัญญาบริการกำจัดและป้องกันปลวก</h1><div class="r small">ทำที่ ${esc(shop.name)} &nbsp; วันที่ ${longDate(t)}</div>
    <p style="text-indent:2em">สัญญาฉบับนี้ทำขึ้นระหว่าง ${esc(shop.name)}${shop.address ? ' ที่อยู่ ' + esc(shop.address) : ''}${shop.phone ? ' โทรศัพท์ ' + esc(shop.phone) : ''} ซึ่งต่อไปในสัญญานี้เรียกว่า "ผู้ให้บริการ" ฝ่ายหนึ่ง กับ ${esc(c.name)}${c.address ? ' ที่อยู่ ' + esc(c.address) : ''}${c.phone ? ' โทรศัพท์ ' + esc(c.phone) : ''} ซึ่งต่อไปในสัญญานี้เรียกว่า "ผู้รับบริการ" อีกฝ่ายหนึ่ง ทั้งสองฝ่ายตกลงทำสัญญากันมีข้อความดังต่อไปนี้</p>
    ${terms.map((s, i) => `<p style="text-indent:2em">ข้อ ${i + 1}. ${esc(s)}</p>`).join('')}
    <p style="text-indent:2em">ทั้งสองฝ่ายได้อ่านและเข้าใจข้อความในสัญญานี้โดยตลอดแล้ว เห็นว่าถูกต้องตรงตามเจตนา จึงได้ลงลายมือชื่อไว้เป็นสำคัญต่อหน้าพยาน</p>
    <div class="sig"><div>ลงชื่อ ..................................... ผู้ให้บริการ<br>( ${esc(shop.name)} )<br>วันที่ ......../......../........</div><div>ลงชื่อ ..................................... ผู้รับบริการ<br>( ${esc(c.name)} )<br>วันที่ ......../......../........</div>
    <div>ลงชื่อ ..................................... พยาน<br>( ${esc(j.technician) || '.....................................'} )<br>วันที่ ......../......../........</div><div>ลงชื่อ ..................................... พยาน<br>( ..................................... )<br>วันที่ ......../......../........</div></div>`;
  } else if (kind === 'receipt') {
    title = 'ใบเสร็จรับเงิน';
    const pd = j.paymentDate || today();
    body = docHead('เลขที่ <b>R' + compact(pd) + '-' + esc(j.no) + '</b>', 'วันที่ ' + longDate(pd)) + `<h1>ใบเสร็จรับเงิน</h1>${custMeta('ได้รับเงินจาก')}
    <table><tr><th style="width:60px">ลำดับ</th><th>รายการ</th><th style="width:150px">จำนวนเงิน (บาท)</th></tr>${itemRow.replace(money2(J.price(j)), money2(J.price(j)))}
    <tr class="tot"><td colspan="2" class="r">(${bahtText(J.paid(j))}) &nbsp; รับเงินจำนวน</td><td class="r">${money2(J.paid(j))}</td></tr></table>
    <p>ชำระเงินเมื่อวันที่ ${longDate(pd)}${j.paymentMethod ? ' &nbsp; โดย ' + esc(j.paymentMethod) : ''}<br>${J.balance(j) > 0 ? '<b style="color:#C62828">คงเหลือค้างชำระ ' + money2(J.balance(j)) + ' บาท</b>' : '<b style="color:#2E7D32">ชำระครบถ้วนแล้ว</b>'}</p>
    <div class="sig"><div></div><div>ลงชื่อ ..................................... ผู้รับเงิน<br>( ${esc(shop.name)} )<br>วันที่ ......../......../........</div></div><p class="c small" style="margin-top:50px">ขอบคุณที่ใช้บริการ ${esc(shop.name)}</p>`;
  } else {
    title = 'รายงานผลการปฏิบัติงาน';
    const nx = J.currentCheck(j), all = J.checkDates(j);
    body = docHead('งานเลขที่ <b>' + esc(j.no) + '</b>', 'วันที่ ' + longDate(t)) + `<h1>รายงานผลการปฏิบัติงานกำจัดปลวก</h1>
    <table><tr><td style="width:18%"><b>ลูกค้า</b></td><td>${esc(c.name)}${c.phone ? ' โทร ' + esc(c.phone) : ''}</td><td style="width:18%"><b>วันที่ลงหน้างาน</b></td><td>${j.serviceDate ? longDate(j.serviceDate) + (j.serviceTime ? ' เวลา ' + esc(j.serviceTime) + ' น.' : '') : '-'}</td></tr>
    <tr><td><b>ที่อยู่</b></td><td colspan="3">${esc(c.address) || '-'}</td></tr>
    <tr><td><b>ประเภทงาน</b></td><td>${esc(J.type(j))}${j.area ? ' (' + esc(j.area) + ' ตร.ม.)' : ''}</td><td><b>ช่าง</b></td><td>${esc(j.technician) || '-'}</td></tr>
    <tr><td><b>น้ำยาที่ใช้</b></td><td>${esc(j.chemical) || '-'}</td><td><b>นัดตรวจซ้ำ</b></td><td>${nx ? longDate(nx) + (J.checkTimeOf(j, nx) ? ' เวลา ' + esc(J.checkTimeOf(j, nx)) + ' น.' : '') + (J.every(j) > 0 ? ' (' + J.everyText(j) + ')' : '') : '-'}</td></tr></table>
    ${all.length > 1 ? `<h3 style="margin:16px 0 4px">กำหนดการตรวจซ้ำ</h3><table><tr><th>ครั้งที่</th><th>วันที่</th><th>เวลา</th></tr>${all.map((d, k) => `<tr><td class="c">${k + 1}</td><td class="c">${longDate(d)}</td><td class="c">${esc(J.checkTimeOf(j, d)) || '-'}</td></tr>`).join('')}</table>` : ''}
    ${j.remark ? `<h3 style="margin:16px 0 4px">หมายเหตุ</h3><p>${esc(j.remark).replace(/\n/g, '<br>')}</p>` : ''}
    <div class="sig"><div>ลงชื่อ ..................................... ช่างผู้ปฏิบัติงาน<br>( ${esc(j.technician) || '.....................................'} )</div><div>ลงชื่อ ..................................... ผู้รับบริการ<br>( ${esc(c.name)} )</div></div>`;
  }
  const w = window.open('', '_blank');
  if (!w) { showError('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณาอนุญาตป๊อปอัปสำหรับเว็บนี้'); return; }
  w.document.write(`<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>${title}_${esc(c.name)}_${esc(j.no)}</title><link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap" rel="stylesheet"><style>${DOC_CSS}</style></head><body><button class="noprint" onclick="print()" style="padding:8px 16px;font-size:15px">🖨️ พิมพ์ / บันทึก PDF</button>${body}<script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);
  w.document.close();
}

/* ===================== ข้อมูลร้าน / นำเข้า-ส่งออก ===================== */
function exportData() {
  const stamp = today().split('/').reverse().join('');
  download('customers.csv', toCSV(C_HEADERS, customers.slice().sort((a, b) => a.code.localeCompare(b.code)).map(c => C_FIELDS.map(k => c[k] || ''))));
  setTimeout(() => download('jobs.csv', toCSV(J_HEADERS, jobs.slice().sort((a, b) => a.no.localeCompare(b.no)).map(j => J_FIELDS.map(k => j[k] || '')))), 400);
  toast('ดาวน์โหลด customers.csv และ jobs.csv แล้ว (' + stamp + ') — ใช้กับโปรแกรมบนเครื่องได้เลย');
}
function readCsvFile(file, headers, fields) {
  return file.text().then(t => {
    const rows = parseCSV(t).filter(r => r.some(x => String(x).trim()));
    if (!rows.length) return [];
    const head = rows[0].map(h => h.trim()), idx = headers.map(h => head.indexOf(h));
    if (idx[0] < 0) throw new Error('ไฟล์ ' + file.name + ' ไม่ใช่รูปแบบที่ถูกต้อง (ไม่พบคอลัมน์ "' + headers[0] + '")');
    return rows.slice(1).map(r => Object.fromEntries(fields.map((f, i) => [f, idx[i] >= 0 ? String(r[idx[i]] ?? '').trim() : ''])));
  });
}
function openShop() {
  const s = {...shop};
  const d = dialog(`<div class="hd"><h2>ข้อมูลร้าน และการตั้งค่า</h2><div class="mut">${Store.mode === 'firebase' ? 'ล็อกอินเป็น ' + esc(user?.email || '') + ' • ข้อมูลเก็บบน Firebase' : 'โหมดทดลอง • ข้อมูลเก็บในเบราว์เซอร์นี้'}</div></div>
  <div class="bd"><div class="cols"><div>
    <div class="sec">🏠 ข้อมูลร้าน (แสดงบนเอกสาร)</div>
    <div class="f"><label>ชื่อร้าน</label><input id="sn" value="${esc(s.name)}"></div>
    <div class="f"><label>ที่อยู่</label><textarea id="sa">${esc(s.address)}</textarea></div>
    <div class="pair"><div class="f"><label>เบอร์โทร</label><input id="sp" value="${esc(s.phone)}"></div><div class="f"><label>เลขประจำตัวผู้เสียภาษี</label><input id="st" value="${esc(s.taxId)}"></div></div>
    <div class="sec">⚙️ การตั้งค่า</div>
    <div class="pair"><div class="f"><label>รับประกัน (เดือน)</label><input id="sw" type="number" min="0" value="${esc(s.warrantyMonths)}"></div><div class="f"><label>รอบตรวจซ้ำเริ่มต้น (เดือน)</label><input id="si" type="number" min="1" value="${esc(s.inspectionMonths)}"></div></div>
    <div class="pair"><div class="f"><label>เตือนล่วงหน้า (วัน)</label><input id="sr" type="number" min="0" value="${esc(s.reminderDays)}"></div><div class="f"><label>ใบเสนอราคายืนราคา (วัน)</label><input id="sq" type="number" min="1" value="${esc(s.quoteValidDays)}"></div></div>
  </div><div>
    <div class="sec">📜 เงื่อนไขในสัญญา</div>
    <div class="f"><textarea id="sterms" style="min-height:220px">${esc(s.terms)}</textarea><div class="note">แต่ละข้อคั่นด้วยบรรทัดว่าง • ตัวแปร: {รายละเอียดงาน} {วันที่ลงหน้างาน} {ค่าบริการ} {ค่าบริการตัวอักษร} {การชำระแล้ว} {ประกันเดือน} {ตรวจซ้ำเดือน} {ชื่อร้าน} {ชื่อลูกค้า}</div></div>
    <div class="sec">🖼️ โลโก้ประจำร้าน</div>
    <div class="pair"><div class="f"><label>บนหัวเว็บ (สี)</label><div class="logobox" id="blApp"><img src="${esc(appLogo())}" alt=""></div><div class="line"><button class="btn sm" id="blAppUp">เปลี่ยนรูป</button>${brand.appLogo ? '<button class="btn sm" id="blAppRe">ใช้แบบเดิม</button>' : ''}</div></div>
      <div class="f"><label>บนเอกสาร (ขาวดำ)</label><div class="logobox" id="blDoc"><img src="${esc(docLogo())}" alt=""></div><div class="line"><button class="btn sm" id="blDocUp">เปลี่ยนรูป</button>${brand.docLogo ? '<button class="btn sm" id="blDocRe">ใช้แบบเดิม</button>' : ''}</div></div></div>
    <div class="sec">👥 ผู้ใช้ระบบ และรูปโปรไฟล์</div>
    <div id="sacc"></div>
    ${Store.mode === 'firebase' ? '<button class="btn sm" id="saccAdd">＋ เพิ่มอีเมล</button><div class="note" style="margin-top:6px">แตะรูปเพื่อเปลี่ยนรูปโปรไฟล์ของอีเมลนั้น • เจ้าของ 3 อีเมลในกฎ Firestore เข้าได้เสมอ</div>' : '<div class="note">ใช้ได้เมื่อเชื่อม Firebase แล้ว</div>'}
    <div class="sec">🔄 ข้อมูลกับโปรแกรมบนเครื่อง</div>
    <div class="note" style="margin-bottom:8px">ใช้ไฟล์ customers.csv และ jobs.csv รูปแบบเดียวกับโปรแกรมบนเครื่อง (ในโฟลเดอร์ X_Termite_treatment)</div>
    <div class="line" style="flex-wrap:wrap"><button class="btn" id="simp">⬆ นำเข้า CSV...</button><button class="btn" id="sexp">⬇ ส่งออก CSV</button>${Store.mode === 'firebase' ? '<button class="btn r" id="sout">ออกจากระบบ</button>' : ''}</div>
    <input type="file" id="sfile" accept=".csv" multiple hidden>
  </div></div></div>
  <div class="ft"><span class="err" id="serr"></span><button class="btn" id="sc">ยกเลิก</button><button class="btn p" id="ss">✔ บันทึก</button></div>`);
  const el = d.el, g = id => $('#' + id, el);
  g('sc').onclick = d.close;
  // โลโก้
  const logoUp = async (key, opts) => { try { const img = await pickImage(opts); await Store.putBrand({...brand, [key]: img}); toast('เปลี่ยนโลโก้แล้ว'); d.close(); afterWrite(); openShop(); } catch (e) { g('serr').textContent = e.message; } };
  const logoRe = async key => { const b = {...brand}; delete b[key]; await Store.putBrand(b); d.close(); afterWrite(); openShop(); };
  g('blAppUp').onclick = () => logoUp('appLogo', {max: 480, png: true});
  g('blDocUp').onclick = () => logoUp('docLogo', {max: 600, png: true});
  if (g('blAppRe')) g('blAppRe').onclick = () => logoRe('appLogo');
  if (g('blDocRe')) g('blDocRe').onclick = () => logoRe('docLogo');
  // รายชื่อผู้ใช้
  const owners = ['peetmaker10220@gmail.com', 'peetmaker3627@gmail.com', 'sittichaik0@gmail.com'];
  let accRows = [...new Set([...owners, ...(access || [])])];
  const drawAcc = () => {
    g('sacc').innerHTML = (Store.mode === 'firebase' ? accRows : []).map((em, i) => `<div class="urow"><button class="uph" data-uph="${i}" title="เปลี่ยนรูปโปรไฟล์">${avatarHTML(em, 36)}</button>
      <div style="flex:1;min-width:0"><input data-uem="${i}" value="${esc(em)}" ${owners.includes(em) ? 'disabled' : ''} placeholder="อีเมล Google"><input data-unm="${i}" value="${esc((profiles[em] || {}).name || '')}" placeholder="ชื่อที่แสดง (ไม่บังคับ)" style="margin-top:4px"></div>
      ${owners.includes(em) ? '<span class="pill g">เจ้าของ</span>' : `<button class="btn sm r" data-udel="${i}">ลบ</button>`}</div>`).join('');
    $$('[data-uph]', el).forEach(b => b.onclick = async () => { readAcc(); const em = accRows[+b.dataset.uph].trim().toLowerCase(); if (!em) return; const ph = await changePhoto(em); if (ph) drawAcc(); });
    $$('[data-udel]', el).forEach(b => b.onclick = () => { readAcc(); accRows.splice(+b.dataset.udel, 1); drawAcc(); });
  };
  const readAcc = () => { $$('[data-uem]', el).forEach(i => accRows[+i.dataset.uem] = i.value.trim().toLowerCase()); };
  drawAcc();
  if (g('saccAdd')) g('saccAdd').onclick = () => { readAcc(); accRows.push(''); drawAcc(); const ins = $$('[data-uem]', el); ins[ins.length - 1].focus(); };
  g('sexp').onclick = exportData;
  if (g('sout')) g('sout').onclick = () => firebase.auth().signOut().then(() => location.reload());
  g('simp').onclick = () => g('sfile').click();
  g('sfile').onchange = async e => {
    const files = [...e.target.files]; e.target.value = '';
    try {
      let cs = null, js = null;
      for (const f of files) {
        const head = parseCSV((await f.text()).slice(0, 2000))[0] || [];
        if (head.map(h => h.replace('\uFEFF', '').trim()).includes('เลขงาน')) js = await readCsvFile(f, J_HEADERS, J_FIELDS);
        else if (head.map(h => h.replace('\uFEFF', '').trim()).includes('รหัส')) cs = await readCsvFile(f, C_HEADERS, C_FIELDS);
        else throw new Error('ไม่รู้จักไฟล์ ' + f.name);
      }
      if (!cs && !js) return;
      const replace = confirmBox(`พบ ลูกค้า ${cs ? cs.length : 0} ราย และ งาน ${js ? js.length : 0} งาน\n\nกด OK = แทนที่ข้อมูลเดิมทั้งหมดบนเว็บด้วยไฟล์นี้\nกด Cancel = รวมกับข้อมูลเดิม (รหัสซ้ำจะถูกเขียนทับ)`);
      g('simp').disabled = true; g('simp').textContent = 'กำลังนำเข้า...';
      await Store.bulk(cs || (replace ? customers : []), js || (replace ? jobs : []), replace);
      toast('นำเข้าข้อมูลแล้ว'); d.close(); afterWrite();
    } catch (err) { g('serr').textContent = err.message; g('simp').disabled = false; g('simp').textContent = '⬆ นำเข้า CSV...'; }
  };
  g('ss').onclick = async () => {
    const n = (id, min) => { const v = parseInt(g(id).value, 10); return isNaN(v) ? min : Math.max(min, v); };
    const ns = {name: g('sn').value.trim() || 'X ฉีดปลวก', address: g('sa').value.trim(), phone: g('sp').value.trim(), taxId: g('st').value.trim(),
      warrantyMonths: n('sw', 0), inspectionMonths: n('si', 1), reminderDays: n('sr', 0), quoteValidDays: n('sq', 1), terms: g('sterms').value.trim() || DEFAULT_TERMS.join('\n\n')};
    try {
      if (Store.mode === 'firebase') {
        readAcc();
        const list = [...new Set(accRows.map(x => x.trim().toLowerCase()).filter(Boolean))];
        const bad = list.find(x => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
        if (bad) throw new Error('อีเมลไม่ถูกต้อง: ' + bad);
        for (const i of $$('[data-unm]', el)) { const em = accRows[+i.dataset.unm]; if (!em || !list.includes(em)) continue; const nm = i.value.trim(), cur = profiles[em] || {}; if ((cur.name || '') !== nm) await Store.putProfile(em, {...cur, name: nm}); }
        await Store.db.collection('meta').doc('access').set({emails: list, updatedAt: new Date().toISOString(), updatedBy: user.email});
        access = list;
      }
      await Store.putShop(ns); d.close(); toast('บันทึกข้อมูลร้านแล้ว'); afterWrite(); } catch (e) { g('serr').textContent = e.message; }
  };
}

/* ===================== เริ่มต้น ===================== */
function bindGlobal() {
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) { tab = b.dataset.tab; render(); } });
  $('#shopBtn').onclick = openShop;
  $('#avatar').onclick = e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); profileMenu(r.right - 240, r.bottom + 6); };
  $('#cards').addEventListener('click', e => {
    const c = e.target.closest('[data-go]'); if (!c) return;
    const k = c.dataset.go;
    if (k === 'cust') tab = 'cust'; else { tab = 'jobs'; Object.assign(view.jobs, {status: k, q: '', page: 0}); }
    render();
  });
  $('#content').addEventListener('click', e => {
    const pg = e.target.closest('[data-pg]'); if (pg) { view[pg.dataset.pg].page = +pg.dataset.p; render(); scrollTo(0, 0); return; }
    const jm = e.target.closest('[data-jmenu]'); if (jm) { e.stopPropagation(); const r = jm.getBoundingClientRect(); jobMenu(jobs.find(j => j.no === jm.dataset.jmenu), r.left - 180, r.bottom + 4); return; }
    const cm = e.target.closest('[data-cmenu]'); if (cm) { e.stopPropagation(); const r = cm.getBoundingClientRect(); custMenu(customers.find(c => c.code === cm.dataset.cmenu), r.left - 180, r.bottom + 4); return; }
    const jr = e.target.closest('[data-job]'); if (jr) { openJob(jobs.find(j => j.no === jr.dataset.job)); return; }
    const cr = e.target.closest('[data-cust]'); if (cr) { openCustomer(customers.find(c => c.code === cr.dataset.cust)); return; }
    const ch = e.target.closest('.chip'); if (ch) { e.stopPropagation(); const list = calChips.get(ch.dataset.day) || []; chipMenu(list[+ch.dataset.ci], e.clientX, e.clientY); return; }
    const mo = e.target.closest('[data-more]'); if (mo) { e.stopPropagation(); const list = calChips.get(mo.dataset.more) || []; menu(e.clientX, e.clientY, [{head: mo.dataset.more}, ...list.map(c => [c.text + '  (' + c.tip + ')', () => chipMenu(c, e.clientX, e.clientY)])]); }
  });
  $('#content').addEventListener('contextmenu', e => {
    const jr = e.target.closest('[data-job]'); if (jr) { e.preventDefault(); jobMenu(jobs.find(j => j.no === jr.dataset.job), e.clientX, e.clientY); return; }
    const cr = e.target.closest('[data-cust]'); if (cr) { e.preventDefault(); custMenu(customers.find(c => c.code === cr.dataset.cust), e.clientX, e.clientY); return; }
    const ch = e.target.closest('.chip'); if (ch) { e.preventDefault(); chipMenu((calChips.get(ch.dataset.day) || [])[+ch.dataset.ci], e.clientX, e.clientY); }
  });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (tab === 'cal') render(); }, 200); });
}
function startApp() {
  $('#login').classList.add('hidden'); $('#app').classList.remove('hidden');
  bindGlobal();
  let rt = 0;
  Store.init(() => { clearTimeout(rt); rt = setTimeout(render, 30); });
}
function boot() {
  if (!FIREBASE_CONFIG) { startApp(); return; }
  firebase.initializeApp(FIREBASE_CONFIG);
  firebase.auth().onAuthStateChanged(u => {
    if (u) { user = u; startApp(); }
    else { $('#login').classList.remove('hidden'); $('#app').classList.add('hidden'); }
  });
  $('#gsign').onclick = () => firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e => { $('#lerr').textContent = 'ล็อกอินไม่สำเร็จ: ' + e.message; });
}
boot();
