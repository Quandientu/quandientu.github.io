// NICK CHUNG CỦA QUÁN: một nick giữ bài chơi của mọi game trên cùng địa chỉ này.
// Game gắn: <script src="/nick.js" data-game="ma-game"></script> ở đầu trang, rồi chờ self.QUAN?.xong trước khi chạy mã game. File này hỏng hay mất mạng thì game vẫn chạy như không có nick.
// CỔNG: chưa vào nick thì mở game nào cũng bị đưa ra quán (?vao=ma-game), vào nick xong quán đưa trở lại đúng game, giữ nguyên phần sau dấu # (phòng đấu của Vua Cờ).
// Thêm game mới: thêm một dòng vào GAME. khoa = các ngăn lưu của game; co = đã có bài thật chưa; ke = kể bài bằng một câu ngắn; tenSan = điền sẵn tên nick cho người mới.
(() => {
  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, ghi = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } }, jd = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const dem = (a) => Object.values(a || {}).filter(Boolean).length, met = (n) => Math.round(n).toLocaleString('vi-VN') + '\u00a0m';
  const GAME = {
    'can-nui': { khoa: ['can-nui'], co: (b) => { const d = jd(b['can-nui']); return !!d && (d.cao > 0 || d.cao2 > 0 || d.xongLan > 0 || d.xongLan2 > 0 || d.leo?.chuong >= 0 || d.leo2?.chuong >= 0); },
      ke: (b) => { const d = jd(b['can-nui']) || {}; return d.xongLan2 > 0 ? 'Đã lên đỉnh núi 2' : d.xongLan > 0 ? 'Đã lên đỉnh núi 1' + (d.cao2 > 0 ? ', núi 2 tới ' + met(d.cao2) : '') : d.cao > 0 ? 'Leo cao nhất ' + met(d.cao) : 'Đang leo dở'; }, tenSan: (n) => ({ 'can-nui': JSON.stringify({ v: 1, ten: n }) }) },
    'duong-ve-lang': { khoa: ['duong-ve-lang', 'duong-ve-lang-ten'], co: (b) => { const d = jd(b['duong-ve-lang']); return !!d && !!d.gap && (d.luc > 20 || dem(d.gap) > 0 || dem(d.ngoc) > 0); },
      ke: (b) => { const d = jd(b['duong-ve-lang']) || {}, n = dem(d.ngoc); return n ? `Đã lấy ${n} viên ngọc` : 'Đang đi tìm viên ngọc đầu'; }, tenSan: (n) => ({ 'duong-ve-lang-ten': JSON.stringify({ ten: n }) }) },
    'vua-co': { khoa: ['co-linh-tinh-van-1', 'co-linh-tinh-the-1'], co: (b) => !!b['co-linh-tinh-van-1'] || (jd(b['co-linh-tinh-the-1']) || []).length > 0,
      ke: (b) => { const n = (jd(b['co-linh-tinh-the-1']) || []).length; return [b['co-linh-tinh-van-1'] && 'Còn ván đang đánh dở', n && `${b['co-linh-tinh-van-1'] ? 'đã' : 'Đã'} giải ${n} thế\u00a0cờ`].filter(Boolean).join(', '); } },
  };
  const MAY = self.__QUAN_MAY || 'https://quan-dien-tu.choi-co-vua.workers.dev', K = 'quan-nick', KM = 'quan-moc', KC = (n, g) => 'quan-cat:' + n + ':' + g, game = document.currentScript?.dataset.game || '', GOC = new URL('.', document.currentScript?.src || location.href).href;
  const gon = (t) => String(t || '').normalize('NFC').replace(/\s+/g, ' ').trim(), nho = (t) => gon(t).toLowerCase(), G = GAME[game];
  let toi = jd(doc(K)), ai = doc('quan-may'), stt = 0; const daGui = new Set(); if (!ai) ghi('quan-may', (ai = Array.from(crypto.getRandomValues(new Uint8Array(9)), (x) => x.toString(36)).join('')));
  const bam = (o) => { const s = JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]])); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length; };
  const gomBai = (g) => { const o = {}; for (const k of GAME[g].khoa) { const v = doc(k); if (v !== null) o[k] = v; } return o; }, datBai = (g, o) => { for (const k of GAME[g].khoa) ghi(k, typeof o[k] === 'string' ? o[k] : null); };
  const moc = (g) => (jd(doc(KM)) || {})[g] || null, datMoc = (g, m) => { const o = jd(doc(KM)) || {}; if (m) o[g] = m; else delete o[g]; ghi(KM, JSON.stringify(o)); };
  async function goi(viec, d, { cho = 8000, vot = false } = {}) {
    const h = new AbortController(), t = setTimeout(() => h.abort(), cho); try { const r = await fetch(MAY + '/' + viec, { method: 'POST', body: JSON.stringify(d), signal: h.signal, keepalive: vot }); return await r.json(); } catch { return { loi: 'mang' }; } finally { clearTimeout(t); } }
  // ra cổng. Từ lúc này game không ghi được bài nữa, kẻo bài của nick vừa ra nằm lại trên máy rồi lẫn sang người sau
  let chan = false; const CHO = new Promise(() => {}), raCong = (vi) => { chan = true; location.replace(GOC + '?vao=' + game + (vi ? '&vi=' + vi : '') + location.hash); return CHO; };
  // link Vua Cờ cũ chuyển sang đây kèm bài cũ
  if (game === 'vua-co') { const m = location.hash.match(/&?cu=([^&]*)/); if (m) { try { // dữ liệu nằm trên link nên phải soi kỹ: thế đã giải thì gộp, ván dở chỉ nhận khi máy chưa có
      const [KV, KT] = G.khoa, d = jd(decodeURIComponent(m[1])) || {}, so = Number.isFinite, ban = (s) => !!s && Array.isArray(s.o) && s.o.length === 64 && s.o.every((q) => q === null || (q && so(q.ma) && (q.phe === 0 || q.phe === 1) && /^[RNBQKP]$/.test(q.loai))) && [0, 1].every((p) => s.o.filter((q) => q?.phe === p && q.loai === 'K').length === 1) && (s.luot === 0 || s.luot === 1) && so(s.quyen) && so(s.ep) && Array.isArray(s.nuoc) && s.nuoc.every(so);
      const v = jd(d[KV]), t = (x) => (Array.isArray(x) ? x.filter((f) => typeof f === 'string' && /^[\w/]{1,90}$/.test(f)).slice(0, 300) : []), cu = jd(doc(KT)), T = t(jd(d[KT]));
      if (T.length) ghi(KT, JSON.stringify([...new Set([...(Array.isArray(cu) ? cu : []), ...T])])); if (!doc(KV) && v && ban(v.s) && (v.ta === 0 || v.ta === 1) && so(v.muc) && Array.isArray(v.truoc) && v.truoc.length <= 80 && v.truoc.every((x) => ban(x?.s))) ghi(KV, d[KV]);
    } catch {} const h = location.hash.replace(m[0], ''); history.replaceState(null, '', location.pathname + location.search + (h.length > 1 ? h : '')); } }
  const cua = (d) => ({ ten: toi.ten, the: toi.the, ...d });
  // cất bài của nick cũ sang một bên rồi dọn chỗ, người sau vào nick khác không dính bài của người trước
  function catDi(g, chu) { const b = gomBai(g), m = moc(g); if (Object.keys(b).length && !(m && m.nick === chu && m.bam === bam(b)) && GAME[g].co(b)) if (!ghi(KC(chu, g), JSON.stringify({ b, m }))) return false; datBai(g, {}); datMoc(g, null); return true; }
  // máy chủ chối thẻ. Trả false khi thật ra tab khác vừa đổi mật khẩu hay vào nick: dùng thẻ mới, không xoá
  function theHong() {
    const t = jd(doc(K)); if (!toi) return true; if (!t || t.the === toi.the) { quenNick(); return true; }
    const cung = nho(t.ten) === nho(toi.ten); toi = t; if (!cung && game) { chan = true; location.reload(); } return false;
  }
  function quenNick() { const n = toi && nho(toi.ten); toi = null; ghi(K, null); if (n) for (const g in GAME) if (moc(g)?.nick === n || (!moc(g) && GAME[g].co(gomBai(g)))) catDi(g, n); }
  async function gui(g, { de = 0, vot = false } = {}) {
    if (!toi) return { loi: 'the' }; const b = gomBai(g), n = nho(toi.ten), m = moc(g); stt = Math.max(Date.now(), stt + 1); const h = bam(b), s = stt; daGui.add(s); let r = await goi('luu', cua({ game: g, so: m?.so || 0, ai, stt: s, dl: b, de, giu: GAME[g].co(b) ? 0 : 1 }), { vot: vot && JSON.stringify(b).length < 50000 });
    if (r.loi === 'lech' && r.bai?.ai === ai && daGui.has(r.bai.stt) && moc(g)?.nick !== n) { datMoc(g, { nick: n, so: r.bai.so, bam: bam(r.bai.dl) }); return gui(g, { de, vot }); } // lần gửi đầu tới nơi mà chưa kịp nghe trả lời
    if (r.so && !r.cham && toi && nho(toi.ten) === n) datMoc(g, { nick: n, so: r.so, bam: h }); return r;
  }
  const khac = (g) => { const m = moc(g); return bam(gomBai(g)) !== m?.bam; };
  const cuTruoc = (l) => { const p = Math.round((Date.now() - l) / 60000); return p < 1 ? 'vừa xong' : p < 60 ? p + ' phút trước' : p < 1440 ? Math.round(p / 60) + ' tiếng trước' : Math.round(p / 1440) + ' ngày trước'; };
  // hai máy có hai bài khác nhau: để người chơi chọn, bài không chọn vẫn được cất trên máy chủ
  function hoi(g, xa, mang) {
    return new Promise((xong) => {
      try { document.exitPointerLock?.(); } catch {} const c = document.createElement('div'), o = c.attachShadow({ mode: 'open' }); c.id = 'quan-hoi';
      o.innerHTML = `<style>:host{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#0b2423;padding:12px;overflow:auto;cursor:auto;box-sizing:border-box}section{--ke:#a9c3e6;width:min(680px,100%)}h2{color:#fff;font:400 25px/1.6 QuanVo,Signika,system-ui,sans-serif;margin:0 0 14px;text-align:left}div{display:flex;flex-wrap:wrap;gap:22px}button{position:relative;flex:1 1 250px;border:0;border-radius:0;text-align:left;color:#1d3a94;font:400 21px/40px QuanVo,Signika,system-ui,sans-serif;-webkit-text-stroke:.35px currentColor;min-height:176px;padding:14px 16px 14px 46px;cursor:pointer;transform:rotate(-1.4deg);will-change:transform;background:linear-gradient(90deg,transparent 33px,#e2675f 33px 34.5px,transparent 34.5px),repeating-linear-gradient(transparent 0 calc(40px/2 + 0.4850*21px + 4px),var(--ke) calc(40px/2 + 0.4850*21px + 4px + .5px) calc(40px/2 + 0.4850*21px + 4px + 1.4px),transparent calc(40px/2 + 0.4850*21px + 4px + 1.9px) 40px) 0 14px,#fbfaf2;box-shadow:3px 3px 0 #cfc8b0,-5px 0 0 #28497f;display:flex;flex-direction:column;justify-content:flex-start}button+button{transform:rotate(1.1deg)}b{font-weight:400;font-size:26px}button svg{position:absolute;left:32px;top:2px;width:calc(100% - 44px);height:62px;fill:none;stroke:#c4221c;stroke-width:3;stroke-linecap:round;opacity:0;overflow:visible}button:hover svg,button:focus-visible svg{opacity:1}button:focus{outline:0}button:active{transform:scale(.98)}@media(max-height:420px){h2{font-size:21px;margin-bottom:8px}button{min-height:138px}}@media(max-width:560px){button{flex-basis:100%;min-height:138px}}</style><section tabindex="-1" style="outline:0" role="alertdialog" aria-modal="true" aria-labelledby="t"><h2 id="t"></h2><div><button id="a"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M22 14C70-2 176 0 192 26 204 50 110 60 52 56 8 53-4 34 14 20 30 9 80 5 120 6" vector-effect="non-scaling-stroke"/></svg><b>Bài trong nick</b><span></span></button><button id="b"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M30 10C90-4 184 6 194 30 200 54 96 60 44 55 4 50-2 30 16 18 34 8 70 6 104 8" vector-effect="non-scaling-stroke"/></svg><b>Bài trên máy này</b><span></span></button></div></section>`;
      const q = (s) => o.querySelector(s), nay = gomBai(g); q('h2').textContent = `${toi.ten} có hai bài, chơi tiếp bài nào? Bài kia quán cất giùm, cần lấy lại thì nhắn chủ quán.`; if (mang) q('h2').textContent = `Mạng chậm, chưa lấy được bài của ${toi.ten}.`; try { new FontFace('QuanVo', `url(${GOC}chu-vo.woff2)`).load().then((f) => document.fonts.add(f)).catch(() => {}); } catch {} if (mang) { q('#a b').textContent = 'Thử lại'; q('#a span').textContent = 'Đợi mạng lấy bài về.'; q('#b b').textContent = 'Chơi tạm'; q('#b span').textContent = 'Bài cũ vẫn còn trong nick.'; } else { q('#a span').textContent = `${GAME[g].ke(xa.dl)}. Lưu ${cuTruoc(xa.luc).replace(/ /g, '\u00a0')}.`; q('#b span').textContent = GAME[g].ke(nay) + '.'; }
      for (const e of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel']) c.addEventListener(e, (x) => x.stopPropagation());
      const het = (k) => { c.remove(); xong(k); }; q('#a').onclick = () => het('nick'); q('#b').onclick = () => het('may'); (document.body || document.documentElement).append(c); q('section').focus(); // không đặt sẵn vào nút nào: đang chơi mà bấm phím cách thì không chọn nhầm
    });
  }
  const laTrang = (g) => { try { if (sessionStorage.getItem('quan-lay') === g) { sessionStorage.removeItem('quan-lay'); return true; } } catch {} return false; };
  const catLen = (g) => goi('luu', cua({ game: g, so: 0, ai, stt: Date.now(), dl: gomBai(g), cat: 1 }));
  // im: chỉ làm phần chắc chắn, gặp hai bài khác nhau thì để đó cho lúc mở game mới hỏi
  async function dongBo(g, { im = false, cho = 4000, bai } = {}) {
    if (!toi) return 'khong'; const n = nho(toi.ten); let b = gomBai(g), m = moc(g);
    if (m && m.nick !== n) { if (!catDi(g, m.nick)) return 'day'; b = {}; m = null; }
    const c = jd(doc(KC(n, g))); if (c && !GAME[g].co(b)) { datBai(g, c.b); datMoc(g, c.m || null); ghi(KC(n, g), null); b = c.b; m = c.m || null; }
    let r = bai; if (r === undefined) { r = await goi('bai', cua({ game: g }), { cho }); if (r.loi === 'the') return theHong() ? 'the' : chan ? CHO : dongBo(g, { im, cho }); if (r.loi) return r.loi; r = r.bai[g]; }
    const co = GAME[g].co(b); b = gomBai(g); const h = bam(b), lay = () => { datBai(g, r.dl); datMoc(g, { nick: n, so: r.so, bam: bam(gomBai(g)) }); return 'lay'; };
    if (laTrang(g) && r) return lay();
    if (!r) { if (co) return (await gui(g)).loi || 'gui'; if (!im && GAME[g].tenSan && !Object.keys(b).length) { datBai(g, GAME[g].tenSan(toi.ten)); datMoc(g, { nick: n, so: 0, bam: bam(gomBai(g)) }); } return 'moi'; }
    if (h === bam(r.dl)) { datMoc(g, { nick: n, so: r.so, bam: h }); return 'y'; }
    if (!co && m && m.nick === n && m.so > 0 && r.so === m.so && h !== m.bam) return (await gui(g)).loi || 'gui'; // bấm chơi lại từ đầu, hoặc ván cờ vừa xong: xoá thật, không kéo bài cũ về
    if (!co) return lay(); if (m && m.nick === n && h === m.bam) return lay(); if (m && m.nick === n && (r.so === m.so || r.ai === ai)) return (await gui(g)).loi || 'gui';
    if (!GAME[g].co(r.dl)) return (await gui(g, { de: 1 })).loi || 'gui'; if (im) return 'lech';
    if ((await hoi(g, r)) === 'nick') { await catLen(g); return lay(); } return (await gui(g, { de: 1 })).loi || 'gui';
  }
  // mở game: máy đã có bài thì chờ tối đa 4 giây rồi vào chơi luôn, gửi sau. Máy chưa có bài thì chờ lâu hơn và phải hỏi, không để người chơi tưởng mất bài
  async function moGame() {
    for (;;) { const n = toi && nho(toi.ten), co = G.co(gomBai(game)) && moc(game)?.nick === n, r = await dongBo(game, { cho: co ? 4000 : 9000 }); if (r !== 'mang' || co || !toi || G.co(gomBai(game))) return r; if ((await hoi(game, null, true)) === 'may') return r; }
  }
  const layLai = () => { try { sessionStorage.setItem('quan-lay', game); } catch {} location.reload(); };
  // lúc đang chơi: có gì mới thì gửi, máy khác vừa ghi đè thì hỏi
  let ban = false, dangHoi = false, an = 0;
  async function canh(vot) {
    if (!toi || chan || dangHoi || (ban && !vot)) return; const b = gomBai(game); if (!khac(game) || !(G.co(b) || moc(game)?.so > 0)) return; ban = true; const r = await gui(game, { vot }); ban = false;
    if (r.loi === 'the') return theHong() ? raCong('the') : canh(vot); if (r.loi === 'lech' && !dangHoi && !document.hidden) { dangHoi = true; if (r.bai && bam(r.bai.dl) !== bam(gomBai(game))) { if ((await hoi(game, r.bai)) === 'nick') { await catLen(game); return layLai(); } await gui(game, { de: 1 }); } dangHoi = false; }
  }
  async function ngoiLai() { if (!toi || dangHoi) return; const r = await goi('bai', cua({ game })), x = r.bai?.[game], m = moc(game); if (r.loi === 'the') return theHong() ? raCong('the') : canh(); if (x && m && x.so !== m.so && x.ai !== ai && !khac(game)) layLai(); }
  function trongGame() {
    setInterval(() => { xemNick(); canh(); }, 30000); const roi = () => { an ||= Date.now(); canh(true); }; addEventListener('pagehide', roi);
    document.addEventListener('visibilitychange', () => { if (document.hidden) return roi(); const l = an ? Date.now() - an : 0; an = 0; xemNick(); if (chan) return; if (l > 20000) ngoiLai(); else canh(); });
    // tab khác vừa ra nick hay đổi nick, hoặc bấm lùi về game sau khi đã ra nick
    const xemNick = () => { const t = jd(doc(K)); if (chan || (toi && t && nho(t.ten) === nho(toi.ten))) { if (t && toi) toi = t; return; } chan = true; toi = null; if (t) location.reload(); else raCong(); };
    addEventListener('storage', (e) => { if (e.key === K || e.key === null) xemNick(); }); addEventListener('pageshow', (e) => { if (e.persisted) xemNick(); });
    const cu = Storage.prototype.setItem; let hen = 0; Storage.prototype.setItem = function (k, v) { if (chan && this === localStorage && G.khoa.includes(k)) return; cu.call(this, k, v); if (document.hidden && this === localStorage && G.khoa.includes(k) && !hen) hen = queueMicrotask(() => { hen = 0; canh(true); }) || 1; };
  }
  const maHoa = async (ten, mk) => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(mk.normalize('NFC')), 'PBKDF2', false, ['deriveBits']); return Array.from(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('quan-dien-tu:' + nho(ten)), iterations: 210000 }, k, 256)), (x) => x.toString(16).padStart(2, '0')).join(''); };
  async function cam(viec, ten, mk) { ten = gon(ten); const r = await goi(viec, { ten, mk: await maHoa(ten, mk) }, { cho: 15000 }); if (r.the) { toi = { ten: r.ten, the: r.the }; if (!ghi(K, JSON.stringify(toi))) return { loi: 'may' }; } return r; }
  self.QUAN = {
    get ten() { return toi?.ten || ''; }, docLai() { const t = jd(doc(K)), k = t?.the !== toi?.the; toi = t; return k; }, /* tab khác vừa vào hay ra nick */ xong: !G ? Promise.resolve('khong') : !toi ? raCong() : moGame().catch(() => 'hong').then((r) => (r === 'the' || !toi ? raCong('the') : r)), ke: (g, b) => (GAME[g]?.co(b) ? GAME[g].ke(b) : ''),
    vao: (t, m) => cam('vao', t, m), moi: (t, m) => cam('moi', t, m), coBaiKhach: (x) => Object.keys(GAME).some((g) => (!x || g === x) && !moc(g) && GAME[g].co(gomBai(g))),
    async doiMk(cu, moi) { const r = await goi('doimk', cua({ cu: await maHoa(toi.ten, cu), mk: await maHoa(toi.ten, moi) }), { cho: 15000 }); if (r.the) { toi.the = r.the; ghi(K, JSON.stringify(toi)); } return r; },
    async hut() { if (!toi) return {}; const r = await goi('bai', cua({})); if (r.loi === 'the') return theHong() ? r : self.QUAN.hut(); if (r.loi) return r; const kq = {}; for (const g in GAME) { const k = await dongBo(g, { im: true, bai: r.bai[g] || null }), b = gomBai(g); kq[g] = k !== 'lech' && GAME[g].co(b) ? b : r.bai[g]?.dl || {}; } return { bai: kq }; },
    async ra() { if (!toi) return; for (const g in GAME) if ((!moc(g) || moc(g).nick === nho(toi.ten)) && khac(g) && GAME[g].co(gomBai(g))) await gui(g); await goi('ra', cua({}), { cho: 4000 }); quenNick(); },
  };
  if (G) self.QUAN.xong.finally(trongGame);
  // điện thoại: chạm lần đầu là mở full màn hình. Trình duyệt không cho tự mở khi chưa chạm. Chỉ mở một lần, người chơi tự thoát thì thôi. Cắn Núi và Đường Về Làng tự làm trong game
  if ((!game || game === 'vua-co') && matchMedia('(pointer:coarse)').matches && !matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !navigator.standalone) {
    const R = document.documentElement, mo = R.requestFullscreen || R.webkitRequestFullscreen, thoi = () => removeEventListener('pointerup', cham, true), daThoat = (v) => { try { if (v) sessionStorage.setItem('quan-thoat-full', '1'); return sessionStorage.getItem('quan-thoat-full'); } catch { return null; } }; let roi = false, hen = 0;
    const cham = (e) => { if (e.pointerType === 'mouse' || daThoat() || e.target.closest?.('[data-nguyen]')) return; if (document.fullscreenElement) return thoi(); try { Promise.resolve(mo.call(R, { navigationUI: 'hide' })).then(thoi, () => {}); } catch {} };
    document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) return; if (self.QUAN_TU_THOAT) { self.QUAN_TU_THOAT = 0; if (mo) addEventListener('pointerup', cham, true); return; } hen = setTimeout(() => { if (!roi && !document.hidden && !document.fullscreenElement) daThoat(true); }, 400); }); // tự thoát full thì cả lượt này không ép lại
    addEventListener('pagehide', () => { roi = true; clearTimeout(hen); }); addEventListener('pageshow', (e) => { if (e.persisted) { roi = false; if (mo) addEventListener('pointerup', cham, true); } }); // từ game lùi về kệ
    if (mo) addEventListener('pointerup', cham, true);
  }
})();
