/* חדר ההלבשה. מקור: room.src.js, נארז עם three.js אל room.js (npx esbuild room.src.js --bundle --minify) */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, CylinderGeometry, BoxGeometry, TorusGeometry, MeshBasicMaterial, CanvasTexture, TextureLoader, SRGBColorSpace, LinearFilter, Raycaster, Vector2, Vector3 } from 'three';
const $ = s => document.querySelector(s), room = $('.room'), view = $('.world');
const SUITS = {
  beige: ['בז׳', '', 'חליפה בז׳', '#e8e1d5', 2], sky: ['תכלת', 'עם וסט', 'חליפה תכלת עם וסט', '#dae3eb', 3], grey: ['אפור', 'פסים', 'חליפה אפורה עם פסים', '#e0e1e3', 2, [107, 48]],
  blue: ['כחול', 'אפור', 'חליפה כחול אפור', '#d2d9e2', 2], brown: ['חום', 'כהה', 'חליפה חום כהה', '#ddd5ce', 2], 'black-vest': ['שחורה', 'עם וסט', 'חליפה שחורה עם וסט', '#f0e2e5', 3], black: ['שחורה', '', 'חליפה שחורה', '#ededed', 2, [0, 47]]
};   /* האיבר האחרון: פריים החזית ופריים הגב. בלעדיו אין עדיין סיבוב */
const KEYS = Object.keys(SUITS), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
let renderer;
try { renderer = new WebGLRenderer({ canvas: view, alpha: true, antialias: true }); } catch (e) { room.classList.add('flat'); }
if (renderer) start();

function start() {
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 30), ray = new Raycaster(), loader = new TextureLoader();
  const tex = (src) => { const t = loader.load(src, wake); t.colorSpace = SRGBColorSpace; t.minFilter = LinearFilter; t.generateMipmaps = false; return t; };
  const flat = (o) => new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, ...o });
  const black = new MeshBasicMaterial({ color: 0x141414 }), metal = new MeshBasicMaterial({ color: 0x3a3a3a });
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.45, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  function shade(w, d, o) { const m = new Mesh(new PlaneGeometry(w, d), flat({ map: soft, opacity: o })); m.rotation.x = -Math.PI / 2; m.position.y = .002; m.renderOrder = -5; return m; }

  /* ---------- הדוגמן: קנבס שמצטייר מהפריימים האמיתיים ---------- */
  const H = 1.94, W = H * 630 / 1620, pw = innerWidth < 700 ? 420 : 630, ph = pw * 1620 / 630;
  const sheet = document.createElement('canvas'); sheet.width = pw; sheet.height = ph; const sx = sheet.getContext('2d', { willReadFrequently: false });
  const skin = new CanvasTexture(sheet); skin.colorSpace = SRGBColorSpace; skin.minFilter = LinearFilter; skin.generateMipmaps = false;
  const man = new Group(), body = new Mesh(new PlaneGeometry(W, H, 79, 202), flat({ map: skin })); body.position.set(-.069 * W, H / 2 - .024, 0); body.renderOrder = 20;
  /* תבליט: נפח עדין לגוף, לחליפות שאין להן עדיין סרטון סיבוב */
  const bump = new Image(); bump.onload = () => {
    const c = document.createElement('canvas'); c.width = 158; c.height = 405; const x = c.getContext('2d'); x.drawImage(bump, 0, 0); const d = x.getImageData(0, 0, 158, 405).data, g = body.geometry.attributes, p = g.position, uv = g.uv;
    for (let i = 0; i < p.count; i++) { const u = Math.min(157, uv.getX(i) * 158 | 0), v = Math.min(404, (1 - uv.getY(i)) * 405 | 0); p.setZ(i, d[(v * 158 + u) * 4] / 255 * .13); }
    p.needsUpdate = true; body.geometry.computeBoundingSphere(); wake();
  }; bump.src = 'room/depth.png';
  const manShadow = shade(.95, .34, 1); man.add(body, manShadow); scene.add(man);
  const pics = {};
  function pic(src) { if (!pics[src]) { const i = new Image(); const o = pics[src] = { i, ok: false }; o.p = new Promise(done => { i.onload = () => { o.ok = true; wake(); done(); }; i.onerror = () => done(); }); i.src = src; } return pics[src]; }
  const still = k => 'suits/' + k + '.webp?v=2', turn = n => 'turn/' + ('00' + n).slice(-3) + '.webp';
  const jump = pw === 420 ? 2 : 1;
  function frame(k, a) {   /* a: 0 חזית, 1 גב */
    const t = SUITS[k][5]; if (!t || a < .004) return pic(still(k));
    let n = Math.round(mix(t[0], t[1], a)); if (jump > 1 && n !== 107) n = clamp(Math.round(n / jump) * jump, t[0] ? 48 : 0, t[0] ? 106 : 46);
    const p = pic(turn(n)); if (p.ok) return p;
    for (let d = 1; d < 60; d++) for (const m of [n - d, n + d]) { const q = pics[turn(m)]; if (q && q.ok) return q; }
    return pic(still(k));
  }
  function warm(k) { const t = SUITS[k][5]; if (!t) return; for (let n = jump > 1 && t[0] ? 48 : Math.min(...t); n <= Math.max(...t); n += jump) pic(turn(n)); }

  /* ---------- הקולב ---------- */
  const rail = new Group(); scene.add(rail);
  const bar = new Mesh(new CylinderGeometry(.013, .013, 1, 12), black); rail.add(bar);
  const wires = [0, 1].map(() => { const m = new Mesh(new CylinderGeometry(.004, .004, 3, 6), metal); rail.add(m); return m; });
  const JH = 640 / 1620 * H, JW = JH * 518 / 640, TOP = 1;   /* הז'קט בדיוק בגודל שהוא על הדוגמן */
  const torso = new Vector3(body.position.x + ((371 / 630) - .5) * W, body.position.y + H / 2 - (255 + 320) / 1620 * H, .03);
  const ghost = tex('room/jacket-shadow.webp');
  const racks = KEYS.map((k, i) => {
    const g = new Group(), arm = new Group(), coat = new Mesh(new PlaneGeometry(JW, JH), flat({ map: tex('room/jacket-' + k + '.webp?v=2') })), sh = new Mesh(new PlaneGeometry(JW * 1.2, JH * 1.16), flat({ map: ghost, opacity: .2 }));
    const hook = new Mesh(new TorusGeometry(.028, .0045, 8, 20, Math.PI * 1.3), metal); hook.position.y = -.015; hook.rotation.z = -.5;
    const stem = new Mesh(new CylinderGeometry(.0045, .0045, .07, 6), metal); stem.position.y = -.075;
    const woodL = new Mesh(new BoxGeometry(.2, .02, .02), black), woodR = woodL.clone(); woodL.position.set(-.092, -.145, -.01); woodL.rotation.z = .38; woodR.position.set(.092, -.145, -.01); woodR.rotation.z = -.38;
    arm.add(hook, stem, woodL, woodR, sh, coat); g.add(arm); rail.add(g);
    coat.position.y = -.115 - JH / 2; sh.position.set(.05, -.14 - JH / 2, -.03);
    const r = { k, i, g, arm, coat, sh, swing: 0, v: 0, out: 0, want: 0, home: new Vector3(), wood: [hook, stem, woodL, woodR] }; coat.userData.r = r; return r;
  });
  const rackOf = k => racks.find(r => r.k === k);
  /* ז'קט באוויר: אותו ז'קט, בדרך בין הקולב לדוגמן */
  function flyer(k) { const m = new Mesh(new PlaneGeometry(JW, JH), flat({ map: rackOf(k).coat.material.map })); m.renderOrder = 60; m.visible = false; scene.add(m); return m; }

  /* ---------- מצב ---------- */
  let cur = 'black', angle = 0, aim = 0, spin = 0, wiggle = 0, wallNow = '#ededed', busy = false, drag = null, hover = null, idle = 0, touched = false;
  let zoom = 0, zoomTo = 0, zx = 0, zy = 1.4, mx = 0, my = 0, pmx = 0, pmy = 0, tall = false, base = {}, mix01 = 1, prev = null, drawn = '';
  let scale = 1, side = 1;
  function layout() {
    const w = room.clientWidth, h = room.clientHeight; tall = w / h < .95 || w < 900 && h > w;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); cam.aspect = w / h;
   
    /* הגובה נגזר מהמסך: הכפתור וההוראה נשארים מתחת לנעליים, והקולב מתחת לשם */
    const foot = tall ? 158 : 96, head = tall ? 86 : 10, size = (tall ? 2.54 : 2.17) / (1 - (foot + head) / h);
    base = { high: size, low: -foot / h * size };
    const visW = base.high * w / h;
    base.d = base.high / 2 / Math.tan(cam.fov * Math.PI / 360); base.y = base.low + base.high / 2; base.x = tall ? 0 : clamp(visW * .1, .1, .6);
    scale = tall ? Math.min(.86, visW * .47) : 1;
    /* מסילה: במחשב נכנסת לעומק מימין, בטלפון לרוחב מעל הראש */
    const R = tall ? visW / 2 - .02 : visW / 2 + base.x, a = tall ? new Vector3(-R, 2.5, -.55) : new Vector3(Math.max(.62, R * .42), 1.72, -1.15), b = tall ? new Vector3(R, 2.5, -.55) : new Vector3(R + .35, 1.72, .12);
    const mid = a.clone().lerp(b, .5), dir = b.clone().sub(a), len = dir.length();
    bar.position.copy(mid); bar.scale.set(1, len + .5, 1); bar.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize());
    wires.forEach((m, i) => { m.position.copy(a.clone().lerp(b, i ? .8 : .12)); m.position.y += 1.5; });
    racks.forEach((r, i) => { const t = tall ? (i + .5) / 7 * .86 + .07 : .05 + i * .1; r.home.copy(a.clone().lerp(b, t)); r.g.position.copy(r.home); r.g.scale.setScalar(scale); r.g.rotation.y = tall ? -.12 : -.42; const o = tall ? 2 + i : 2 + i; r.order = o; });
    wake();
  }
  function paint() {
    const f = frame(cur, angle), id = f.i.src + mix01.toFixed(3) + f.ok; if (id === drawn || !f.ok) return; drawn = id;
    sx.clearRect(0, 0, pw, ph);
    if (mix01 < 1 && prev && pics[still(prev)].ok) {   /* הבד החדש יורד מהכתפיים עד הנעליים */
      const y = mix(.14, 1, ease(mix01)) * ph;
      sx.save(); sx.beginPath(); sx.rect(0, y, pw, ph); sx.clip(); sx.drawImage(pics[still(prev)].i, 0, 0, pw, ph); sx.restore();
      sx.save(); sx.beginPath(); sx.rect(0, 0, pw, y); sx.clip(); sx.drawImage(f.i, 0, 0, pw, ph); sx.restore();
    } else sx.drawImage(f.i, 0, 0, pw, ph);
    skin.needsUpdate = true;
  }

  /* ---------- לבישה ---------- */
  const jobs = [];
  const run = (ms, fn) => new Promise(ok => { if (calm) { fn(1); wake(); return ok(); } const t0 = performance.now(); jobs.push(now => { const t = clamp((now - t0) / ms); fn(t); if (t === 1) { ok(); return true; } }); wake(); });
  function coatWorld(r) { const v = new Vector3(); r.coat.getWorldPosition(v); return v; }
  async function wear(k, from) {
    const r = rackOf(k); if (busy || k === cur) { if (r) r.want = 0; return; }
    busy = true; touched = true; zoomTo = 0; spin = 0; hint();
    const start = from || coatWorld(r), rotS = r.g.rotation.y, scS = scale; const fly = flyer(k); fly.visible = true; r.coat.visible = r.sh.visible = false; r.want = 0; r.v += 1.6; racks.forEach(o => { if (Math.abs(o.i - r.i) === 1) o.v += (o.i - r.i) * .9; });
    await pic(still(k)).p; await pic(still(cur)).p;
    if (angle > 0) { const a0 = angle; run(260, t => { angle = aim = a0 * (1 - ease(t)); }); }
    const end = torso.clone(); end.z = .12;
    await run(from ? 300 : 560, t => { const e = ease(t); fly.position.lerpVectors(start, end, e); fly.position.z += Math.sin(e * Math.PI) * .35; fly.rotation.y = rotS * (1 - e); fly.rotation.z = Math.sin(e * Math.PI) * .12; fly.scale.setScalar(mix(scS, 1, e)); });
    angle = aim = 0;
    const old = cur, back = rackOf(old), away = flyer(old); away.position.copy(torso); away.position.z = .05; away.renderOrder = 18; away.visible = true;
    prev = old; cur = k; mix01 = 0; room.classList.add('swap');
    const s = SUITS[k]; wallNow = s[3]; room.style.setProperty('--wall', s[3]);
    run(220, t => { fly.material.opacity = 1 - t; }).then(() => { scene.remove(fly); });
    back.coat.visible = back.sh.visible = false;
    run(620, t => { const e = ease(t), h = back.home.clone(); h.y -= (.115 + JH / 2) * scale; away.position.lerpVectors(torso, h, e); away.position.z += Math.sin(e * Math.PI) * -.25; away.rotation.y = back.g.rotation.y * e; away.scale.setScalar(mix(1, scale, e)); }).then(() => { scene.remove(away); back.coat.visible = back.sh.visible = true; back.v += .9; });
    tell();
    await run(520, t => { mix01 = t; });
    mix01 = 1; drawn = ''; busy = false; warm(k); wake();
  }
  function tell() {
    const s = SUITS[cur]; $('.name b').textContent = s[0]; $('.name span').textContent = s[1]; $('#suit-name').textContent = s[2];
    $('.parts').textContent = s[4] === 3 ? 'שלושה חלקים: ז׳קט, וסט ומכנסיים' : 'שני חלקים: ז׳קט ומכנסיים'; $('.deal .want').href = 'suit.html?suit=' + cur;
    document.querySelectorAll('.pick button').forEach((b, i) => b.setAttribute('aria-pressed', KEYS[i] === cur)); setTimeout(() => room.classList.remove('swap'), 260);
  }
  function hint() { if (touched) $('.how-to').classList.add('off'); }

  /* ---------- ידיים ---------- */
  const p2 = new Vector2(), v3 = new Vector3();
  function at(e) { const b = view.getBoundingClientRect(); p2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(p2, cam); }
  function onMan(h) { const f = frame(cur, angle), u = h.uv.x * pw | 0, y = (1 - h.uv.y) * ph | 0; return f.ok && sx.getImageData(clamp(u - 6, 0, pw - 13), clamp(y - 6, 0, ph - 13), 12, 12).data.some((v, i) => i % 4 === 3 && v > 90); }
  function pickAt(e) {
    at(e);
    const m = ray.intersectObject(body)[0]; if (m && onMan(m)) return { man: m.point.clone() };
    const c = ray.intersectObjects(racks.filter(r => r.coat.visible).map(r => r.coat)).sort((a, b) => b.object.userData.r.order - a.object.userData.r.order)[0];
    return c ? { rack: c.object.userData.r } : null;
  }
  function onPlane(z) { const t = (z - ray.ray.origin.z) / ray.ray.direction.z; return ray.ray.at(t, v3).clone(); }
  view.addEventListener('pointerdown', e => {
    if (busy || drag || e.button) return; const hit = pickAt(e); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, a0: angle, ...hit }; view.setPointerCapture(e.pointerId); view.classList.add('grabbing'); spin = 0; wake();
  });
  view.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { pmx = e.clientX / innerWidth * 2 - 1; pmy = e.clientY / innerHeight * 2 - 1; wake(); }
    if (!drag) { if (e.pointerType !== 'mouse') return; const h = pickAt(e), r = h && h.rack || null; if (r !== hover) { if (hover) hover.want = 0; hover = r; if (r && !busy) { r.want = 1; r.v += .5; } } view.classList.toggle('grab', !!r); view.classList.toggle('zoom', !!(h && h.man)); return; }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.moved = true;
    if (drag.rack) {
      at(e); const r = drag.rack; if (!drag.fly) { drag.fly = flyer(r.k); drag.fly.visible = true; r.coat.visible = r.sh.visible = false; r.v += 2; drag.fly.scale.setScalar(scale); pic(still(r.k)); }
      const q = onPlane(.3); drag.fly.position.copy(q); drag.fly.rotation.z = clamp(drag.fly.rotation.z * .8 - dx * .006, -.35, .35);
      drag.over = Math.abs(q.x - torso.x) < .42 && q.y > .2 && q.y < 2.05; drag.fly.scale.setScalar(mix(drag.fly.scale.x, drag.over ? 1.03 : Math.max(scale, .92), .25));
    } else {
      const turnIt = dx / Math.min(innerWidth, 900) * 2.3;
      if (SUITS[cur][5]) { if (angle < .01 && Math.abs(turnIt) > .0005) side = Math.sign(turnIt); angle = aim = clamp(angle + turnIt * side); spin = turnIt * side; }   /* משני הכיוונים מגיעים לגב */
      else wiggle += (clamp(wiggle + turnIt * 1.1, -.24, .24) - wiggle) * .7;   /* עד 14 מעלות: מעבר לזה הפנים מתעוותות */
      if (zoom > .5) zy = clamp(zy + dy / innerHeight * base.high * .5, .35, 1.75);
      touched = true;
    }
    wake();
  });
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; view.classList.remove('grabbing'); if (e.type === 'pointercancel' && !d.fly) return wake();   /* הדפדפן לקח את המחווה לגלילה */
    if (d.rack) {
      if (!d.moved) wear(d.rack.k);
      else if (d.over) { const p = d.fly.position.clone(); scene.remove(d.fly); wear(d.rack.k, p); }
      else { const f = d.fly, r = d.rack, s = f.position.clone(), z = f.rotation.z, sc = f.scale.x; run(380, t => { const q = ease(t), h = r.home.clone(); h.y -= (.115 + JH / 2) * scale; f.position.lerpVectors(s, h, q); f.rotation.z = z * (1 - q); f.rotation.y = r.g.rotation.y * q; f.scale.setScalar(mix(sc, scale, q)); }).then(() => { scene.remove(f); r.coat.visible = r.sh.visible = true; r.v += 1; }); }
    } else if (!d.moved) {
      if (zoomTo) zoomTo = 0; else if (d.man) { zoomTo = 1; zx = d.man.x * .6; zy = clamp(d.man.y, .35, 1.6); touched = true; hint(); }
    }
    wake();
  }
  /* נגיעה בחליפה (או בתקריב) שייכת לחדר. נגיעה בכל מקום אחר גוללת את הדף */
  view.addEventListener('touchstart', e => { if (e.touches.length > 1) return; const h = pickAt(e.touches[0]); if (h && (h.rack || zoomTo)) e.preventDefault(); }, { passive: false });
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('pointerleave', () => { if (hover) hover.want = 0; hover = null; wake(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { zoomTo = 0; wake(); } });
  const pick = $('.pick'); pick.innerHTML = KEYS.map(k => '<button type="button">' + SUITS[k][2] + '</button>').join('');
  [...pick.children].forEach((b, i) => { b.onclick = () => wear(KEYS[i]); });

  /* ---------- לולאה: רצה רק כשמשהו זז ---------- */
  let on = false, last = 0;
  function wake() { if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } }
  function loop(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; let live = false;
    for (let i = jobs.length; i--;) if (jobs[i](now)) jobs.splice(i, 1); live = jobs.length > 0;
    if (!drag && Math.abs(spin) > .0006) { angle = clamp(angle + spin); spin *= .93; live = true; }
    if (!(drag && !drag.rack)) { wiggle *= .9; if (Math.abs(wiggle) > .001) live = true; }
    racks.forEach(r => { r.out += (r.want - r.out) * .16; r.v += (-38 * r.swing - 2.1 * r.v) * dt; r.swing += r.v * dt; if (Math.abs(r.v) + Math.abs(r.swing) > .003 || Math.abs(r.want - r.out) > .004) live = true; r.arm.rotation.z = r.swing * .32; r.arm.position.z = r.out * .16; const lift = r.out > .5 ? 14 : 0; r.sh.renderOrder = (r.order + lift) * 2 - 14; r.coat.renderOrder = (r.order + lift) * 2 - 13; r.wood.forEach(m => { m.renderOrder = -13 + r.order; }); });
    const e = calm ? 1 : .09; zoom += (zoomTo - zoom) * e; if (Math.abs(zoomTo - zoom) > .002) live = true; room.classList.toggle('near', zoomTo > 0);
    if (!calm) { mx += (pmx - mx) * .07; my += (pmy - my) * .07; if (Math.abs(pmx - mx) + Math.abs(pmy - my) > .003) live = true; }
    body.scale.z = SUITS[cur][5] && mix01 === 1 ? .001 : 1; body.rotation.y = wiggle; room.style.setProperty('--mx', (-mx).toFixed(3));
    const z = ease(clamp(zoom)), d = mix(base.d, base.d * (tall ? .36 : .46), z);
    cam.position.set(mix(base.x + mx * .09, zx, z), mix(base.y - my * .03 + .05, zy, z), d); cam.lookAt(mix(base.x, zx, z), mix(base.y, zy, z), 0);
    cam.updateProjectionMatrix(); paint(); renderer.render(scene, cam);
    if (live || drag) requestAnimationFrame(loop); else on = false;
  }
  rackOf('black').coat.visible = rackOf('black').sh.visible = false;
  new ResizeObserver(layout).observe(room); layout(); pic(still('black')).p.then(() => { warm('black'); tell(); });
  /* פעם אחת בכניסה הוא מסתובב לבד עד הצד וחוזר */
  if (!calm) Promise.all([pic(still('black')).p, pic(turn(24)).p]).then(() => setTimeout(() => { if (!touched && !drag && !busy) run(2600, t => { if (!touched && !drag && cur === 'black') angle = .52 * Math.sin(Math.PI * ease(t)); }); }, 900));
  /* רמז בתוך העולם: חליפה אחת מתנדנדת עד שנוגעים */
  if (!calm) { let n = 0; const t = setInterval(() => { if (touched || n++ > 5) return clearInterval(t); const r = racks[[1, 0, 3][n % 3]]; r.v += 1.5; wake(); }, 2600); }
  new IntersectionObserver(x => { if (!x[0].isIntersecting && zoomTo) { zoomTo = 0; wake(); } }).observe(room);
  window.__room = { wear, get s() { return { cur, angle, zoom, busy, on }; } };
}
