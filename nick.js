// NICK CHUNG CỦA QUÁN: một nick giữ bài chơi của mọi game trên cùng địa chỉ này.
// Game gắn: <script src="/nick.js" data-game="ma-game"></script> ở đầu trang, rồi chờ self.QUAN?.xong trước khi chạy mã game. File này hỏng hay mất mạng thì game vẫn chạy như không có nick.
// Thêm game mới: thêm một dòng vào GAME. khoa = các ngăn lưu của game; co = đã có bài thật chưa; ke = kể bài bằng một câu ngắn; tenSan = điền sẵn tên nick cho người mới.
(() => {
  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, ghi = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } }, jd = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const dem = (a) => Object.values(a || {}).filter(Boolean).length, met = (n) => Math.round(n).toLocaleString('vi-VN') + ' m';
  const GAME = {
    'can-nui': { khoa: ['can-nui'], co: (b) => { const d = jd(b['can-nui']); return !!d && (d.cao > 0 || d.cao2 > 0 || d.xongLan > 0 || d.xongLan2 > 0 || d.leo?.chuong >= 0 || d.leo2?.chuong >= 0); },
      ke: (b) => { const d = jd(b['can-nui']) || {}; return d.xongLan2 > 0 ? 'Đã lên đỉnh núi 2' : d.xongLan > 0 ? 'Đã lên đỉnh núi 1' + (d.cao2 > 0 ? ', núi 2 tới ' + met(d.cao2) : '') : d.cao > 0 ? 'Leo cao nhất ' + met(d.cao) : 'Đang leo dở'; }, tenSan: (n) => ({ 'can-nui': JSON.stringify({ v: 1, ten: n }) }) },
    'duong-ve-lang': { khoa: ['duong-ve-lang', 'duong-ve-lang-ten'], co: (b) => { const d = jd(b['duong-ve-lang']); return !!d && !!d.gap && (d.luc > 20 || dem(d.gap) > 0 || dem(d.ngoc) > 0); },
      ke: (b) => { const d = jd(b['duong-ve-lang']) || {}, n = dem(d.ngoc); return n ? `Đã lấy ${n} viên ngọc` : 'Đang đi tìm viên ngọc đầu'; }, tenSan: (n) => ({ 'duong-ve-lang-ten': JSON.stringify({ ten: n }) }) },
    'vua-co': { khoa: ['co-linh-tinh-van-1', 'co-linh-tinh-the-1'], co: (b) => !!b['co-linh-tinh-van-1'] || (jd(b['co-linh-tinh-the-1']) || []).length > 0,
      ke: (b) => { const n = (jd(b['co-linh-tinh-the-1']) || []).length; return [b['co-linh-tinh-van-1'] && 'Còn ván đang đánh dở', n && `${b['co-linh-tinh-van-1'] ? 'đã' : 'Đã'} giải ${n} thế cờ`].filter(Boolean).join(', '); } },
  };
  const MAY = self.__QUAN_MAY || 'https://quan-dien-tu.choi-co-vua.workers.dev', K = 'quan-nick', KM = 'quan-moc', KC = (n, g) => 'quan-cat:' + n + ':' + g, game = document.currentScript?.dataset.game || '';
  const gon = (t) => String(t || '').normalize('NFC').replace(/\s+/g, ' ').trim(), nho = (t) => gon(t).toLowerCase(), G = GAME[game];
  let toi = jd(doc(K)), ai = doc('quan-may'), stt = 0; if (!ai) ghi('quan-may', (ai = Array.from(crypto.getRandomValues(new Uint8Array(9)), (x) => x.toString(36)).join('')));
  const bam = (o) => { const s = JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]])); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length; };
  const gomBai = (g) => { const o = {}; for (const k of GAME[g].khoa) { const v = doc(k); if (v !== null) o[k] = v; } return o; }, datBai = (g, o) => { for (const k of GAME[g].khoa) ghi(k, typeof o[k] === 'string' ? o[k] : null); };
  const moc = (g) => (jd(doc(KM)) || {})[g] || null, datMoc = (g, m) => { const o = jd(doc(KM)) || {}; if (m) o[g] = m; else delete o[g]; ghi(KM, JSON.stringify(o)); };
  async function goi(viec, d, { cho = 8000, vot = false } = {}) {
    const h = new AbortController(), t = setTimeout(() => h.abort(), cho); try { const r = await fetch(MAY + '/' + viec, { method: 'POST', body: JSON.stringify(d), signal: h.signal, keepalive: vot }); return await r.json(); } catch { return { loi: 'mang' }; } finally { clearTimeout(t); } }
  const cua = (d) => ({ ten: toi.ten, the: toi.the, ...d });
  // cất bài của nick cũ sang một bên rồi dọn chỗ, người sau vào nick khác không dính bài của người trước
  function catDi(g, chu) { const b = gomBai(g), m = moc(g); if (Object.keys(b).length && !(m && m.nick === chu && m.bam === bam(b)) && GAME[g].co(b)) if (!ghi(KC(chu, g), JSON.stringify({ b, m }))) return false; datBai(g, {}); datMoc(g, null); return true; }
  function quenNick() { const n = toi && nho(toi.ten); toi = null; ghi(K, null); if (n) for (const g in GAME) if (moc(g)?.nick === n) catDi(g, n); }
  async function gui(g, { de = 0, vot = false } = {}) {
    if (!toi) return { loi: 'the' }; const b = gomBai(g), n = nho(toi.ten), m = moc(g); stt = Math.max(Date.now(), stt + 1); const h = bam(b), s = stt, r = await goi('luu', cua({ game: g, so: m?.so || 0, ai, stt: s, dl: b, de, giu: GAME[g].co(b) ? 0 : 1 }), { vot: vot && JSON.stringify(b).length < 50000 });
    if (r.so && !r.cham && toi && nho(toi.ten) === n) datMoc(g, { nick: n, so: r.so, bam: h }); return r;
  }
  const khac = (g) => { const m = moc(g); return bam(gomBai(g)) !== m?.bam; };
  const cuTruoc = (l) => { const p = Math.round((Date.now() - l) / 60000); return p < 1 ? 'vừa xong' : p < 60 ? p + ' phút trước' : p < 1440 ? Math.round(p / 60) + ' tiếng trước' : Math.round(p / 1440) + ' ngày trước'; };
  // hai máy có hai bài khác nhau: để người chơi chọn, bài không chọn vẫn được cất trên máy chủ
  function hoi(g, xa) {
    return new Promise((xong) => {
      try { document.exitPointerLock?.(); } catch {} const c = document.createElement('div'), o = c.attachShadow({ mode: 'open' }); c.id = 'quan-hoi';
      o.innerHTML = `<style>:host{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#0d2b2ad9;padding:14px;overflow:auto;cursor:auto}section{background:#fff3cf;color:#4a1c10;width:min(560px,100%);box-sizing:border-box;padding:20px 22px 22px;font:500 17px/1.35 Signika,system-ui,sans-serif;border-top:10px solid #c3271f}h2{font-size:22px;line-height:1.2;margin:0 0 6px}p{margin:0 0 14px}div{display:flex;flex-wrap:wrap;gap:12px}button{flex:1 1 210px;font:inherit;text-align:left;color:#fff;background:#1f6563;border:0;padding:13px 15px;min-height:88px;cursor:pointer}button+button{background:#8e2f22}button b{display:block;font-size:19px}button:focus-visible{outline:4px solid #e39a00;outline-offset:2px}button:active{transform:translateY(2px)}@media(max-height:420px){section{padding:12px 18px}p{margin-bottom:8px}button{min-height:70px;padding:9px 14px}}</style><section role="alertdialog" aria-modal="true" aria-labelledby="t"><h2 id="t"></h2><p>Chọn bài để chơi tiếp. Bài kia vẫn được cất lại.</p><div><button id="a"><b>Bài trong nick</b><span></span></button><button id="b"><b>Bài trên máy này</b><span></span></button></div></section>`;
      const q = (s) => o.querySelector(s), nay = gomBai(g); q('h2').textContent = `Nick ${toi.ten} đang có hai bài khác nhau`; q('#a span').textContent = `${GAME[g].ke(xa.dl)}. Lưu ${cuTruoc(xa.luc)}.`; q('#b span').textContent = GAME[g].ke(nay) + '.';
      for (const e of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel']) c.addEventListener(e, (x) => x.stopPropagation());
      const het = (k) => { c.remove(); xong(k); }; q('#a').onclick = () => het('nick'); q('#b').onclick = () => het('may'); (document.body || document.documentElement).append(c); q('#a').focus();
    });
  }
  const laTrang = (g) => { try { if (sessionStorage.getItem('quan-lay') === g) { sessionStorage.removeItem('quan-lay'); return true; } } catch {} return false; };
  const catLen = (g) => goi('luu', cua({ game: g, so: 0, ai, stt: Date.now(), dl: gomBai(g), cat: 1 }));
  // im: chỉ làm phần chắc chắn, gặp hai bài khác nhau thì để đó cho lúc mở game mới hỏi
  async function dongBo(g, { im = false, cho = 4000, bai } = {}) {
    if (!toi) return 'khong'; const n = nho(toi.ten); let b = gomBai(g), m = moc(g);
    if (m && m.nick !== n) { if (!catDi(g, m.nick)) return 'day'; b = {}; m = null; }
    const c = jd(doc(KC(n, g))); if (c && !GAME[g].co(b)) { datBai(g, c.b); datMoc(g, c.m || null); ghi(KC(n, g), null); b = c.b; m = c.m || null; }
    let r = bai; if (r === undefined) { r = await goi('bai', cua({ game: g }), { cho }); if (r.loi === 'the') { quenNick(); return 'the'; } if (r.loi) return r.loi; r = r.bai[g]; }
    const co = GAME[g].co(b); b = gomBai(g); const h = bam(b), lay = () => { datBai(g, r.dl); datMoc(g, { nick: n, so: r.so, bam: bam(gomBai(g)) }); return 'lay'; };
    if (laTrang(g) && r) return lay();
    if (!r) { if (co) return (await gui(g)).loi || 'gui'; if (!im && GAME[g].tenSan && !Object.keys(b).length) { datBai(g, GAME[g].tenSan(toi.ten)); datMoc(g, { nick: n, so: 0, bam: bam(gomBai(g)) }); } return 'moi'; }
    if (h === bam(r.dl)) { datMoc(g, { nick: n, so: r.so, bam: h }); return 'y'; }
    if (!co && m && m.nick === n && m.so > 0 && r.so === m.so && h !== m.bam) return (await gui(g)).loi || 'gui'; // bấm chơi lại từ đầu, hoặc ván cờ vừa xong: xoá thật, không kéo bài cũ về
    if (!co) return lay(); if (m && m.nick === n && h === m.bam) return lay(); if ((m && m.nick === n && r.so === m.so) || r.ai === ai) return (await gui(g)).loi || 'gui';
    if (!GAME[g].co(r.dl)) return (await gui(g, { de: 1 })).loi || 'gui'; if (im) return 'lech';
    if ((await hoi(g, r)) === 'nick') { await catLen(g); return lay(); } return (await gui(g, { de: 1 })).loi || 'gui';
  }
  const layLai = () => { try { sessionStorage.setItem('quan-lay', game); } catch {} location.reload(); };
  // lúc đang chơi: có gì mới thì gửi, máy khác vừa ghi đè thì hỏi
  let ban = false, dangHoi = false, an = 0;
  async function canh(vot) {
    if (!toi || dangHoi || (ban && !vot)) return; const b = gomBai(game); if (!khac(game) || !(G.co(b) || moc(game)?.so > 0)) return; ban = true; const r = await gui(game, { vot }); ban = false;
    if (r.loi === 'the') { quenNick(); return; } if (r.loi === 'lech' && !dangHoi && !document.hidden) { dangHoi = true; if (r.bai && bam(r.bai.dl) !== bam(gomBai(game))) { if ((await hoi(game, r.bai)) === 'nick') { await catLen(game); return layLai(); } await gui(game, { de: 1 }); } dangHoi = false; }
  }
  async function ngoiLai() { if (!toi || dangHoi) return; const r = await goi('bai', cua({ game })), x = r.bai?.[game], m = moc(game); if (r.loi === 'the') return quenNick(); if (x && m && x.so !== m.so && x.ai !== ai && !khac(game)) layLai(); }
  function trongGame() {
    setInterval(canh, 30000); const roi = () => { an ||= Date.now(); canh(true); }; addEventListener('pagehide', roi);
    document.addEventListener('visibilitychange', () => { if (document.hidden) return roi(); const l = an ? Date.now() - an : 0; an = 0; if (l > 20000) ngoiLai(); else canh(); });
    const cu = Storage.prototype.setItem; let hen = 0; Storage.prototype.setItem = function (k, v) { cu.call(this, k, v); if (document.hidden && this === localStorage && G.khoa.includes(k) && !hen) hen = queueMicrotask(() => { hen = 0; canh(true); }) || 1; };
  }
  const maHoa = async (ten, mk) => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(mk.normalize('NFC')), 'PBKDF2', false, ['deriveBits']); return Array.from(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('quan-dien-tu:' + nho(ten)), iterations: 210000 }, k, 256)), (x) => x.toString(16).padStart(2, '0')).join(''); };
  async function cam(viec, ten, mk) { ten = gon(ten); const r = await goi(viec, { ten, mk: await maHoa(ten, mk) }, { cho: 15000 }); if (r.the) { toi = { ten: r.ten, the: r.the }; if (!ghi(K, JSON.stringify(toi))) return { loi: 'may' }; } return r; }
  self.QUAN = {
    get ten() { return toi?.ten || ''; }, xong: G && toi ? dongBo(game).catch(() => 'hong') : Promise.resolve('khong'), ke: (g, b) => (GAME[g]?.co(b) ? GAME[g].ke(b) : ''),
    vao: (t, m) => cam('vao', t, m), moi: (t, m) => cam('moi', t, m), coBaiKhach: () => Object.keys(GAME).some((g) => !moc(g) && GAME[g].co(gomBai(g))),
    async doiMk(cu, moi) { const r = await goi('doimk', cua({ cu: await maHoa(toi.ten, cu), mk: await maHoa(toi.ten, moi) }), { cho: 15000 }); if (r.the) { toi.the = r.the; ghi(K, JSON.stringify(toi)); } return r; },
    async hut() { if (!toi) return {}; const r = await goi('bai', cua({})); if (r.loi === 'the') { quenNick(); return r; } if (r.loi) return r; const kq = {}; for (const g in GAME) { await dongBo(g, { im: true, bai: r.bai[g] || null }); const b = gomBai(g); kq[g] = GAME[g].co(b) ? b : r.bai[g]?.dl || {}; } return { bai: kq }; },
    async ra() { if (!toi) return; for (const g in GAME) if (moc(g)?.nick === nho(toi.ten) && khac(g) && GAME[g].co(gomBai(g))) await gui(g); await goi('ra', cua({}), { cho: 4000 }); quenNick(); },
  };
  if (G) self.QUAN.xong.finally(trongGame);
})();
