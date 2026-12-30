import { drumLagging } from "./drum-lagging";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const tau = Math.PI * 2;
const material = (color: number, metalness = 0.8, roughness = 0.32) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });

// All shafts lie on X. Keep rigid bodies separate, batch their machined details.
function batch(body: T.Group) {
  const buffers = new Map<T.Material, T.BufferGeometry[]>();
  for (const mesh of [...body.children]) {
    if (!(mesh instanceof T.Mesh)) continue;
    mesh.updateMatrix();
    const geometry = mesh.geometry.index
      ? mesh.geometry.toNonIndexed()
      : mesh.geometry;
    geometry.applyMatrix4(mesh.matrix);
    if (!buffers.has(mesh.material)) buffers.set(mesh.material, []);
    buffers.get(mesh.material)!.push(geometry);
    body.remove(mesh);
    mesh.geometry.dispose();
  }
  buffers.forEach((list, finish) => {
    body.add(new T.Mesh(mergeGeometries(list), finish));
    list.forEach((g) => g.dispose());
  });
}

function group(parent: T.Group, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}

export function buildDrive() {
  const steel = material(0xd4d0c8, 0.9, 0.23);
  const machined = material(0x948779, 0.93, 0.3);
  const casing = material(0x50463b, 0.62, 0.35);
  const dark = material(0x302923, 0.68, 0.34);
  const black = material(0x161310, 0.36, 0.51);
  const rubber = material(0x242322, 0.05, 0.74);
  const orange = material(0xe85d04, 0.45, 0.26);
  const brass = material(0xd4a854, 0.78, 0.27);
  const root = new T.Group();
  const parts = [-4.6, -2.23, -0.39, 1.52, 4.14].map((x, i) => {
    const part = group(root, x);
    part.userData.index = i;
    return part;
  });
  const bases = parts.map((p) => p.position.x);
  const [motor, coupling, box, clutch, drum] = parts;

  function mesh(
    g: T.Group,
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y = 0,
    z = 0,
  ) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function block(
    g: T.Group,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    radius = 0,
    angle = 0,
  ) {
    const geo = radius
      ? new RoundedBoxGeometry(w, h, d, 1, radius)
      : new T.BoxGeometry(w, h, d);
    mesh(g, geo, mat, x, y, z).rotation.x = angle;
  }
  function ring(
    g: T.Group,
    mat: T.Material,
    x: number,
    r: number,
    w: number,
    bore = 0,
    y = 0,
    z = 0,
    segments = 56,
  ) {
    const h = w / 2,
      b = Math.min(0.034, w * 0.2, (r - bore) * 0.21);
    const profile = [
      [bore, -h + b],
      [bore + b, -h],
      [r - b, -h],
      [r, -h + b],
      [r, h - b],
      [r - b, h],
      [bore + b, h],
      [bore, h - b],
      [bore, -h + b],
    ];
    const geo = new T.LatheGeometry(
      profile.map(([u, v]) => new T.Vector2(u, v)),
      segments,
    );
    geo.rotateZ(-Math.PI / 2);
    return mesh(g, geo, mat, x, y, z);
  }
  function radial(
    count: number,
    r: number,
    fn: (y: number, z: number, a: number) => void,
    offset = 0,
  ) {
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count + offset;
      fn(r * Math.cos(a), r * Math.sin(a), a);
    }
  }
  function bolts(
    g: T.Group,
    x: number,
    r: number,
    count: number,
    size = 0.072,
  ) {
    radial(
      count,
      r,
      (y, z) => {
        ring(g, black, x, size * 1.35, 0.025, 0, y, z, 16);
        ring(g, steel, x + 0.035, size, 0.075, 0, y, z, 6);
        ring(g, dark, x + 0.074, size * 0.46, 0.01, 0, y, z, 6);
      },
      Math.PI / count,
    );
  }
  // Motor, cooling fins, junction box, bearing seats and mounting feet.
  ring(motor, casing, 0, 1.03, 2.64);
  radial(36, 1.102, (y, z, a) =>
    block(motor, casing, -0.04, y, z, 2.19, 0.18, 0.05, 0.018, a),
  );
  for (const x of [-1.23, 1.18]) {
    ring(motor, dark, x, 1.2, 0.19);
    ring(motor, machined, x + 0.08, 1.21, 0.04);
    for (const z of [-0.78, 0.78]) {
      block(motor, casing, x, -0.98, z, 0.31, 0.67, 0.32, 0.045);
      block(motor, dark, x, -1.3, z, 0.52, 0.15, 0.76, 0.04);
      block(motor, steel, x, -1.2, z * 1.26, 0.15, 0.075, 0.15, 0.015);
    }
  }
  ring(motor, casing, -1.52, 1.11, 0.46);
  ring(motor, dark, -1.78, 1.05, 0.11);
  for (let i = 1; i < 9; i++)
    ring(motor, machined, -1.845, i * 0.112, 0.04, i * 0.112 - 0.023);
  ring(motor, casing, 1.36, 1.06, 0.22);
  ring(motor, machined, 1.5, 0.76, 0.11);
  ring(motor, dark, 1.58, 0.48, 0.12);
  bolts(motor, 1.474, 0.89, 10);
  block(motor, casing, -0.06, 1.23, 0, 1.04, 0.46, 0.91, 0.08);
  block(motor, dark, -0.06, 1.5, 0, 1.12, 0.1, 0.97, 0.035);
  block(motor, orange, -0.06, 1.442, 0, 1.07, 0.027, 0.93);
  block(motor, dark, 0.02, 0, 1.202, 1.13, 0.53, 0.065, 0.028);
  block(motor, orange, 0.39, 0, 1.24, 0.23, 0.42, 0.015);
  for (let i = 0; i < 4; i++)
    block(motor, steel, -0.106, 0.14 - i * 0.09, 1.24, 0.57, 0.024, 0.016);
  const shaft = group(motor);
  ring(shaft, steel, 1.83, 0.236, 0.74);
  block(shaft, steel, 1.91, 0.236, 0, 0.49, 0.068, 0.11);

  for (const sign of [-1, 1]) {
    ring(coupling, steel, sign * 0.39, 0.51, 0.51, 0.237);
    ring(coupling, machined, sign * 0.195, 0.82, 0.22, 0.237);
    ring(coupling, steel, sign * 0.29, 0.83, 0.05, 0.61);
  }
  ring(coupling, orange, 0, 0.78, 0.2, 0.26);
  radial(8, 0.718, (y, z, a) =>
    block(coupling, orange, 0, y, z, 0.33, 0.18, 0.17, 0.025, a),
  );
  bolts(coupling, 0.32, 0.692, 8, 0.066);

  // Planetary reduction: 16-tooth sun, 16-tooth planets, 48-tooth fixed ring.
  function gear(g: T.Group, x: number, mat: T.Material) {
    ring(g, mat, x, 0.32, 0.38, 0.126, 0, 0, 32);
    radial(16, 0.338, (y, z, a) =>
      block(g, mat, x, y, z, 0.36, 0.081, 0.062, 0, a),
    );
    ring(g, dark, x + 0.193, 0.208, 0.025, 0.121, 0, 0, 24);
    ring(g, steel, x + 0.22, 0.126, 0.055, 0, 0, 0, 16);
  }
  ring(box, casing, -0.41, 1.24, 1.21, 0.24);
  for (let i = 0; i < 5; i++) ring(box, dark, -0.87 + i * 0.21, 1.3, 0.09, 1.2);
  ring(box, steel, -1, 1.33, 0.115, 0.25);
  ring(box, machined, 0.09, 1.38, 0.2, 1.04);
  ring(box, dark, 0.48, 1.31, 0.72, 1.04);
  ring(box, steel, 0.836, 1.36, 0.1, 1.065);
  bolts(box, 0.89, 1.215, 16, 0.061);
  radial(
    48,
    1.028,
    (y, z, a) => block(box, machined, 0.49, y, z, 0.43, 0.075, 0.061, 0, a),
    tau / 96,
  );
  const sun = group(box);
  ring(sun, steel, -1.19, 0.22, 0.46);
  gear(sun, 0.48, brass);
  const carrier = group(box);
  const planets: T.Group[] = [];
  radial(4, 0.69, (y, z, a) => {
    const planet = group(carrier, 0, y, z);
    gear(planet, 0.48, steel);
    planets.push(planet);
    block(
      carrier,
      machined,
      0.802,
      y * 0.5,
      z * 0.5,
      0.108,
      0.73,
      0.147,
      0.03,
      a,
    );
    ring(carrier, steel, 0.813, 0.126, 0.205, 0, y, z, 24);
    ring(carrier, dark, 0.921, 0.066, 0.022, 0, y, z, 6);
  });
  ring(carrier, steel, 0.92, 0.35, 0.23);
  ring(carrier, steel, 1.649, 0.245, 1.49);
  block(carrier, machined, 1.68, 0.243, 0, 1.23, 0.046, 0.09);

  // Fixed torque arm, outer race and rollers. The inner race turns with the output.
  ring(clutch, orange, 0, 1.145, 0.74, 0.928);
  ring(clutch, dark, -0.34, 1.17, 0.085, 0.934);
  ring(clutch, steel, 0.37, 1.131, 0.064, 0.94);
  ring(clutch, orange, 0.409, 1.117, 0.02, 1.075);
  bolts(clutch, 0.408, 1.01, 12, 0.052);
  block(clutch, orange, 0, -1.25, 0, 0.43, 0.57, 0.39, 0.066);
  ring(clutch, machined, 0, 0.224, 0.48, 0.1, -1.5, 0, 32);
  const hub = group(clutch);
  ring(hub, steel, 0, 0.632, 0.86, 0.252);
  ring(hub, dark, 0.43, 0.514, 0.035, 0.288);
  ring(hub, orange, 0.454, 0.445, 0.024, 0.404);
  block(hub, brass, 0.466, 0.349, 0, 0.033, 0.116, 0.058);
  const rollers = group(clutch);
  radial(14, 0.78, (y, z, a) => {
    ring(rollers, steel, 0.023, 0.147, 0.681, 0, y, z, 24);
    ring(rollers, machined, 0.37, 0.075, 0.022, 0, y, z, 16);
    const b = a + Math.PI / 14;
    block(
      clutch,
      brass,
      0,
      0.78 * Math.cos(b),
      0.78 * Math.sin(b),
      0.64,
      0.25,
      0.055,
      0.014,
      b + 0.24,
    );
  });
  ring(clutch, brass, -0.325, 0.932, 0.05, 0.64);
  // Rubber-lagged steel pulley. The recessed webs and locking collars are
  // mirrored at the two ends; the exposed journal carries a parallel key.
  const rim = material(0x918579, 0.86, 0.37);
  const web = material(0x493c30, 0.57, 0.45);
  const axle = group(drum, 0);
  ring(axle, steel, 0, 0.235, 3.98, 0.058);
  ring(axle, dark, 0, 0.06, 3.82);
  block(axle, machined, 1.79, 0.236, 0, 0.29, 0.052, 0.086, 0.009);
  ring(axle, machined, 1.96, 0.237, 0.026, 0.067);
  ring(drum, dark, 0, 1.149, 3.04, 1.02);
  ring(drum, black, 0, 1.205, 2.96, 1.128, 0, 0, 88);
  mesh(drum, drumLagging(2.94, 1.201), rubber, 0);
  for (const sign of [-1, 1]) {
    const end = group(drum);
    if (sign < 0) end.rotation.y = Math.PI;
    // A continuous steel lip, recessed end disc and a narrow weld bead.
    ring(end, rim, 1.488, 1.17, 0.085, 1.018, 0, 0, 80);
    ring(end, steel, 1.531, 1.148, 0.008, 1.124, 0, 0, 80);
    ring(end, black, 1.455, 1.022, 0.093, 0.968);
    ring(end, web, 1.38, 1.03, 0.15, 0.346);
    ring(end, machined, 1.462, 0.986, 0.036, 0.946);
    ring(end, dark, 1.461, 0.605, 0.038, 0.346);
    ring(end, rim, 1.49, 0.562, 0.104, 0.313);
    ring(end, steel, 1.54, 0.522, 0.047, 0.294);
    ring(end, black, 1.566, 0.465, 0.023, 0.264);
    ring(end, machined, 1.586, 0.443, 0.055, 0.244);
    ring(end, steel, 1.621, 0.32, 0.052, 0.238);
    bolts(end, 1.62, 0.382, 8, 0.044);
    ring(end, dark, 1.65, 0.282, 0.026, 0.238);
  }
  root.traverse((obj) => {
    if (obj instanceof T.Group) batch(obj);
  });

  return {
    root,
    parts,
    update(spread: number, angle: number, lock: number) {
      parts.forEach((part, i) => {
        part.position.x = bases[i] + (i - 2) * spread * 1.46;
      });
      shaft.rotation.x = coupling.rotation.x = sun.rotation.x = angle;
      carrier.rotation.x = drum.rotation.x = hub.rotation.x = angle / 4;
      planets.forEach((p) => {
        p.rotation.x = Math.PI / 16 - angle * 0.75;
      });
      rollers.rotation.x = lock * 0.017;
      orange.emissive.setHex(0xff3400).multiplyScalar(0.09 + 0.26 * lock);
    },
  };
}
