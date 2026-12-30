import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildDrive } from "./drive-model";

export type DriveState = {
  spread: number;
  playing: boolean;
  locked: boolean;
  focus: number | null;
  reset: number;
};

export function createViewer(
  canvas: HTMLCanvasElement,
  read: () => DriveState,
  select: (part: number) => void,
  fail: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  let density = Math.min(window.devicePixelRatio, 1.6);
  renderer.setPixelRatio(density);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const pmrem = new T.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  const env = pmrem.fromScene(studio, 0.035);
  scene.environment = env.texture;
  scene.environmentIntensity = 1.1;
  studio.dispose();
  pmrem.dispose();
  function light(
    color: number,
    power: number,
    x: number,
    y: number,
    z: number,
  ) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xfff0da, 2.4, 6, 9, 4);
  light(0xffd4a0, 3.8, -3, 4, -5);
  light(0xfff4e5, 1.6, 1, -4, 4);
  const drive = buildDrive();
  scene.add(drive.root);
  const raycaster = new T.Raycaster();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 1,
    height = 1,
    visible = false,
    disposed = false,
    frame = 0,
    last = 0;
  let yaw = 0.48,
    pitch = 0.29,
    zoom = 1,
    angle = 0,
    lock = 0;
  let spread = read().spread,
    focus = read().focus,
    reset = -1;
  // Bound each rigid assembly once. Transform its corners into camera space
  // as the view rotates, without traversing the meshes on each frame.
  const bounds = drive.parts.map((part) => {
    const box = new T.Box3().setFromObject(part);
    return box.translate(part.position.clone().negate());
  });
  const projected = new T.Box3();
  const scratch = new T.Box3();
  const target = new T.Vector3();
  const center = new T.Vector3();
  const pointers = new Map<number, T.Vector2>();
  let travel = 0;
  let slowFrames = 0;
  let continuous = false;
  const clamp = T.MathUtils.clamp;
  const distance = () => {
    const [a, b] = Array.from(pointers.values());
    return a.distanceTo(b);
  };
  function wake() {
    if (visible && !disposed && !frame) frame = requestAnimationFrame(draw);
  }
  function home(part: number | null) {
    yaw = part === null ? 0.48 : part === 4 ? 0.62 : 1.04;
    pitch = part === null ? 0.29 : 0.21;
    zoom = 1;
  }
  function draw(now: number) {
    frame = 0;
    if (disposed || !visible) return;
    const elapsed = now - last;
    if (continuous && elapsed < 1000 / 45 && !pointers.size) {
      frame = requestAnimationFrame(draw);
      return;
    }
    // Reduce fill cost only on sustained slow playback, never after idle time.
    if (continuous && elapsed > 60 && density > 0.7) {
      if (++slowFrames >= 5) {
        density = Math.max(0.7, density * 0.8);
        renderer.setPixelRatio(density);
        slowFrames = 0;
      }
    } else slowFrames = 0;
    const dt = Math.min(0.12, elapsed / 1000);
    last = now;
    const state = read();
    if (focus !== state.focus || reset !== state.reset) {
      focus = state.focus;
      reset = state.reset;
      home(focus);
      drive.parts.forEach((p, i) => {
        p.visible = focus === null || i === focus;
      });
    }
    const ease = reduce.matches ? 1 : 1 - Math.exp(-dt * 10);
    spread += (state.spread - spread) * ease;
    const prevLock = lock;
    lock += (Number(state.locked) - lock) * ease;
    if (state.locked) angle -= (lock - prevLock) * 0.22;
    else if (state.playing) angle += dt * 2.35;
    drive.update(spread, angle, lock);
    const aspect = width / height;
    const compact = aspect < 1.38 && focus === null;
    const roll = compact ? -Math.atan(1 / aspect) * 0.92 : 0;
    target.set(focus === null ? -0.18 : drive.parts[focus].position.x, 0, 0);
    camera.position
      .setFromSphericalCoords(30, Math.PI / 2 - pitch, yaw)
      .add(target);
    camera.lookAt(target);
    camera.rotateZ(roll);
    camera.updateMatrixWorld();
    projected.makeEmpty();
    drive.parts.forEach((part, i) => {
      if (!part.visible) return;
      scratch
        .copy(bounds[i])
        .translate(part.position)
        .applyMatrix4(camera.matrixWorldInverse);
      projected.union(scratch);
    });
    projected.getCenter(center);
    const half =
      (Math.max(
        (projected.max.x - center.x) / aspect,
        projected.max.y - center.y,
      ) *
        1.055) /
      zoom;
    camera.top = center.y + half;
    camera.bottom = center.y - half;
    camera.right = center.x + half * aspect;
    camera.left = center.x - half * aspect;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    continuous =
      (state.playing && !state.locked) ||
      Math.abs(state.spread - spread) > 0.001 ||
      Math.abs(Number(state.locked) - lock) > 0.001;
    if (continuous) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    wake();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else continuous = false;
  });
  observer.observe(canvas);
  const events = new AbortController();
  const options = { signal: events.signal };
  function zoomBy(factor: number) {
    zoom = clamp(zoom * factor, 0.65, 3.4);
    wake();
  }
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
      travel = pointers.size === 1 ? 0 : 100;
    },
    options,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      const point = pointers.get(e.pointerId);
      if (!point) return;
      const dx = e.clientX - point.x,
        dy = e.clientY - point.y;
      travel += Math.hypot(dx, dy);
      if (pointers.size === 2) {
        const before = distance();
        point.set(e.clientX, e.clientY);
        if (before > 1) zoomBy(distance() / before);
      } else {
        yaw -= dx * 0.009;
        pitch = clamp(pitch + dy * 0.009, -1.45, 1.45);
        point.set(e.clientX, e.clientY);
        wake();
      }
    },
    options,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (
        !pointers.delete(e.pointerId) ||
        travel > 6 ||
        pointers.size ||
        focus !== null
      )
        return;
      const bounds = canvas.getBoundingClientRect();
      raycaster.setFromCamera(
        new T.Vector2(
          ((e.clientX - bounds.left) / width) * 2 - 1,
          1 - ((e.clientY - bounds.top) / height) * 2,
        ),
        camera,
      );
      const hit = raycaster.intersectObjects(drive.parts, true)[0];
      if (!hit) return;
      let node = hit.object;
      while (node.parent && node.parent !== drive.root) node = node.parent;
      select(node.userData.index);
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    (e) => pointers.delete(e.pointerId),
    options,
  );
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      zoomBy(Math.exp(-e.deltaY * 0.004));
    },
    { ...options, passive: false },
  );
  canvas.addEventListener(
    "keydown",
    (e) => {
      switch (e.key) {
        case "ArrowLeft":
          yaw += 0.14;
          break;
        case "ArrowRight":
          yaw -= 0.14;
          break;
        case "ArrowUp":
          pitch = clamp(pitch + 0.12, -1.45, 1.45);
          break;
        case "ArrowDown":
          pitch = clamp(pitch - 0.12, -1.45, 1.45);
          break;
        case "+":
        case "=":
          zoomBy(1.2);
          break;
        case "-":
          zoomBy(1 / 1.2);
          break;
        case "Home":
          home(focus);
          break;
        default:
          return;
      }
      e.preventDefault();
      wake();
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      cancelAnimationFrame(frame);
      disposed = true;
      fail();
    },
    options,
  );
  return {
    wake,
    zoomBy,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      events.abort();
      drive.root.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
    },
  };
}
