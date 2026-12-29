// The street: seven pictures of the same place, faded into each other by the hour
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pics = $$('.view picture'), at = [540, 780, 1032, 1122, 1176, 1260, 1410], hour = $('#hour'), time = $('#time'), mood = $('#mood');
const says = [[600, 'Most of them sleep standing up. Walk softly.'], [960, 'A good day to search the arcade.'], [1090, 'Time to turn around.'], [1150, 'The shops are shut. So are the doors, if you are lucky.'], [1220, 'The street lamps still work. That is not good news.'], [1320, 'They are awake now.'], [1500, 'You should have gone home.']];
function show(m) {
  let i = at.findIndex(a => m <= a); if (i < 0) i = at.length - 1; const low = Math.max(i - 1, 0), k = i ? (m - at[low]) / (at[i] - at[low]) : 1;
  pics.forEach((p, n) => { p.style.opacity = n === low && i ? 1 : n === i ? k : 0; });
  const t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60 / 5) * 5).padStart(2, '0');
  time.textContent = t; hour.setAttribute('aria-valuetext', t); const s = says.find(q => m <= q[0])[1]; if (mood.textContent !== s) mood.textContent = s;
}
let film = 0;
const stop = () => { cancelAnimationFrame(film); film = 0; };
hour.addEventListener('input', () => { stop(); show(+hour.value); });
hour.addEventListener('pointerdown', stop);
// The other hours load after the page is there. Then the evening falls once, by itself
addEventListener('load', async () => {
  await Promise.all(pics.map(p => {
    const s = $('source', p), i = $('img', p); if (s.dataset.srcset) s.srcset = s.dataset.srcset; if (i.dataset.src) i.src = i.dataset.src;
    return i.decode().catch(() => {});
  }));
  show(+hour.value); if (calm || scrollY > innerHeight / 2 || +hour.value !== 1120) return;
  const from = 1120, to = 1290, long = 5200, t0 = performance.now() + 700;
  const tick = now => { const k = Math.min(Math.max((now - t0) / long, 0), 1), m = from + (to - from) * (k * k * (3 - 2 * k)); hour.value = m; show(m); if (k < 1) film = requestAnimationFrame(tick); };
  film = requestAnimationFrame(tick);
});

// The lands: one stage that stands still. Every land has its own piece of the way, and only one is ever shown
document.documentElement.classList.add('pinned');
const road = $('.lands'), stage = $('.stack'), lands = $$('.land'), jumps = $$('.jump a');
const start = () => road.getBoundingClientRect().top + scrollY - $('.bar').offsetHeight, step = () => (road.offsetHeight - stage.offsetHeight) / lands.length;
let now_ = -1, due = false;
const mark = () => {
  due = false; const n = Math.min(Math.max(Math.floor((scrollY - start()) / step()), 0), lands.length - 1); if (n === now_) return; const old = now_; now_ = n;
  lands.forEach((l, i) => { l.classList.toggle('was', i === old); l.classList.toggle('on', i === n); }); jumps.forEach((q, i) => i === n ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current'));
};
addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(mark); } }, { passive: true }); addEventListener('resize', mark); mark();
jumps.forEach(a => a.addEventListener('click', e => { // already on the stage: straight to that land, without running through the others
  e.preventDefault(); const s = start(), on = scrollY >= s - 2 && scrollY <= s + step() * lands.length; scrollTo({ top: s + (+a.dataset.i + .3) * step(), behavior: calm || on ? 'instant' : 'smooth' });
}));

// The zombies
const box = $('.diamond'), pic = $('#z-pic'), who = $$('.who');
who.forEach(b => b.addEventListener('click', () => {
  who.forEach(q => q.setAttribute('aria-pressed', q === b)); const d = b.dataset, new_ = !d.n; pic.src = `img/z-${d.k}.webp`; box.classList.toggle('unknown', new_);
  $('#z-name').textContent = new_ ? 'Not in your book yet' : d.n; $('#z-does').textContent = new_ ? 'Nobody who met this one had time to write it down.' : d.does;
  $('#z-at').textContent = new_ ? 'Behind a locked door. The story takes you there.' : d.at; $('#z-weak').textContent = new_ ? 'It has one. Find it.' : d.weak;
  box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
}));
