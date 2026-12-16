document.documentElement.classList.add('js')

/* ===== Dua versi solusi ===== */
function jadwalIteratif(n) {
  let hasil = 1;
  for (let i = 1; i <= n; i++) hasil = hasil * i;
  return hasil;
}
function jadwalRekursif(n) {
  if (n === 0) return 1;
  return jadwalRekursif(n - 1) * n;
}

const $ = s => document.querySelector(s);
const semua = s => [...document.querySelectorAll(s)];
const fmt = x => x.toLocaleString('id-ID');
const K = ['M', 'B', 'T'];
const N = ['Matematika', 'Membaca', 'Menulis']; // math, reading, writing score

/* Daftar jadwal dalam urutan leksikografis */
function susun(n) {
  const out = [], p = [], pakai = Array(n).fill(false);
  (function isi() {
    if (p.length === n) { out.push(p.slice()); return; }
    for (let i = 0; i < n; i++) if (!pakai[i]) {
      pakai[i] = true; p.push(i); isi(); p.pop(); pakai[i] = false;
    }
  })();
  return out;
}

/* Hero: enam lembar jadwal */
$('#enam').innerHTML = susun(N.length).map((j, a) =>
  `<div class="lembar" role="img" aria-label="Jadwal ${a + 1}: ${j.map(m => N[m]).join(', ')}"><h3>Jadwal ${a + 1}</h3>` +
  j.map((m, s) => `<div class="baris"><span>Sesi ${s + 1}</span><span class="kol">` +
    [0, 1, 2].map(k => `<span class="bul${k === m ? ' isi' : ''}" data-m="${k}" style="--d:${a * 3 + s}">${K[k]}</span>`).join('') +
    `</span></div>`).join('') + `</div>`).join('');
$('#legenda').innerHTML = [0, 1, 2].map(m =>
  `<button aria-pressed="false" data-m="${m}"><span class="bul" aria-hidden="true">${K[m]}</span>${N[m]}</button>`).join('');
const petunjuk = $('#catat').textContent;
$('#legenda').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  semua('#legenda button').forEach(x => x.setAttribute('aria-pressed', x === b && on));
  $('#enam').classList.toggle('sorot', on);
  semua('#enam .bul').forEach(x => x.classList.toggle('kena', on && x.classList.contains('isi') && x.dataset.m === b.dataset.m));
  $('#catat').textContent = on
    ? `${N[b.dataset.m]} menempati tiap sesi 2 kali, karena dua mata kuliah lainnya bisa bertukar tempat: 2! = 2.`
    : petunjuk;
};

/* Simulasi */
const n = N.length; // 3 kolom nilai di dataset
let t = 0, timer = null;
const akhir = () => 2 * n + 1; // n + 1 panggilan turun, lalu n perkalian naik
function gambar() {
  const putaran = Math.min(t, n);
  let h = `<div class="lang${t === 0 ? ' kini' : ''}"><span>Nilai awal</span><span>hasil = <b>1</b></span></div>`, r = 1;
  for (let i = 1; i <= n; i++) {
    const lama = r; r = r * i;
    h += `<div class="lang${i > putaran ? ' kosong' : ''}${i === t ? ' kini' : ''}"><span>i = ${i}</span><span>${fmt(lama)} × ${i} = <b>${fmt(r)}</b></span></div>`;
  }
  $('#ti').innerHTML = h;
  $('#ci').textContent = `${putaran} perkalian`;

  const turun = Math.min(t, n + 1), naik = Math.max(0, t - n - 1);
  h = '';
  for (let d = 0; d <= n; d++) {
    const k = n - d, ada = d < turun, jadi = k === 0 ? ada : k <= naik;
    const kini = t > 0 && (t <= n + 1 ? d === t - 1 : k === naik);
    h += `<div class="lang${ada ? '' : ' kosong'}${ada && !jadi ? ' tunggu' : ''}${kini ? ' kini' : ''}" style="--k:${d}"><span>Jadwal(${k})</span><span>` +
      (jadi ? (k === 0 ? 'kasus dasar = <b>1</b>' : `${fmt(jadwalRekursif(k - 1))} × ${k} = <b>${fmt(jadwalRekursif(k))}</b>`) : `menunggu Jadwal(${k - 1})`) +
      `</span></div>`;
  }
  $('#tr').innerHTML = h;
  $('#cr').textContent = `${turun} panggilan, ${naik} perkalian`;
  $('#posisi').textContent = `Langkah ${t} dari ${akhir()}`;
  $('#mundur').disabled = t === 0;
  $('#maju').disabled = t === akhir();
}
function henti() { clearInterval(timer); timer = null; $('#putar').textContent = 'Putar dari awal'; }
function mulai() {
  t = akhir();
  const f = jadwalIteratif(n);
  $('#hasil').innerHTML = `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${f}<small>${f} susunan jadwal untuk ${n} mata kuliah</small>`;
  $('#jd').textContent = `Semua ${f} jadwal`;
  $('#kunci').innerHTML = N.map((x, i) => `<span><span class="bul" aria-hidden="true">${K[i]}</span>${x}</span>`).join('');
  $('#daftar').innerHTML = susun(n).map((j, i) =>
    `<li><span>${i + 1}.</span>${j.map(m => `<span class="bul isi" title="${N[m]}">${K[m]}</span>`).join('')}</li>`).join('');
  gambar();
}
$('#maju').onclick = () => { henti(); if (t < akhir()) t++; gambar(); };
$('#mundur').onclick = () => { henti(); if (t > 0) t--; gambar(); };
$('#putar').onclick = () => {
  if (timer) { henti(); return; }
  t = 0; gambar(); $('#putar').textContent = 'Berhenti';
  timer = setInterval(() => { t++; gambar(); if (t >= akhir()) henti(); }, 750);
};
mulai();

/* Tabel pertumbuhan */
$('#tumbuh tbody').innerHTML = [1, 2, 3].map(i => {
  const f = jadwalIteratif(i);
  return `<tr${i === 3 ? ' class="pilihan"' : ''}><td>${N.slice(0, i).join(', ')}</td><td class="a">${i}</td><td class="a">${i}</td><td class="a">${fmt(f)}</td><td class="a">${fmt(i * f)}</td></tr>`;
}).join('');

/* Tab dan tombol salin */
const tabs = [$('#t-p'), $('#t-y')];
tabs.forEach((b, i) => {
  b.onclick = () => tabs.forEach(x => {
    const on = x === b;
    x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
    $('#' + x.getAttribute('aria-controls')).hidden = !on;
  });
  b.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const o = tabs[1 - i]; o.click(); o.focus(); } };
});
semua('.salin').forEach(b => b.onclick = async () => {
  const el = $('#' + b.dataset.s); let ok = true;
  try { await navigator.clipboard.writeText(el.textContent); }
  catch {
    const r = document.createRange(), s = getSelection();
    r.selectNodeContents(el); s.removeAllRanges(); s.addRange(r);
    try { ok = document.execCommand('copy'); } catch { ok = false; }
  }
  b.textContent = ok ? 'Tersalin' : 'Tekan Ctrl+C';
  setTimeout(() => b.textContent = 'Salin', 1600);
});

/* Pengukuran Big-O */
const F = [jadwalIteratif, jadwalRekursif], N_MIN = 10, N_MAKS = 5000;
const des = (x, d = 0) => x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
let data = null, buang = 0, sibuk = false;

/* Versi berpenghitung: rumusnya sama, ditambah pencatat perkalian dan panggilan */
function hitungIteratif(n) {
  let hasil = 1, kali = 0;
  for (let i = 1; i <= n; i++) { hasil = hasil * i; kali++; }
  return { kali, panggil: 1 };
}
function hitungRekursif(n) {
  const c = { kali: 0, panggil: 0 };
  (function f(m) {
    c.panggil++;
    if (m === 0) return 1;
    const h = f(m - 1) * m; c.kali++;
    return h;
  })(n);
  return c;
}
/* Banyaknya digit n!, dari jumlah log10 */
function digit(n) {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log10(i);
  return Math.floor(s) + 1;
}
function sekali(f, v, ulang) {
  const a = performance.now();
  for (let i = 0; i < ulang; i++) buang += f(v) > 0 ? 1 : 0;
  return performance.now() - a;
}
const median = a => a.sort((x, y) => x - y)[a.length >> 1];
const jeda = () => new Promise(r => setTimeout(r, 0));

function bacaInput() {
  const el = $('#nmaks'), v = Number(el.value), ok = el.value.trim() !== '' && Number.isInteger(v) && v >= N_MIN && v <= N_MAKS;
  el.setAttribute('aria-invalid', !ok);
  $('#galat').textContent = ok ? '' : `Isi bilangan bulat dari ${fmt(N_MIN)} sampai ${fmt(N_MAKS)}.`;
  semua('#cepat button').forEach(b => b.setAttribute('aria-pressed', ok && Number(b.dataset.n) === v));
  return ok ? v : null;
}
async function ukur() {
  if (sibuk) return;
  const maks = bacaInput(); if (maks === null) return;
  const titik = Number($('#titik').value), tombol = $('#ukur');
  const ns = [...new Set([N.length, ...Array.from({ length: titik }, (_, i) => Math.round(maks * (i + 1) / titik))])].sort((a, b) => a - b);
  sibuk = true; tombol.disabled = true; tombol.textContent = 'Mengukur…';
  try {
    await jeda();
    const hasil = ns.map(v => ({ n: v, c: [hitungIteratif(v), hitungRekursif(v)], s: [[], []], u: [0, 0] }));
    for (const f of F) for (const v of [N.length, maks]) for (let w = 0; w < 25;) w += sekali(f, v, Math.ceil(2e5 / v)) + .1; // pemanasan
    for (const h of hasil) F.forEach((f, k) => {
      let u = Math.ceil(2e4 / h.n);
      while (sekali(f, h.n, u) < 5 && u < 3e7) u *= 2;
      h.u[k] = u;
    });
    for (let p = 1; p <= 7; p++) {
      tombol.textContent = `Mengukur ${p} dari 7`;
      await jeda();
      for (const h of hasil) F.forEach((f, k) => h.s[k].push(sekali(f, h.n, h.u[k]) / h.u[k] * 1e3));
    }
    data = hasil.map(h => ({ n: h.n, c: h.c, v: h.s.map(median) }));
    lukis(); isiTabel();
  } catch (e) {
    if (!(e instanceof RangeError)) throw e;
    $('#galat').textContent = 'Tumpukan pemanggilan di browser ini penuh sebelum rekursi selesai. Coba n yang lebih kecil.';
  } finally {
    sibuk = false; tombol.disabled = false; tombol.textContent = 'Ukur sekarang';
  }
}
function isiTabel() {
  $('#tw').innerHTML = data.map(d => `<tr${d.n === N.length ? ' class="pilihan"' : ''}><td class="a">${fmt(d.n)}</td><td class="a">${fmt(d.c[0].kali)}</td><td class="a">${fmt(d.c[1].kali)}</td><td class="a">${fmt(d.c[1].panggil)}</td><td class="a">${des(d.v[0], 3)}</td><td class="a">${des(d.v[1], 3)}</td><td class="a">${fmt(digit(d.n))}</td></tr>`).join('');
  const z = data[data.length - 1], a = data.find(d => d.n > N.length && d.n * 2 >= z.n), q = (x, y) => des(x / y, 1);
  $('#simpul').textContent = `Dari n = ${fmt(a.n)} ke n = ${fmt(z.n)}, n naik ${q(z.n, a.n)} kali dan banyaknya perkalian naik ${q(z.c[0].kali, a.c[0].kali)} kali. Waktu terukur naik ${q(z.v[0], a.v[0])} kali di versi iteratif dan ${q(z.v[1], a.v[1])} kali di versi rekursif.`;
}
/* Langkah sumbu yang bulat */
function langkah(mak, bagi) {
  const p = 10 ** Math.floor(Math.log10(mak / bagi));
  return [1, 2, 2.5, 5, 10].map(q => q * p).find(q => q * bagi >= mak * .999) || 10 * p;
}
const desimal = s => { let d = 0; while (d < 6 && Math.abs(s * 10 ** d - Math.round(s * 10 ** d)) > 1e-6) d++; return d; };
function lukis() {
  if (!data) return;
  const g = $('#grafik'), W = Math.max(260, g.clientWidth), kecil = W < 600, H = kecil ? 300 : 380;
  const L = 56, R = kecil ? 18 : 92, A = 30, B = 50, C = ['var(--accent)', 'var(--rekursif)'];
  const mak = Math.max(...data.flatMap(d => d.v)), st = langkah(mak, 5), top = Math.ceil(mak / st - 1e-9) * st, ds = desimal(st);
  const nm = data[data.length - 1].n, sx = langkah(nm, kecil ? 4 : 5);
  const x = v => L + (W - L - R) * v / nm, y = v => H - B - (H - A - B) * v / top;
  let s = '';
  for (let i = 0; i * st <= top + st / 1e3; i++) { const v = i * st; s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--border)"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${des(v, ds)}</text>`; }
  for (let v = 0; v <= nm; v += sx) s += `<text x="${x(v)}" y="${H - B + 20}" text-anchor="middle">${des(v, desimal(sx))}</text>`;
  s += `<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">n</text><text x="0" y="13">mikrodetik per panggilan</text>`;
  const jari = data.length > 12 && kecil ? 3 : 4.5;
  [0, 1].forEach(k => {
    s += `<polyline fill="none" stroke="${C[k]}" stroke-width="2" stroke-linejoin="round" points="${data.map(d => x(d.n) + ',' + y(d.v[k])).join(' ')}"/>` +
      data.map(d => `<circle cx="${x(d.n)}" cy="${y(d.v[k])}" r="${jari}" fill="${C[k]}" stroke="var(--surface)" stroke-width="${jari > 4 ? 2 : 1}"/>`).join('');
  });
  const e = data[data.length - 1].v;
  if (!kecil) {
    let a = y(e[0]), b = y(e[1]);
    if (Math.abs(a - b) < 18) { const m = (a + b) / 2, q = e[0] > e[1] ? -1 : 1; a = m + 9 * q; b = m - 9 * q; }
    s += `<text x="${W - R + 12}" y="${a + 5}">Iteratif</text><text x="${W - R + 12}" y="${b + 5}">Rekursif</text>`;
  }
  s += `<line id="silang" y1="${A}" y2="${H - B}" stroke="var(--pensil)" visibility="hidden"/>`;
  g.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik waktu per panggilan terhadap n, dari 3 sampai ${fmt(nm)}, untuk versi iteratif dan rekursif">${s}</svg><div class="tip" hidden></div>`;
  const sv = g.querySelector('svg'), tp = g.querySelector('.tip'), sl = g.querySelector('#silang');
  sv.onpointermove = sv.onpointerdown = ev => {
    const q = sv.getBoundingClientRect(), px = (ev.clientX - q.left) * W / q.width;
    const d = data.reduce((a, b) => Math.abs(x(b.n) - px) < Math.abs(x(a.n) - px) ? b : a), X = x(d.n);
    sl.setAttribute('x1', X); sl.setAttribute('x2', X); sl.setAttribute('visibility', 'visible');
    tp.hidden = false;
    tp.innerHTML = `<b>n = ${fmt(d.n)}</b><br>${fmt(d.c[0].kali)} perkalian<br>Iteratif ${des(d.v[0], 3)} µs<br>Rekursif ${des(d.v[1], 3)} µs`;
    tp.style.left = (X + 12 + tp.offsetWidth > W ? Math.max(0, X - tp.offsetWidth - 12) : X + 12) + 'px';
  };
  sv.onpointerleave = () => { tp.hidden = true; sl.setAttribute('visibility', 'hidden'); };
}
$('#form-ukur').onsubmit = e => { e.preventDefault(); ukur(); };
$('#nmaks').oninput = bacaInput;
$('#cepat').onclick = e => {
  const b = e.target.closest('button'); if (!b || sibuk) return;
  $('#nmaks').value = b.dataset.n; ukur();
};
let rs;
addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(lukis); });

/* Gulir: tanda waktu, navigasi aktif, garis judul */
const td = $('.tanda'); td.innerHTML = '<i></i>'.repeat(28);
const tau = semua('.nav ul a'), bag = tau.map(a => $(a.getAttribute('href')));
let antre = false;
function gulir() {
  antre = false;
  const m = document.documentElement.scrollHeight - innerHeight, p = m > 0 ? scrollY / m : 0;
  [...td.children].forEach((x, i) => x.classList.toggle('isi', i <= p * 27));
  $('.nav').classList.toggle('gulir', scrollY > 8);
  let k = -1;
  bag.forEach((b, i) => { if (b.getBoundingClientRect().top < innerHeight * .4) k = i; });
  tau.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', () => { if (!antre) { antre = true; requestAnimationFrame(gulir); } }, { passive: true });
gulir();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('tampak'); io.unobserve(e.target); } }), { threshold: .3 });
semua('.kepala').forEach(x => io.observe(x));
const iw = new IntersectionObserver(es => { if (es[0].isIntersecting) { iw.disconnect(); ukur(); } }, { rootMargin: '200px' });
iw.observe($('#grafik'));
