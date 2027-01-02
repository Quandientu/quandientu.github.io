// NICK CHUNG CỦA QUÁN: một nick giữ bài chơi của mọi game trên cùng địa chỉ này.
// Game gắn: <script src="/nick.js" data-game="ma-game"></script> ở đầu trang, rồi chờ self.QUAN?.xong trước khi chạy mã game. File này hỏng hay mất mạng thì game vẫn chạy như không có nick.
// CỔNG: chưa vào nick thì mở game nào cũng bị đưa ra quán (?vao=ma-game), vào nick xong quán đưa trở lại đúng game, giữ nguyên phần sau dấu # (phòng đấu của Vua Cờ).
// Thêm game mới: thêm một dòng vào GAME. khoa = các ngăn lưu của game; co = đã có bài thật chưa; ke = kể bài bằng một câu ngắn; tenSan = điền sẵn tên nick cho người mới.
(() => {
  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, ghi = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } }, jd = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const dem = (a) => Object.values(a || {}).filter(Boolean).length, met = (n) => Math.round(n).toLocaleString('vi-VN') + '\u00a0m';
  const GAME = {
    'can-nui': { khoa: ['can-nui'], nui: (d) => { const N = []; for (const k in d || {}) { const m = /^(cao|xongLan|leo)([0-9]*)$/.exec(k); if (!m) continue; const n = +m[2] || 1, o = N[n] || (N[n] = { cao: 0, xong: 0, leo: 0 }); if (m[1] === 'cao') o.cao = +d[k] || 0; else if (m[1] === 'xongLan') o.xong = +d[k] || 0; else o.leo = d[k]?.chuong >= 0 ? 1 : 0; } return N; }, co: (b) => GAME['can-nui'].nui(jd(b['can-nui'])).some((o) => o.cao > 0 || o.xong > 0 || o.leo),
      ke: (b) => { const N = GAME['can-nui'].nui(jd(b['can-nui'])); let xong = 0, leo = 0; N.forEach((o, n) => { if (o.xong > 0) xong = Math.max(xong, n); if (o.cao > 0) leo = Math.max(leo, n); }); if (xong) return 'Đã lên đỉnh núi ' + xong + (leo > xong ? ', núi ' + leo + ' tới ' + met(N[leo].cao) : ''); return N[1]?.cao > 0 ? 'Leo cao nhất ' + met(N[1].cao) : leo ? 'Núi ' + leo + ' tới ' + met(N[leo].cao) : 'Đang leo dở'; }, tenSan: (n) => ({ 'can-nui': JSON.stringify({ v: 1, ten: n }) }) },
    'duong-ve-lang': { khoa: ['duong-ve-lang', 'duong-ve-lang-ten'], co: (b) => { const d = jd(b['duong-ve-lang']); return !!d && !!d.gap && (d.luc > 20 || dem(d.gap) > 0 || dem(d.ngoc) > 0); },
      ke: (b) => { const d = jd(b['duong-ve-lang']) || {}, n = dem(d.ngoc); return n ? `Đã lấy ${n} viên ngọc` : 'Đang đi tìm viên ngọc đầu'; }, tenSan: (n) => ({ 'duong-ve-lang-ten': JSON.stringify({ ten: n }) }) },
    'vua-co': { khoa: ['co-linh-tinh-van-1', 'co-linh-tinh-the-1', 'vua-co-ten'], co: (b) => !!b['co-linh-tinh-van-1'] || (jd(b['co-linh-tinh-the-1']) || []).length > 0 || jd(b['vua-co-ten'])?.tran > 0,
      ke: (b) => { const n = (jd(b['co-linh-tinh-the-1']) || []).length, h = jd(b['vua-co-ten']); if (h?.tran > 0) return `Hạ máy ${h.tran}\u00a0trận, ${h.diem}\u00a0điểm` + (b['co-linh-tinh-van-1'] ? ', còn ván đang dở' : ''); return [b['co-linh-tinh-van-1'] && 'Còn ván đang đánh dở', n && `${b['co-linh-tinh-van-1'] ? 'đã' : 'Đã'} giải\u00a0${n}\u00a0thế\u00a0cờ`].filter(Boolean).join(', '); } },
    'ngu-an': { khoa: ['ngu-an-luu', 'ngu-an-ten'], co: (b) => { const d = jd(b['ngu-an-luu']); return (!!d?.nv && (d.nv.i > 0 || d.nv.b > 0)) || jd(b['ngu-an-ten'])?.diem > 0; },
      ke: (b) => { const d = jd(b['ngu-an-luu']) || {}, n = (d.an || []).length; return d.xong ? 'Đã đi hết năm vương quốc' : n ? `Cấp ${d.cap || 1}, đã có ${n}\u00a0ấn` : `Cấp ${d.cap || 1}, đang tìm ấn đầu`; } },
    'vuon-men-lam': { khoa: ['vuon-men-lam'], vuon: (b) => jd(b['vuon-men-lam'])?.v, co: (b) => { const v = GAME['vuon-men-lam'].vuon(b); return !!v && (v.lv > 1 || v.xp > 0); },
      ke: (b) => { const v = GAME['vuon-men-lam'].vuon(b) || {}, n = Object.values(v.o || {}).filter((o) => o?.k === 'chau').length; return `Vườn cấp\u00a0${v.lv || 1}, ${n}\u00a0chậu`; } },
    'tha-meo': { khoa: ['tha-meo', 'tha-meo-ten'], so: (n) => (n = Number(n) || 0) < 1e9 ? Math.round(n).toLocaleString('vi-VN') : Math.floor(n / 1e9).toLocaleString('vi-VN') + '\u00a0tỉ', co: (b) => { const d = jd(b['tha-meo']); return !!d && (d.kyLuc > 0 || d.van?.diem > 0); },
      ke: (b) => { const d = jd(b['tha-meo']) || {}, s = GAME['tha-meo'].so; return [d.kyLuc > 0 && `Kỷ lục ${s(d.kyLuc)}\u00a0điểm`, d.van?.diem > 0 && `${d.kyLuc > 0 ? 'ván' : 'Ván'} để dành ${s(d.van.diem)}\u00a0điểm`].filter(Boolean).join(', '); } },
  };
  const MAY = self.__QUAN_MAY || 'https://quan-dien-tu.choi-co-vua.workers.dev', K = 'quan-nick', KM = 'quan-moc', KC = (n, g) => 'quan-cat:' + n + ':' + g, game = ((c) => (c?.tuDo && new RegExp('[?&]' + c.tuDo + '(?=[=&]|$)').test(location.search) ? '' : c?.game || ''))(document.currentScript?.dataset), /* data-tu-do="thu": link có ?thu là bản thử đầy đồ, lưu riêng, không dính nick */ GOC = new URL('.', document.currentScript?.src || location.href).href;
  const gon = (t) => String(t || '').normalize('NFC').replace(/\s+/g, ' ').trim(), nho = (t) => gon(t).toLowerCase(), G = GAME[game];
  let toi = jd(doc(K)), ai = doc('quan-may'), stt = 0; const daGui = new Set(); if (!ai) ghi('quan-may', (ai = Array.from(crypto.getRandomValues(new Uint8Array(9)), (x) => x.toString(36)).join('')));
  const bam = (o) => { const s = JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]])); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length; };
  const gomBai = (g) => { const o = {}; for (const k of GAME[g].khoa) { const v = doc(k); if (v !== null) o[k] = v; } return o; }, datBai = (g, o) => { for (const k of GAME[g].khoa) ghi(k, typeof o[k] === 'string' ? o[k] : null); };
  const moc = (g) => (jd(doc(KM)) || {})[g] || null, datMoc = (g, m) => { const o = jd(doc(KM)) || {}; if (m) o[g] = m; else delete o[g]; ghi(KM, JSON.stringify(o)); };
  async function goi(viec, d, { cho = 8000, vot = false } = {}) {
    const h = new AbortController(), t = setTimeout(() => h.abort(), cho); try { const r = await fetch(MAY + '/' + viec, { method: 'POST', body: JSON.stringify(d), signal: h.signal, keepalive: vot }); return await r.json(); } catch { return { loi: 'mang' }; } finally { clearTimeout(t); } }
  // ra cổng. Từ lúc này game không ghi được bài nữa, kẻo bài của nick vừa ra nằm lại trên máy rồi lẫn sang người sau
  let chan = false; const CHO = new Promise(() => {}), raCong = (vi) => { chan = true; location.replace(GOC + '?vao=' + game + (vi ? '&vi=' + vi : '') + location.hash); return CHO; };
  // quán dọn từ địa chỉ cũ sang: nhận bài chưa gắn nick của máy này. Chỉ nhận từ đúng trang cũ, một lần, và chỉ vào game máy chưa có bài
  { const m = location.hash.match(/&?don=([^&]*)/); if (m) { try {
      if (document.referrer.startsWith(self.__QUAN_CU || 'https://vietlong1607-cloud.github.io/') && !doc('quan-da-don')) { ghi('quan-da-don', '1'); const d = jd(decodeURIComponent(m[1])) || {}; for (const g in GAME) if (d[g] && !moc(g) && !GAME[g].co(gomBai(g)) && GAME[g].co(d[g])) datBai(g, d[g]); }
    } catch {} const h = location.hash.replace(m[0], ''); history.replaceState(null, '', location.pathname + location.search + (h.length > 1 ? h : '')); } }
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
  // trò nào chơi lúc nào, để quán xếp băng vừa chơi lên đầu. Đi theo nick: ra nick thì quên
  const KV = 'quan-vua', docVua = () => { const d = jd(doc(KV)), o = {}; if (d && typeof d === 'object') for (const g in GAME) if (d[g] > 0 && d[g] <= Date.now() + 1000) o[g] = +d[g]; return o; }, ghiVua = (g, l) => { const o = docVua(); if (!(l > (o[g] || 0))) return; o[g] = l; ghi(KV, JSON.stringify(o)); };
  if (G && toi) ghiVua(game, Date.now());
  function quenNick() { const n = toi && nho(toi.ten); toi = null; ghi(K, null); ghi(KV, null); if (n) for (const g in GAME) if (moc(g)?.nick === n || (!moc(g) && GAME[g].co(gomBai(g)))) catDi(g, n); }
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
      o.innerHTML = `<style>:host{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#0b2423;padding:14px;overflow:auto;cursor:auto;box-sizing:border-box}*{box-sizing:border-box}section{position:relative;margin-top:26px;width:min(640px,100%);background:#f1ead9;border-radius:12px;box-shadow:0 8px 0 #b7aa8d;font:500 17px/1.4 QuanChu,Signika,system-ui,sans-serif;color:#33180f}section::before{content:'';position:absolute;bottom:100%;left:23%;right:23%;height:26px;border-radius:7px 7px 0 0;background:repeating-linear-gradient(90deg,#0005 0 5px,transparent 5px 12px) 50% 5px/60% 7px no-repeat,linear-gradient(#ffffff40 0 3px,transparent 3px),${{ 'can-nui': '#d8566e', 'duong-ve-lang': '#3a5fc0', 'vua-co': '#454a4f', 'tha-meo': '#d9822b', 'ngu-an': '#c4271f', 'vuon-men-lam': '#e9e3d2' }[g] || '#d8566e'}}h2::before{content:'';flex:none;width:13px;height:13px;border-radius:50%;background:${mang ? '#3a0d08' : '#ff5a36'};box-shadow:0 0 0 3px #c98a6a}h2{display:flex;align-items:center;gap:13px;margin:0;padding:20px 22px 12px;background:linear-gradient(#1c0606,#1c0606) 50% 0/62% 9px no-repeat,#8e2f22;border-bottom:6px solid #5a1810;border-radius:12px 12px 0 0;color:#fff3cf;font:700 22px/1.25 QuanChu,Signika,system-ui,sans-serif;text-wrap:balance}p{margin:14px 22px 0}div{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:18px 24px 26px}button{appearance:none;min-height:104px;padding:14px 16px;border:0;border-radius:8px;background:#fffdf6;box-shadow:0 5px 0 #b7aa8d,0 0 0 2px #b7aa8d;color:inherit;font:inherit;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:4px}b{font-weight:700;font-size:20px;color:#8e2f22}button:hover,button:focus-visible{box-shadow:0 5px 0 #5a1810,0 0 0 3px #8e2f22;outline:0}button:active{transform:translateY(4px)}@media(max-width:560px){div{grid-template-columns:1fr;gap:16px}button{min-height:88px}}@media(max-height:420px){h2{padding:14px 22px 7px;font-size:20px}p{margin-top:10px}div{padding-top:12px;padding-bottom:18px}button{min-height:88px}}</style><section tabindex="-1" style="outline:0" role="alertdialog" aria-modal="true" aria-labelledby="t"><h2 id="t"></h2><p id="p"></p><div><button id="a"><b>Bài trong nick</b><span></span></button><button id="b"><b>Bài trên máy này</b><span></span></button></div></section>`;
      const q = (s) => o.querySelector(s), nay = gomBai(g); q('h2').textContent = mang ? 'Mạng chậm quá' : 'Chơi tiếp bài nào?'; q('#p').textContent = mang ? `Chưa lấy được bài của ${toi.ten}.` : `${toi.ten} đang có hai bài. Bài kia quán cất giùm, cần thì nhắn chủ quán.`; try { for (const [f, r] of [['chu-viet', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0309,U+0323,U+0329,U+1EA0-1EF9'], ['chu-la-tinh', 'U+0000-00FF']]) new FontFace('QuanChu', `url(${GOC}${f}.woff2)`, { weight: '300 700', unicodeRange: r }).load().then((x) => document.fonts.add(x)).catch(() => {}); } catch {} if (mang) { q('#a b').textContent = 'Thử lại'; q('#a span').textContent = 'Đợi mạng lấy bài về.'; q('#b b').textContent = 'Chơi tạm'; q('#b span').textContent = 'Bài cũ vẫn còn trong nick.'; } else { q('#a span').textContent = `${GAME[g].ke(xa.dl)}. Lưu ${cuTruoc(xa.luc).replace(/ /g, '\u00a0')}.`; q('#b span').textContent = GAME[g].ke(nay) + '.'; }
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
    vua: () => (toi ? docVua() : {}), async hut() { if (!toi) return {}; const r = await goi('bai', cua({})); if (r.loi === 'the') return theHong() ? r : self.QUAN.hut(); if (r.loi) return r; const kq = {}; for (const g in GAME) { if (r.bai[g]?.luc && (r.bai[g].ai !== ai || !docVua()[g]) && GAME[g].co(r.bai[g].dl || {})) ghiVua(g, Math.min(r.bai[g].luc, Date.now())); }  for (const g in GAME) { const k = await dongBo(g, { im: true, bai: r.bai[g] || null }), b = gomBai(g); kq[g] = k !== 'lech' && GAME[g].co(b) ? b : r.bai[g]?.dl || {}; } return { bai: kq }; },
    /* Vườn Men Lam: bảng xếp hạng, thăm vườn. Link thử không gắn nick vẫn xem được */ async vuon(lam, d = {}) { const t = jd(doc(K)); if (!game && t) toi = t; if (lam === 'bang' && game) await canh(); const r = await goi('vuon', { ...(toi ? cua({}) : {}), lam, ...d }, { cho: 9000 }); if (r.loi === 'the' && toi) { if (!theHong()) return self.QUAN.vuon(lam, d); if (game) return raCong('the'); if (lam === 'bang' || lam === 'tham') return self.QUAN.vuon(lam, d); } return r; },
    /* bảng xếp hạng của năm game: lam = 'lay' hay 'gui'. Mất mạng, chưa có nick thì trả loi, game tự gửi bù lần sau */ async bang(lam, d = {}) { if (!toi || !game) return { loi: 'the' }; const r = await goi('bang', cua({ game, lam, ...d }), { cho: 9000 }); if (r.loi === 'the') return theHong() ? (chan ? CHO : raCong('the')) : self.QUAN.bang(lam, d); return r; },
    async ra() { if (!toi) return; for (const g in GAME) if ((!moc(g) || moc(g).nick === nho(toi.ten)) && khac(g) && GAME[g].co(gomBai(g))) await gui(g); await goi('ra', cua({}), { cho: 4000 }); quenNick(); },
  };
  if (G) self.QUAN.xong.finally(trongGame);
  // điện thoại: chạm lần đầu là mở full màn hình. Trình duyệt không cho tự mở khi chưa chạm. Chỉ mở một lần, người chơi tự thoát thì thôi. Cắn Núi và Đường Về Làng tự làm trong game
  // mở từ biểu tượng đã cài mà vẫn còn thanh trắng ở trên thì chưa phải full: đo chiều cao thật, đừng tin display-mode
  const phuKin = innerHeight >= (matchMedia('(orientation:portrait)').matches ? Math.max : Math.min)(screen.width, screen.height) - 12, daCai = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone;
  if ((!game || game === 'vua-co' || game === 'tha-meo' || game === 'vuon-men-lam') && matchMedia('(pointer:coarse)').matches && !(daCai && phuKin)) {
    const R = document.documentElement, mo = R.requestFullscreen || R.webkitRequestFullscreen, thoi = () => removeEventListener('pointerup', cham, true), daThoat = (v) => { try { if (v) sessionStorage.setItem('quan-thoat-full', '1'); return sessionStorage.getItem('quan-thoat-full'); } catch { return null; } }; let roi = false, hen = 0;
    const cham = (e) => { if (e.pointerType === 'mouse' || daThoat() || e.target.closest?.('[data-nguyen]')) return; if (document.fullscreenElement) return thoi(); try { Promise.resolve(mo.call(R, { navigationUI: 'hide' })).then(thoi, () => {}); } catch {} };
    document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) return; if (self.QUAN_TU_THOAT) { self.QUAN_TU_THOAT = 0; if (mo) addEventListener('pointerup', cham, true); return; } hen = setTimeout(() => { if (!roi && !document.hidden && !document.fullscreenElement) daThoat(true); }, 400); }); // tự thoát full thì cả lượt này không ép lại
    addEventListener('pagehide', () => { roi = true; clearTimeout(hen); }); addEventListener('pageshow', (e) => { if (e.persisted) { roi = false; if (mo) addEventListener('pointerup', cham, true); } }); // từ game lùi về kệ
    if (mo) addEventListener('pointerup', cham, true);
  }
})();
