// The 3D control room. A round room with one curved screen per project, seen from inside.
// The page's scroll position decides where the visitor stands: see ControlRoom.jsx.
// Everything is unlit (light is painted into textures and glows), which keeps it fast on phones.
import * as THREE from 'three';

const SCREEN = { h: 2.9, w: 4.64, y: 2.35, r: 13.6 }; // metres; r is the distance from the middle of the room
const WALL = SCREEN.r + 0.3;
const DESK = SCREEN.r - 2.5;
const EYE = 1.75;
const PETROL = '#0f272b';
const CORAL = '#ff7a5c';
const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Upright cylinder slice centred on angle 0 (looking along +z), facing inwards.
function arc(radius, width, height, segments = 32) {
  const angle = width / radius;
  const g = new THREE.CylinderGeometry(radius, radius, height, segments, 1, true, -angle / 2, angle);
  g.scale(-1, 1, 1); // seen from inside, the picture must not be mirrored
  return g;
}

const basic = (options) => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...options });

const wallTexture = () => paint(128, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0a1a1d');
  g.addColorStop(0.35, '#17373c');
  g.addColorStop(0.75, '#122c31');
  g.addColorStop(0.93, '#2a3a3a');
  g.addColorStop(1, '#6d4438');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  // Acoustic slats
  for (let x = 0; x < w; x += 16) {
    c.fillStyle = 'rgba(0,0,0,.42)';
    c.fillRect(x, 0, 5, h);
    c.fillStyle = 'rgba(190,225,222,.07)';
    c.fillRect(x + 5, 0, 2, h);
  }
});

const glowTexture = () => paint(256, 256, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,.85)');
  g.addColorStop(0.45, 'rgba(255,255,255,.3)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
});

function wallText(fontFamily, title, line, accent) {
  return paint(1024, 512, (c, w, h) => {
    c.textAlign = 'center';
    c.fillStyle = '#f2f6f5';
    let size = 132;
    do { size -= 4; c.font = `800 ${size}px ${fontFamily}`; } while (c.measureText(title).width > w - 60);
    c.fillText(title, w / 2, h / 2);
    c.fillStyle = accent;
    c.font = `600 44px ${fontFamily}`;
    c.fillText(line, w / 2, h / 2 + 84);
  });
}

// A tiny copy of the photo: stretched back up it reads as a soft reflection, and its average gives the glow colour.
function softCopy(image) {
  let colour;
  const texture = paint(20, 14, (c, w, h) => {
    c.drawImage(image, 0, 0, w, h);
    const d = c.getImageData(0, 0, w, h).data;
    const sum = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k += 1) sum[k] += d[i + k];
    const n = d.length / 4;
    colour = new THREE.Color().setRGB(sum[0] / n / 255, sum[1] / n / 255, sum[2] / n / 255, THREE.SRGBColorSpace);
  });
  return { texture, colour };
}

// `lead` is how many stops (hero, about) come before the first screen.
export async function createRoom({ canvas, screens, lead, onStop, onPick, onPhoto, onLost }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'sans-serif';
  const loader = new THREE.TextureLoader();
  const loads = screens.map((s) => loader.loadAsync(small ? s.thumb : s.photo));
  loads.forEach((load) => load.catch(() => {}).then(onPhoto)); // failures are handled where each photo is used
  // Open the room once the first screens are ready; the rest arrive while the visitor walks.
  await Promise.all([
    ...loads.slice(0, 2).map((load) => load.catch(() => {})),
    document.fonts.load(`800 100px ${fontFamily}`).catch(() => {}),
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#071416');
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);

  const stops = lead + screens.length + 1; // the last stop is the door
  const STEP = (Math.PI * 2) / stops;
  const dimmed = []; // materials that follow the house lights: [material, base colour]
  const house = (material) => { dimmed.push([material, material.color.clone()]); return material; };
  const place = (object, stop, y = 0) => { object.rotation.y = -stop * STEP; object.position.y = y; return object; };

  const room = new THREE.Group(); // everything that also shows in the floor
  const wallMap = wallTexture();
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.repeat.set(80, 1);
  wallMap.anisotropy = 8;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(WALL, WALL, 5.2, 128, 1, true), house(basic({ map: wallMap })));
  wall.position.y = 2.6;
  scene.add(wall);

  // Cove light where the wall meets the floor
  const cove = new THREE.Mesh(new THREE.CylinderGeometry(WALL - 0.03, WALL - 0.03, 0.05, 96, 1, true), house(basic({ color: CORAL })));
  cove.position.y = 0.03;
  scene.add(cove);

  // Ceiling with a ring light
  const ceiling = new THREE.Mesh(new THREE.CircleGeometry(WALL, 64), house(basic({ color: '#0a1b1e' })));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 5.2;
  const ring = new THREE.Mesh(new THREE.RingGeometry(SCREEN.r - 3.1, SCREEN.r - 3.02, 128), house(basic({ color: '#dff3ef' })));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 5.15;
  scene.add(ceiling, ring);

  // Floor: translucent, over a mirrored copy of the screens
  const floorMap = paint(512, 512, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, '#0a191c');
    g.addColorStop(0.8, '#102629');
    g.addColorStop(1, '#4a372f');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(WALL, 96), house(basic({ map: floorMap, transparent: true, opacity: 0.8, depthWrite: false })));
  floor.rotation.x = -Math.PI / 2;
  floor.renderOrder = 2;
  scene.add(floor);

  // Operator desk running round the room, with rows of small lamps
  const desk = new THREE.Mesh(new THREE.CylinderGeometry(DESK, DESK + 0.2, 0.72, 128, 1, true), house(basic({ color: '#0b1c1f' })));
  desk.position.y = 0.36;
  desk.renderOrder = 3;
  const top = new THREE.Mesh(new THREE.RingGeometry(DESK, DESK + 0.6, 128), house(basic({ color: '#1b3d42' })));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.73;
  top.renderOrder = 3;
  const lampCount = 420;
  const lamps = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.055, 0.035), house(basic({ color: '#ffffff' })), lampCount);
  const m = new THREE.Matrix4();
  const flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
  const lampColours = [CORAL, '#8fe0d2', '#8fe0d2', '#3c6a6c', '#3c6a6c', '#f2f6f5'].map((x) => new THREE.Color(x));
  for (let i = 0; i < lampCount; i += 1) {
    const a = (Math.floor(i / 4) / (lampCount / 4)) * Math.PI * 2 + ((i * 7) % 5) * 0.004;
    const r = DESK + 0.12 + (i % 4) * 0.11;
    m.makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0.745, r)).multiply(flat);
    lamps.setMatrixAt(i, m);
    lamps.setColorAt(i, lampColours[(i * 13 + Math.floor(i / 9)) % lampColours.length]);
  }
  lamps.renderOrder = 4;
  scene.add(desk, top, lamps);

  // Screens
  const glowMap = glowTexture();
  const hit = [];
  let disposed = false;
  const units = screens.map((_, i) => {
    const unit = place(new THREE.Group(), i + lead);
    const frame = new THREE.Mesh(arc(SCREEN.r + 0.06, SCREEN.w + 0.16, SCREEN.h + 0.16), house(basic({ color: '#030808' })));
    const picture = new THREE.Mesh(arc(SCREEN.r, SCREEN.w, SCREEN.h), basic());
    const glow = new THREE.Mesh(arc(SCREEN.r + 0.15, SCREEN.w * 1.75, SCREEN.h * 1.75), basic({
      map: glowMap, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    const standby = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), basic({ color: CORAL }));
    frame.position.y = SCREEN.y;
    picture.position.y = SCREEN.y;
    glow.position.y = SCREEN.y;
    standby.position.set(0, SCREEN.y - SCREEN.h / 2 - 0.045, SCREEN.r - 0.02);
    picture.userData.index = i;
    frame.userData.index = i;
    hit.push(picture, frame);
    unit.add(glow, frame, picture, standby);
    scene.add(unit);

    const mirror = new THREE.Mesh(picture.geometry, basic());
    mirror.scale.y = -1;
    place(mirror, i + lead, -SCREEN.y);
    room.add(mirror);
    const state = { picture, glow, mirror, standby, level: 0, on: false, ready: false };
    loads[i].then((photo) => {
      if (disposed) { photo.dispose(); return; }
      photo.colorSpace = THREE.SRGBColorSpace;
      photo.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const { texture, colour } = softCopy(photo.image);
      Object.assign(picture.material, { map: photo, needsUpdate: true });
      Object.assign(mirror.material, { map: texture, needsUpdate: true });
      glow.material.color.copy(colour);
      state.ready = true;
      wake();
    }).catch(() => {}); // a missing photo leaves that screen on standby
    return state;
  });
  scene.add(room);

  // The door to the field notes
  const doorStop = stops - 1;
  const doorMap = paint(256, 384, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f4fbf9');
    g.addColorStop(1, '#b9d8d3');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const door = place(new THREE.Group(), doorStop);
  const opening = new THREE.Mesh(arc(SCREEN.r, 1.9, 3), house(basic({ map: doorMap })));
  opening.position.y = 1.5;
  const doorGlow = new THREE.Mesh(arc(SCREEN.r + 0.1, 6, 6), house(basic({ map: glowMap, color: '#5b8d88', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
  doorGlow.position.y = 1.7;
  const sign = new THREE.Mesh(arc(SCREEN.r - 0.02, 2.6, 1.3), house(basic({ map: wallText(fontFamily, 'Field notes', 'This way', '#8fe0d2'), transparent: true, depthWrite: false })));
  sign.position.y = 3.65;
  door.add(doorGlow, opening, sign);
  scene.add(door);
  const doorMirror = new THREE.Mesh(opening.geometry, house(basic({ color: '#7fa39e' })));
  room.add(place(doorMirror, doorStop, -1.5));

  // Signals drifting in front of the hero and about text, joined when they pass close by
  const nodeCount = small ? 34 : 62;
  const REACH = small ? 1.5 : 1.75;
  const nodes = Array.from({ length: nodeCount }, () => ({
    x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: -5 - Math.random() * 2, vx: (Math.random() - 0.5) * 0.09, vy: (Math.random() - 0.5) * 0.09,
  }));
  const nodeAt = new THREE.BufferAttribute(new Float32Array(nodeCount * 3), 3);
  const linkCount = nodeCount * 6;
  const linkAt = new THREE.BufferAttribute(new Float32Array(linkCount * 6), 3);
  const linkColour = new THREE.BufferAttribute(new Float32Array(linkCount * 6), 3);
  const dots = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', nodeAt), new THREE.PointsMaterial({
    map: glowMap, color: '#dff3ef', size: 0.13, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', linkAt).setAttribute('color', linkColour),
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  const signals = new THREE.Group();
  [links, dots].forEach((o) => { o.frustumCulled = false; o.renderOrder = 10; signals.add(o); });
  camera.add(signals);
  scene.add(camera);
  const drift = (dt, shown) => {
    signals.visible = shown > 0.01;
    if (!signals.visible) return;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 6.4;
    const halfW = halfH * camera.aspect;
    nodes.forEach((n, i) => {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (Math.abs(n.x) > 1.05) n.x = -Math.sign(n.x) * 1.05;
      if (Math.abs(n.y) > 1.05) n.y = -Math.sign(n.y) * 1.05;
      nodeAt.setXYZ(i, n.x * halfW, n.y * halfH, n.z);
    });
    let used = 0;
    const colour = (v) => linkColour.setXYZ(v[0], 0.56 * v[1], 0.88 * v[1], 0.82 * v[1]);
    for (let i = 0; i < nodeCount; i += 1) {
      for (let j = i + 1; j < nodeCount && used < linkCount; j += 1) {
        const near = 1 - Math.hypot(nodeAt.getX(i) - nodeAt.getX(j), nodeAt.getY(i) - nodeAt.getY(j), (nodeAt.getZ(i) - nodeAt.getZ(j)) * 0.5) / REACH;
        if (near > 0) {
          linkAt.setXYZ(used * 2, nodeAt.getX(i), nodeAt.getY(i), nodeAt.getZ(i));
          linkAt.setXYZ(used * 2 + 1, nodeAt.getX(j), nodeAt.getY(j), nodeAt.getZ(j));
          colour([used * 2, near]);
          colour([used * 2 + 1, near]);
          used += 1;
        }
      }
    }
    links.geometry.setDrawRange(0, used * 2);
    nodeAt.needsUpdate = true;
    linkAt.needsUpdate = true;
    linkColour.needsUpdate = true;
    dots.material.opacity = shown;
    links.material.opacity = shown * 0.75;
  };

  // ── Walking ────────────────────────────────────────────────────────────────
  let target = 0; // where the visitor is heading, in stops (fractions between screens)
  let at = 0;
  let lights = 0;
  let lightsTo = 0;
  let back = null; // camera distance from the middle of the room, towards the current screen
  let stand = 2.4;
  let lookX = 0;
  let lookY = 0;
  let pointer = { x: 0, y: 0 };
  let current = -1;
  let shown = true; // false while the room is scrolled off the page or behind a project panel
  let through = 0; // 0 in front of the door, 1 past it
  let throughTo = 0;
  let frame = 0;
  let last = 0;

  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Stand back far enough for a whole screen to fit, whatever the window shape.
    camera.fov = camera.aspect < 0.8 ? 58 : 50;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const needed = Math.max((SCREEN.w * 0.54) / (half * camera.aspect), (SCREEN.h * 0.95) / half);
    stand = clamp(SCREEN.r - needed, 0, DESK - 3.2);
    if (back === null) back = stand - 7; // the visitor walks in from the far side
    camera.updateProjectionMatrix();
    wake();
  };

  const pose = () => {
    const a = at * STEP;
    const dir = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    camera.position.copy(dir).multiplyScalar(back + (SCREEN.r - 0.45 - back) * through * through);
    camera.position.y = EYE;
    const side = new THREE.Vector3(dir.z, 0, -dir.x);
    const aim = dir.clone().multiplyScalar(SCREEN.r).addScaledVector(side, lookX * 0.5);
    aim.y = 1.95 + lookY * 0.25 - through * 0.3;
    camera.lookAt(aim);
  };

  const tick = (now) => {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    at = damp(at, target, 6, dt);
    through = damp(through, throughTo, 7, dt);
    lights = damp(lights, lightsTo, 1.6, dt);
    back = damp(back, stand, 1.9, dt);
    lookX = damp(lookX, pointer.x, 4, dt);
    lookY = damp(lookY, pointer.y, 4, dt);
    pose();

    dimmed.forEach(([material, base]) => material.color.copy(base).multiplyScalar(0.04 + lights * 0.96));
    let moving = Math.abs(at - target) > 0.0004 || Math.abs(lights - lightsTo) > 0.004 || Math.abs(back - stand) > 0.004 || Math.abs(through - throughTo) > 0.001
      || Math.abs(lookX - pointer.x) > 0.004 || Math.abs(lookY - pointer.y) > 0.004;

    units.forEach((u, i) => {
      if (!u.on && u.ready && lights > 0.45 && Math.abs(at - (i + lead)) < 0.72) u.on = true;
      const goal = u.on ? 1 : 0;
      if (Math.abs(u.level - goal) > 0.001) moving = true;
      u.level = damp(u.level, goal, 3.4, dt);
      // Switching on: a bright line opens into the full picture, then settles.
      const openY = u.on ? clamp(u.level * 2.2, 0.012, 1) : 0.0001;
      const flash = 1 + Math.sin(clamp(u.level, 0, 1) * Math.PI) * 0.9;
      const near = 0.55 + 0.45 * clamp(1.25 - Math.abs(at - (i + lead)), 0, 1);
      const power = u.level > 0 ? flash * near : 0;
      u.picture.scale.y = openY;
      u.mirror.scale.y = -openY;
      u.picture.material.color.setScalar(power);
      u.mirror.material.color.setScalar(power * 0.8);
      u.glow.material.opacity = u.level * near * 0.85;
      u.standby.visible = !u.on;
    });

    const signal = clamp(lead - 0.4 - at, 0, 1) * lights;
    drift(dt, signal);
    if (signal > 0.01) moving = true;

    if (disposed) return;
    const nearest = Math.round(target);
    if (nearest !== current) { current = nearest; onStop(current); }
    renderer.render(scene, camera);
    if (moving) wake();
  };
  function wake() {
    if (!frame && shown) frame = requestAnimationFrame(tick);
  }

  const ray = new THREE.Raycaster();
  const pick = (e) => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    return ray.intersectObjects(hit, false)[0]?.object.userData.index;
  };
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer = { x: (e.clientX / canvas.clientWidth) * 2 - 1, y: 1 - (e.clientY / canvas.clientHeight) * 2 };
    canvas.style.cursor = pick(e) === undefined ? '' : 'pointer';
    wake();
  };
  const onClick = (e) => {
    const index = pick(e);
    if (index !== undefined) onPick(index, Math.abs(at - (index + lead)) < 0.35);
  };
  const onContextLost = (e) => { e.preventDefault(); onLost(); };

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('webglcontextlost', onContextLost);
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  fit();

  return {
    enter() { lightsTo = 1; last = performance.now(); wake(); },
    // Head for a stop (fractions are between stops); `door` 0 to 1 goes through the last one.
    walkTo(stop, door = 0, instant = false) {
      target = stop;
      throughTo = door;
      if (instant) {
        at = stop;
        through = door;
        units.forEach((u, i) => { if (i + lead === Math.round(stop) && u.ready) { u.on = true; u.level = 1; } });
      }
      wake();
    },
    show(value) {
      if (shown === value) return;
      shown = value;
      if (value) { last = performance.now(); wake(); } else { cancelAnimationFrame(frame); frame = 0; }
    },
    // Where a project's screen sits on the page, for the "grow into panel" transition.
    screenRect(index) {
      at = index + lead;
      target = at;
      through = 0;
      lookX = 0;
      lookY = 0;
      pointer = { x: 0, y: 0 };
      pose();
      camera.updateMatrixWorld();
      const b = canvas.getBoundingClientRect();
      const a = SCREEN.w / SCREEN.r / 2;
      const local = [[-a, 1], [a, 1], [-a, -1], [a, -1]].map(([angle, v]) => {
        const p = new THREE.Vector3(Math.sin(angle) * SCREEN.r, SCREEN.y + (v * SCREEN.h) / 2, Math.cos(angle) * SCREEN.r)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), -at * STEP)
          .project(camera);
        return [b.left + ((p.x + 1) / 2) * b.width, b.top + ((1 - p.y) / 2) * b.height];
      });
      const xs = local.map((p) => p[0]);
      const ys = local.map((p) => p[1]);
      wake();
      return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      shown = false; // stops wake() from scheduling again
      resize.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
