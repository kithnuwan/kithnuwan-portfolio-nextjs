// The 3D walk: a meeting room with a long table, then a door into a broadcast studio.
// The page's scroll position decides where the visitor stands: see ControlRoom.jsx.
// Axes: the visitor starts at z = 0 looking along +z, with +x on their left. The studio is behind
// the starting wall, along -z. Walls and pictures are unlit with painted light; furniture uses
// two cheap lights and no shadows, which keeps phones fast.
import * as THREE from 'three';
import { FIRST, IN_MEETING, STUDIO_DOOR, STUDIO_VIEW, WAY_OUT, stopOf } from '@/lib/room';

const SCREEN = { w: 3.6, h: 2.25, y: 2.2 };
const ROOM = { x: 5.5, z: 17, h: 4.1 }; // half width, length, height
const STUDIO = { x: 6.2, z: 17, h: 5.4 };
const DOOR = { x: -2.4, w: 2.5, h: 2.9 };
const EXIT_X = 2.6;
const EYE = 1.65;
const CORAL = '#ff7a5c';
const MINT = '#8fe0d2';
const TURN = Math.PI / 2;

const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// Where each screen hangs: position on the wall and the direction the visitor faces to see it.
const PLACES = [
  { x: ROOM.x, z: 3.6, yaw: TURN }, { x: ROOM.x, z: 8.5, yaw: TURN }, { x: ROOM.x, z: 13.4, yaw: TURN },
  { x: 0, z: ROOM.z, yaw: 0 },
  { x: -ROOM.x, z: 13.4, yaw: -TURN }, { x: -ROOM.x, z: 8.5, yaw: -TURN }, { x: -ROOM.x, z: 3.6, yaw: -TURN },
  { x: -STUDIO.x, z: -5.6, yaw: -TURN }, { x: -STUDIO.x, z: -11, yaw: -TURN },
  { x: 0, z: -STUDIO.z, yaw: -2 * TURN },
  { x: STUDIO.x, z: -11, yaw: -3 * TURN }, { x: STUDIO.x, z: -5.6, yaw: -3 * TURN },
];

function paint(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = 8;
  }
  return t;
}

const fade = (c, x0, y0, x1, y1, stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  return g;
};

// Walnut slats, washed with light from the ceiling cove
const walnut = (c, w, h) => {
  c.fillStyle = fade(c, 0, 0, 0, h, [[0, '#a87a55'], [0.18, '#7b563b'], [0.6, '#4b3426'], [1, '#2c2019']]);
  c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) {
    c.fillStyle = 'rgba(10,5,2,.55)';
    c.fillRect(x, 0, 5, h);
    c.fillStyle = 'rgba(255,220,180,.09)';
    c.fillRect(x + 5, 0, 2, h);
  }
};

// Dark acoustic panels, lit teal from the floor
const acoustic = (c, w, h) => {
  c.fillStyle = fade(c, 0, 0, 0, h, [[0, '#060d0f'], [0.5, '#0d1f23'], [0.88, '#1c4b50'], [1, '#4aa39b']]);
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(0,0,0,.6)';
  c.lineWidth = 5;
  for (let y = 0; y <= h; y += h / 5) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeRect(0, 0, w, h);
};

const roundGlow = (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,.85)');
  g.addColorStop(0.45, 'rgba(255,255,255,.3)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
};

const lettering = (font, title, line, accent, ground) => (c, w, h) => {
  if (ground) { c.fillStyle = ground; c.fillRect(0, 0, w, h); }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#f2f6f5';
  let size = Math.round(h * (line ? 0.42 : 0.7));
  do { size -= 4; c.font = `800 ${size}px ${font}`; } while (c.measureText(title).width > w * 0.92);
  c.fillText(title, w / 2, h * (line ? 0.4 : 0.53));
  if (line) {
    c.fillStyle = accent;
    c.font = `600 ${Math.round(h * 0.15)}px ${font}`;
    c.fillText(line, w / 2, h * 0.78);
  }
};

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

export async function createRoom({ canvas, screens, onStop, onPick, onPhoto, onLost }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const font = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'sans-serif';
  const loader = new THREE.TextureLoader();
  const loads = screens.map((s) => loader.loadAsync(small ? s.thumb : s.photo));
  loads.forEach((load) => load.catch(() => {}).then(onPhoto)); // failures are handled where each photo is used
  // Open the doors once the first screens are ready; the rest arrive while the visitor walks.
  await Promise.all([
    ...loads.slice(0, 2).map((load) => load.catch(() => {})),
    document.fonts.load(`800 100px ${font}`).catch(() => {}),
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050e10');
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
  const meeting = new THREE.Group();
  const studio = new THREE.Group();
  scene.add(meeting, studio);

  // ── Materials and small helpers ────────────────────────────────────────────
  const dimmed = []; // unlit materials that follow the house lights: [material, base colour]
  const flat = (options) => {
    const material = new THREE.MeshBasicMaterial(options);
    dimmed.push([material, material.color.clone()]);
    return material;
  };
  const solid = (color) => new THREE.MeshLambertMaterial({ color });
  const glowMap = paint(256, 256, roundGlow);
  const light = (color, opacity = 1) => flat({ map: glowMap, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const add = (group, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0, 'YXZ');
    group.add(mesh);
    return mesh;
  };
  const plane = (w, h) => new THREE.PlaneGeometry(w, h);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // The same part many times over in one draw call. Each place is [x, y, z, turn].
  const many = (group, geometry, material, places) => {
    const mesh = new THREE.InstancedMesh(geometry, material, places.length);
    const at = new THREE.Object3D();
    places.forEach(([x, y, z, turn = 0], i) => {
      at.position.set(x, y, z);
      at.rotation.y = turn;
      at.updateMatrix();
      mesh.setMatrixAt(i, at.matrix);
    });
    group.add(mesh);
    return mesh;
  };
  // A wall seen from inside a room; `turn` is the way it faces.
  const wall = (group, draw, length, height, x, z, turn, y = height / 2, lift = 0, full = height) => {
    const map = paint(256, 512, draw, [length / (draw === walnut ? 2.4 : 1.6), height / full]);
    map.offset.y = lift / full;
    return add(group, plane(length, height), flat({ map }), x, y, z, 0, turn);
  };
  // A wall with a doorway in it, built from three pieces.
  const doorWall = (group, draw, half, height, z, turn) => {
    const left = half - (DOOR.x + DOOR.w / 2);
    const right = half + (DOOR.x - DOOR.w / 2);
    wall(group, draw, left, height, half - left / 2, z, turn);
    wall(group, draw, right, height, -half + right / 2, z, turn);
    wall(group, draw, DOOR.w, height - DOOR.h, DOOR.x, z, turn, (height + DOOR.h) / 2, DOOR.h, height);
  };

  const sky = new THREE.HemisphereLight('#fff1e2', '#1a2a2c', 0);
  const key = new THREE.DirectionalLight('#ffd9b8', 0);
  key.position.set(2, 6, 3);
  scene.add(sky, key);

  // ── Meeting room ───────────────────────────────────────────────────────────
  wall(meeting, walnut, ROOM.z, ROOM.h, ROOM.x, ROOM.z / 2, -TURN);
  wall(meeting, walnut, ROOM.z, ROOM.h, -ROOM.x, ROOM.z / 2, TURN);
  wall(meeting, walnut, ROOM.x * 2, ROOM.h, 0, ROOM.z, Math.PI);
  doorWall(meeting, walnut, ROOM.x, ROOM.h, 0, 0);
  const carpet = paint(128, 128, (c, w) => {
    c.fillStyle = '#17282b';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i += 1) {
      c.fillStyle = i % 2 ? 'rgba(150,190,190,.06)' : 'rgba(0,0,0,.2)';
      c.fillRect((i * 37) % w, (i * 53) % w, 3, 2);
    }
  }, [8, 12]);
  add(meeting, plane(ROOM.x * 2, ROOM.z), flat({ map: carpet }), 0, 0, ROOM.z / 2, -TURN);
  add(meeting, plane(ROOM.x * 2, ROOM.z), flat({ color: '#1d2526' }), 0, ROOM.h, ROOM.z / 2, TURN);
  // Light frame above the table, and the warm cove round the ceiling
  const frameLight = flat({ color: '#fff4e4' });
  [[1.55, 0.09, 11.2], [-1.55, 0.09, 11.2]].forEach(([x, w, l]) => add(meeting, box(w, 0.05, l), frameLight, x, ROOM.h - 0.12, 8.5));
  [2.9, 14.1].forEach((z) => add(meeting, box(3.19, 0.05, 0.09), frameLight, 0, ROOM.h - 0.12, z));
  add(meeting, plane(6.4, 15), light('#c99b72', 0.5), 0, ROOM.h - 0.03, 8.5, TURN);
  const cove = flat({ color: '#ffc18f' });
  [ROOM.x - 0.03, -ROOM.x + 0.03].forEach((x) => add(meeting, box(0.03, 0.04, ROOM.z), cove, x, ROOM.h - 0.03, ROOM.z / 2));
  // Ceiling microphones
  [5.4, 8.5, 11.6].forEach((z) => add(meeting, box(0.62, 0.05, 0.62), flat({ color: '#dfe7e6' }), 0, ROOM.h - 0.1, z));

  // Table, chairs, microphones and the touch panel
  const TABLE = { z: 8.5, l: 10.4, w: 2.1, h: 0.75 };
  const tableTop = new THREE.CylinderGeometry(1, 1, 0.06, 64);
  const topMap = paint(256, 512, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, w, 0, [[0, '#8b5f3f'], [0.5, '#c08a60'], [1, '#8b5f3f']]);
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i += 1) {
      c.fillStyle = `rgba(60,30,12,${0.05 + (i % 5) * 0.02})`;
      c.fillRect((i * 41) % w, 0, 2 + (i % 3), h);
    }
    c.fillStyle = 'rgba(255,240,220,.28)'; // the light frame, reflected
    c.fillRect(w * 0.12, h * 0.08, 5, h * 0.84);
    c.fillRect(w * 0.86, h * 0.08, 5, h * 0.84);
  });
  add(meeting, plane(TABLE.w + 2.6, TABLE.l + 2.4), flat({ map: glowMap, color: '#000000', transparent: true, depthWrite: false }), 0, 0.01, TABLE.z, -TURN);
  const top = add(meeting, tableTop, [solid('#5d3e29'), flat({ map: topMap }), solid('#2a1c13')], 0, TABLE.h, TABLE.z);
  top.scale.set(TABLE.w / 2, 1, TABLE.l / 2);
  [-3.2, 0, 3.2].forEach((dz) => add(meeting, box(0.7, TABLE.h - 0.05, 0.9), solid('#1f1713'), 0, (TABLE.h - 0.05) / 2, TABLE.z + dz));
  const seats = [];
  for (let i = 0; i < 7; i += 1) {
    const z = TABLE.z - 3.9 + i * 1.3;
    const reach = (TABLE.w / 2) * Math.sqrt(1 - ((z - TABLE.z) / (TABLE.l / 2)) ** 2) + 0.42;
    seats.push([reach, z, 0.08 * ((i % 3) - 1)], [-reach, z, Math.PI + 0.08 * ((i % 2) - 0.5)]);
  }
  const part = (forward, y, lean = 0) => seats.map(([x, z, turn]) => [x + Math.cos(turn) * forward, y, z - Math.sin(turn) * forward, turn + lean]);
  const leather = solid('#1b2a2d');
  const metal = solid('#8b9797');
  many(meeting, box(0.5, 0.09, 0.52), leather, part(0, 0.47));
  many(meeting, box(0.07, 0.62, 0.48), leather, part(0.27, 0.8));
  many(meeting, box(0.34, 0.03, 0.05), metal, [...part(0.02, 0.66).map(([x, y, z, t]) => [x, y, z + 0.28, t]), ...part(0.02, 0.66).map(([x, y, z, t]) => [x, y, z - 0.28, t])]);
  many(meeting, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), metal, part(0, 0.23));
  many(meeting, new THREE.CylinderGeometry(0.27, 0.3, 0.04, 14), metal, part(0, 0.04));
  const deskTop = TABLE.h + 0.035;
  many(meeting, new THREE.CylinderGeometry(0.07, 0.09, 0.03, 16), solid('#22292a'), [-3, -1, 1, 3].map((dz) => [0, deskTop + 0.01, TABLE.z + dz]));
  many(meeting, box(0.32, 0.012, 0.22), solid('#a9b4b4'), [[0.62, deskTop, 6.1], [-0.66, deskTop, 7.9], [0.64, deskTop, 10.4], [-0.6, deskTop, 11.4]]);
  many(meeting, plane(0.32, 0.21), flat({ color: '#4d8f95', side: THREE.DoubleSide }), [[0.47, deskTop + 0.11, 6.1, -TURN], [-0.51, deskTop + 0.11, 7.9, TURN], [0.49, deskTop + 0.11, 10.4, -TURN], [-0.45, deskTop + 0.11, 11.4, TURN]]);
  add(meeting, box(0.36, 0.02, 0.24), solid('#111717'), 0, deskTop + 0.1, 4.3, -0.5, Math.PI);
  add(meeting, plane(0.32, 0.2), flat({ color: '#7fd6cb' }), 0, deskTop + 0.115, 4.29, -0.5, Math.PI);

  // ── Broadcast studio ───────────────────────────────────────────────────────
  wall(studio, acoustic, STUDIO.z, STUDIO.h, STUDIO.x, -STUDIO.z / 2, -TURN);
  wall(studio, acoustic, STUDIO.z, STUDIO.h, -STUDIO.x, -STUDIO.z / 2, TURN);
  wall(studio, acoustic, STUDIO.x * 2, STUDIO.h, 0, -STUDIO.z, 0);
  doorWall(studio, acoustic, STUDIO.x, STUDIO.h, -0.08, Math.PI);
  add(studio, plane(STUDIO.x * 2, STUDIO.z), flat({ color: '#04090a' }), 0, STUDIO.h, -STUDIO.z / 2, TURN);
  // Gloss floor: translucent, over upside-down copies of the bright things
  const mirrored = new THREE.Group();
  mirrored.scale.y = -1;
  studio.add(mirrored);
  const gloss = add(studio, plane(STUDIO.x * 2, STUDIO.z), flat({ color: '#081417', transparent: true, opacity: 0.84, depthWrite: false }), 0, 0, -STUDIO.z / 2, -TURN);
  gloss.renderOrder = 2;
  const rim = flat({ color: MINT });
  [[STUDIO.x - 0.03, 0.03, STUDIO.z, -STUDIO.z / 2], [-STUDIO.x + 0.03, 0.03, STUDIO.z, -STUDIO.z / 2], [0, STUDIO.x * 2, 0.03, -STUDIO.z + 0.03]].forEach(([x, w, d, z]) => {
    add(studio, box(w, 0.04, d), rim, x, 0.03, z);
  });

  // Lighting grid, lamps and their beams
  const steel = solid('#4b5b5e');
  const pipe = (length) => new THREE.CylinderGeometry(0.045, 0.045, length, 8).rotateZ(TURN);
  many(studio, pipe(STUDIO.x * 2), steel, [-3.4, -6.4, -9.4, -12.4].map((z) => [0, STUDIO.h - 0.75, z]));
  many(studio, pipe(12), steel, [-3.6, 0, 3.6].map((x) => [x, STUDIO.h - 0.66, -8, TURN]));
  const lamps = [];
  [-6.4, -9.4, -12.4].forEach((z) => [-4.2, -1.5, 1.5, 4.2].forEach((x) => lamps.push([x, STUDIO.h - 1.08, z])));
  many(studio, new THREE.CylinderGeometry(0.13, 0.19, 0.42, 14), solid('#1a2426'), lamps);
  many(studio, new THREE.CircleGeometry(0.17, 18).rotateX(TURN), flat({ color: '#fff3dd' }), lamps.map(([x, y, z]) => [x, y - 0.22, z]));
  const beamMap = paint(32, 256, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, [[0, 'rgba(255,255,255,.42)'], [0.5, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,0)']]);
    c.fillRect(0, 0, w, h);
  });
  const beam = new THREE.ConeGeometry(1.15, 4, 24, 1, true);
  [[CORAL, 0], [MINT, 1]].forEach(([color, odd]) => {
    const rays = flat({ map: beamMap, color, opacity: 0.42, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    many(studio, beam, rays, lamps.filter((_, i) => i % 2 === odd).map(([x, y, z]) => [x, y - 2.2, z])).renderOrder = 5;
  });

  // News desk under the far screen
  const deskArc = (r, h, y, material, group = studio) => add(group, new THREE.CylinderGeometry(r, r * 0.94, h, 40, 1, true, -1.05, 2.1), material, 0, y, -STUDIO.z + 1.15);
  const deskFront = solid('#27474c');
  deskFront.side = THREE.DoubleSide;
  deskArc(1.75, 0.72, 0.4, deskFront);
  deskArc(1.79, 0.07, 0.6, flat({ color: CORAL }));
  deskArc(1.72, 0.05, 0.12, flat({ color: MINT }));
  deskArc(1.79, 0.07, 0.6, flat({ color: CORAL }), mirrored);
  const deskLid = add(studio, new THREE.CylinderGeometry(1.95, 1.95, 0.05, 40, 1, false, -1.15, 2.3), solid('#d5e2e0'), 0, 0.79, -STUDIO.z + 1.15);
  deskLid.renderOrder = 1;

  // Studio cameras on pedestals, between the screens so they never hide one
  const cameras = [[-3.7, -8.3, 0.35], [3.7, -8.3, -0.35], [-3.9, -13.6, 0.6], [3.9, -13.6, -0.6]];
  const dark = solid('#20292b');
  const offset = (forward, up) => cameras.map(([x, z, turn]) => [x - Math.sin(turn) * forward, up, z - Math.cos(turn) * forward, turn]);
  many(studio, new THREE.CylinderGeometry(0.42, 0.5, 0.12, 20), dark, offset(0, 0.1));
  many(studio, new THREE.CylinderGeometry(0.11, 0.17, 1.1, 14), solid('#6f7f81'), offset(0, 0.7));
  many(studio, box(0.3, 0.36, 0.72), dark, offset(0, 1.46));
  many(studio, new THREE.CylinderGeometry(0.15, 0.13, 0.4, 18).rotateX(TURN), solid('#0c1112'), offset(0.54, 1.46));
  many(studio, box(0.34, 0.24, 0.05), dark, offset(-0.16, 1.8));
  many(studio, plane(0.3, 0.2), flat({ color: '#5fb5ad' }), offset(-0.2, 1.8));
  many(studio, box(0.1, 0.05, 0.05), flat({ color: '#ff3b2f' }), offset(0.3, 1.68));
  many(studio, plane(1.5, 1.5).rotateX(-TURN), flat({ map: glowMap, color: '#000000', transparent: true, depthWrite: false }), cameras.map(([x, z]) => [x, 0.015, z])).renderOrder = 3;

  // ── Doors ──────────────────────────────────────────────────────────────────
  const jamb = solid('#0d1617');
  [-1, 1].forEach((side) => add(meeting, box(0.09, DOOR.h, 0.24), jamb, DOOR.x + side * (DOOR.w / 2 + 0.03), DOOR.h / 2, -0.04));
  add(meeting, box(DOOR.w + 0.2, 0.09, 0.24), jamb, DOOR.x, DOOR.h + 0.03, -0.04);
  const leafMap = paint(128, 256, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, w, h, [[0, '#2a5a60'], [1, '#173a3f']]);
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9e6e4';
    c.fillRect(w * 0.84, h * 0.4, 5, h * 0.22);
  });
  const leaves = [-1, 1].map((side) => {
    const leaf = add(meeting, box(DOOR.w / 2, DOOR.h, 0.05), flat({ map: leafMap }), 0, DOOR.h / 2, -0.04);
    leaf.scale.x = -side;
    leaf.material.side = THREE.DoubleSide;
    return { leaf, side };
  });
  // The sign outside the studio
  add(meeting, plane(1.5, 0.5), flat({ map: paint(512, 170, lettering(font, 'ON AIR', '', '', '#d92d20')) }), DOOR.x, DOOR.h + 0.5, 0.03);
  add(meeting, plane(4.4, 2.2), light('#ff4a36', 0.6), DOOR.x, DOOR.h + 0.5, 0.02);
  // The way out: a lit doorway
  const exitMap = paint(64, 256, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, [[0, '#f4fbf9'], [1, '#c9dfdb']]);
    c.fillRect(0, 0, w, h);
  });
  const exitDoor = flat({ map: exitMap });
  add(studio, plane(2, 3), exitDoor, EXIT_X, 1.5, -0.1, 0, Math.PI);
  add(mirrored, plane(2, 3), exitDoor, EXIT_X, 1.5, -0.1, 0, Math.PI).material = flat({ map: exitMap, side: THREE.DoubleSide });
  add(studio, plane(6.5, 6.5), light('#5b8d88'), EXIT_X, 1.8, -0.09, 0, Math.PI);
  add(studio, plane(2.6, 1), flat({ map: paint(1024, 394, lettering(font, 'Field notes', 'This way', MINT)), transparent: true, depthWrite: false }), EXIT_X, 3.55, -0.12, 0, Math.PI);

  // ── Screens ────────────────────────────────────────────────────────────────
  const hit = [];
  let disposed = false;
  const panelShape = plane(SCREEN.w, SCREEN.h);
  const bezel = flat({ color: '#030606' });
  const units = screens.map((_, i) => {
    const inStudio = i >= IN_MEETING;
    const { x, z, yaw } = PLACES[i];
    const unit = new THREE.Group();
    unit.position.set(x - Math.sin(yaw) * 0.1, SCREEN.y, z - Math.cos(yaw) * 0.1);
    unit.rotation.y = yaw + Math.PI;
    (inStudio ? studio : meeting).add(unit);
    const glow = add(unit, plane(SCREEN.w * 1.9, SCREEN.h * 1.9), new THREE.MeshBasicMaterial({
      map: glowMap, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
    }), 0, 0, -0.07);
    const frame = add(unit, box(SCREEN.w + 0.12, SCREEN.h + 0.12, 0.08), bezel, 0, 0, -0.03);
    const picture = add(unit, panelShape, new THREE.MeshBasicMaterial(), 0, 0, 0.02);
    const standby = add(unit, new THREE.CircleGeometry(0.02, 10), new THREE.MeshBasicMaterial({ color: CORAL }), 0, -SCREEN.h / 2 + 0.05, 0.025);
    picture.userData.index = i;
    frame.userData.index = i;
    hit.push(picture, frame);
    let mirror = null;
    if (inStudio) {
      mirror = add(mirrored, panelShape, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), unit.position.x, SCREEN.y, unit.position.z, 0, unit.rotation.y);
    }
    const state = { inStudio, picture, glow, mirror, standby, level: 0, on: false, ready: false, wait: 0.25 + (inStudio ? i - IN_MEETING : (i * 3) % 7) * 0.16 };
    loads[i].then((photo) => {
      if (disposed) { photo.dispose(); return; }
      photo.colorSpace = THREE.SRGBColorSpace;
      photo.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const { texture, colour } = softCopy(photo.image);
      Object.assign(picture.material, { map: photo, needsUpdate: true });
      if (mirror) Object.assign(mirror.material, { map: texture, needsUpdate: true });
      glow.material.color.copy(colour);
      state.ready = true;
      wake();
    }).catch(() => {}); // a missing photo leaves that screen on standby
    return state;
  });

  // ── Signals drifting in front of the hero and about text ───────────────────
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
  const drift = (dt, strength) => {
    signals.visible = strength > 0.01;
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
    for (let i = 0; i < nodeCount; i += 1) {
      for (let j = i + 1; j < nodeCount && used < linkCount; j += 1) {
        const near = 1 - Math.hypot(nodeAt.getX(i) - nodeAt.getX(j), nodeAt.getY(i) - nodeAt.getY(j), (nodeAt.getZ(i) - nodeAt.getZ(j)) * 0.5) / REACH;
        if (near > 0) {
          [i, j].forEach((n, end) => {
            linkAt.setXYZ(used * 2 + end, nodeAt.getX(n), nodeAt.getY(n), nodeAt.getZ(n));
            linkColour.setXYZ(used * 2 + end, 0.56 * near, 0.88 * near, 0.82 * near);
          });
          used += 1;
        }
      }
    }
    links.geometry.setDrawRange(0, used * 2);
    nodeAt.needsUpdate = true;
    linkAt.needsUpdate = true;
    linkColour.needsUpdate = true;
    dots.material.opacity = strength;
    links.material.opacity = strength * 0.7;
  };

  // ── Walking ────────────────────────────────────────────────────────────────
  let path = []; // one pose per stop: x, z, yaw, aim (height looked at, 5 m away)
  let target = 0; // where the visitor is heading, in stops (fractions between them)
  let at = 0;
  let lights = 0;
  let lightsTo = 0;
  let through = 0; // 0 in front of the way out, 1 past it
  let throughTo = 0;
  let arrive = 1; // 1 to 0: steps into the room as the lights come up
  let lookX = 0;
  let lookY = 0;
  let pointer = { x: 0, y: 0 };
  let current = -1;
  let shown = true; // false while the room is scrolled off the page or behind a project panel
  let frame = 0;
  let last = 0;

  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tall = camera.aspect < 0.8;
    camera.fov = tall ? 58 : 50;
    camera.updateProjectionMatrix();
    // Stand back far enough for a whole screen to fit, whatever the window shape.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const away = clamp(Math.max((SCREEN.w * 0.56) / (half * camera.aspect), (SCREEN.h * 1.02) / half), 4.4, 9.6);
    path = [];
    path[0] = { x: tall ? 0 : 1.1, z: 0.9, yaw: tall ? 0 : -0.06, aim: 1.55 };
    path[1] = { x: -1.6, z: 1.9, yaw: 0.16, aim: 1.55 };
    path[2] = { x: -1.3, z: 2.9, yaw: 0.34, aim: 1.6 };
    PLACES.forEach((p, i) => { path[stopOf(i)] = { x: p.x - Math.sin(p.yaw) * away, z: p.z - Math.cos(p.yaw) * away, yaw: p.yaw, aim: 1.72 }; });
    path[STUDIO_DOOR] = { x: DOOR.x, z: tall ? 6.4 : 5.2, yaw: -2 * TURN, aim: 1.75 };
    path[STUDIO_VIEW] = { x: DOOR.x + 0.7, z: -1.5, yaw: -2 * TURN - 0.12, aim: 1.6 };
    path[WAY_OUT] = { x: EXIT_X, z: tall ? -6.8 : -6.6, yaw: -4 * TURN, aim: 1.8 };
    wake();
  };

  const aimPoint = new THREE.Vector3();
  const pose = () => {
    const i = Math.min(Math.floor(at), path.length - 2);
    const [a, b, t] = [path[i], path[i + 1], at - i];
    const yaw = mix(a.yaw, b.yaw, t);
    const z = mix(a.z, b.z, t);
    camera.position.set(mix(a.x, b.x, t), EYE, mix(z, -0.35, through * through) - arrive * 0.85);
    aimPoint.set(Math.sin(yaw - lookX * 0.09) * 5, mix(a.aim, b.aim, t) + lookY * 0.22 - EYE, Math.cos(yaw - lookX * 0.09) * 5).add(camera.position);
    camera.lookAt(aimPoint);
  };

  const tick = (now) => {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    at = damp(at, target, 6, dt);
    through = damp(through, throughTo, 7, dt);
    lights = damp(lights, lightsTo, 1.6, dt);
    arrive = damp(arrive, 1 - lightsTo, 1.5, dt);
    lookX = damp(lookX, pointer.x, 4, dt);
    lookY = damp(lookY, pointer.y, 4, dt);
    pose();
    let moving = Math.abs(at - target) > 0.0004 || Math.abs(lights - lightsTo) > 0.004 || Math.abs(through - throughTo) > 0.001
      || Math.abs(lookX - pointer.x) > 0.004 || Math.abs(lookY - pointer.y) > 0.004;

    const doorway = at - STUDIO_DOOR; // -1 on the way to the door, 0 in front of it, 1 inside the studio
    meeting.visible = doorway < 0.98;
    studio.visible = doorway > -0.75;
    const opening = smooth(clamp((doorway + 0.35) / 0.6, 0, 1));
    leaves.forEach(({ leaf, side }) => { leaf.position.x = DOOR.x + side * (DOOR.w / 4 + (DOOR.w / 2 - 0.08) * opening); });
    dimmed.forEach(([material, base]) => material.color.copy(base).multiplyScalar(0.03 + lights * 0.97));
    sky.intensity = lights * (doorway > 0.5 ? 1.5 : 2.3);
    key.intensity = lights * 1.5;

    units.forEach((u, i) => {
      // A room's screens come on one after another as the visitor arrives in it.
      if (!u.on && u.ready && lights > 0.45 && (u.inStudio ? doorway > -0.3 : doorway < 0.5)) {
        u.wait -= dt;
        moving = true;
        if (u.wait <= 0 || Math.abs(at - stopOf(i)) < 0.6) u.on = true;
      }
      const goal = u.on ? 1 : 0;
      if (Math.abs(u.level - goal) > 0.001) moving = true;
      u.level = damp(u.level, goal, 3.4, dt);
      // Switching on: a bright line opens into the full picture, then settles.
      const openY = u.on ? clamp(u.level * 2.2, 0.012, 1) : 0.0001;
      const flash = 1 + Math.sin(clamp(u.level, 0, 1) * Math.PI) * 0.9;
      const near = 0.7 + 0.3 * clamp(1.25 - Math.abs(at - stopOf(i)), 0, 1);
      const power = u.level > 0 ? flash * near : 0;
      u.picture.scale.y = openY;
      u.picture.material.color.setScalar(power);
      if (u.mirror) {
        u.mirror.scale.y = openY;
        u.mirror.material.color.setScalar(power * 0.9);
      }
      u.glow.material.opacity = u.level * near * 0.8;
      u.standby.visible = !u.on;
    });

    const signal = clamp(FIRST - 0.4 - at, 0, 1) * lights;
    drift(dt, signal);
    if (signal > 0.01) moving = true;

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
    const found = ray.intersectObjects(hit, false).find(({ object }) => (object.userData.index >= IN_MEETING ? studio : meeting).visible);
    return found?.object.userData.index;
  };
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer = { x: (e.clientX / canvas.clientWidth) * 2 - 1, y: 1 - (e.clientY / canvas.clientHeight) * 2 };
    canvas.style.cursor = pick(e) === undefined ? '' : 'pointer';
    wake();
  };
  const onClick = (e) => {
    const index = pick(e);
    if (index !== undefined) onPick(index, Math.abs(at - stopOf(index)) < 0.35);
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
    // Head for a stop (fractions are between stops); `out` 0 to 1 goes through the last door.
    walkTo(stop, out = 0, instant = false) {
      target = stop;
      throughTo = out;
      if (instant) {
        at = stop;
        through = out;
        units.forEach((u, i) => { if (stopOf(i) === Math.round(stop) && u.ready) { u.on = true; u.level = 1; } });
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
      at = stopOf(index);
      target = at;
      through = 0;
      arrive = 0;
      lookX = 0;
      lookY = 0;
      pointer = { x: 0, y: 0 };
      pose();
      camera.updateMatrixWorld();
      const { picture } = units[index];
      picture.scale.y = 1;
      picture.updateWorldMatrix(true, false);
      const b = canvas.getBoundingClientRect();
      const [p, q] = [[-1, 1], [1, -1]].map(([sx, sy]) => {
        const v = new THREE.Vector3((sx * SCREEN.w) / 2, (sy * SCREEN.h) / 2, 0).applyMatrix4(picture.matrixWorld).project(camera);
        return { x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height };
      });
      wake();
      return { x: p.x, y: p.y, width: q.x - p.x, height: q.y - p.y };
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
        [o.material].flat().forEach((material) => { material?.map?.dispose(); material?.dispose(); });
        if (o.isInstancedMesh) o.dispose();
      });
      renderer.dispose();
    },
  };
}
