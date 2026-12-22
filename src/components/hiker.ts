import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Metres, Y up. Local +X is forward. The stride follows distance travelled
// rather than a looping timer, keeping the planted boot on the trail.
export function makeHiker(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(320, 320, false);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1.06, 1.06, 1.06, -1.06, 0.1, 20);
  camera.position.set(-2.35, 1.38, 6);
  camera.lookAt(0, 0.95, 0);
  scene.add(new T.HemisphereLight(0xe2f0ff, 0xf0b07f, 1.35));
  const sun = new T.DirectionalLight(0xffedd3, 2.8);
  sun.position.set(4, 7, 2);
  const rim = new T.DirectionalLight(0xe6f8ff, 3.7);
  rim.position.set(-3, 4, -4);
  scene.add(sun, rim);
  const fabric = (color: number, roughness = 0.82, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const coat = fabric(0xe54a10),
    light = fabric(0xff6d20),
    dark = fabric(0x171f25),
    pants = fabric(0x34414d),
    pack = fabric(0x16525c),
    trim = fabric(0x27828a),
    belt = fabric(0x232a2a),
    leather = fabric(0x6d4230),
    sole = fabric(0x111619),
    skin = fabric(0xaa6243),
    gold = fabric(0xf5b540),
    metal = fabric(0x929eaa, 0.35, 0.64),
    glass = fabric(0x194455, 0.12, 0.6),
    cream = fabric(0xf9eed4);
  const body = new T.Group();
  scene.add(body);
  const sphere = new T.SphereGeometry(1, 18, 12);
  function item(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geo, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function oval(
    parent: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = item(parent, sphere, m, x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  }
  function box(
    parent: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.012,
  ) {
    return item(parent, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z);
  }
  function segment(
    parent: T.Object3D,
    m: T.Material,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = item(
      parent,
      new T.CapsuleGeometry(0.5, 0.85, 6, 14),
      m,
      0,
      0,
      0,
    );
    mesh.scale.set(w * 2, h / 1.85, d * 2);
    return mesh;
  }
  const up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  function align(obj: T.Mesh, a: T.Vector3, b: T.Vector3, stretch = false) {
    obj.position.lerpVectors(a, b, 0.5);
    dir.subVectors(b, a);
    if (stretch) obj.scale.y = dir.length() / 1.85;
    obj.quaternion.setFromUnitVectors(up, dir.normalize());
  }
  // Insulated jacket with stitched baffles, raised collar, zip and harness.
  oval(body, pants, 0, 0, 0, 0.133, 0.122, 0.172);
  for (let k = 0; k < 8; k++) {
    const r = Math.sin(k * 0.44);
    oval(
      body,
      k > 5 ? light : coat,
      0,
      0.048 + k * 0.065,
      0,
      0.135 + 0.019 * r,
      0.067,
      0.164 + 0.048 * r,
    );
  }
  box(body, dark, 0.145, 0.295, 0, 0.018, 0.442, 0.014);
  oval(body, dark, 0, 0.063, 0, 0.156, 0.048, 0.193);
  oval(body, coat, -0.086, 0.539, 0, 0.125, 0.104, 0.168);
  oval(body, dark, 0.03, 0.536, 0, 0.13, 0.085, 0.132);
  // Cap, wraparound glasses and a gaiter protect the face.
  const head = new T.Group();
  body.add(head);
  head.position.set(0.066, 0.644, 0);
  oval(head, skin, 0, 0, 0, 0.098, 0.134, 0.091);
  oval(head, dark, -0.035, 0.018, 0, 0.092, 0.122, 0.095);
  oval(head, dark, 0.03, -0.069, 0, 0.108, 0.071, 0.097);
  oval(head, skin, 0.099, -0.006, 0, 0.031, 0.032, 0.022);
  oval(head, glass, 0.072, 0.021, 0, 0.048, 0.035, 0.099);
  oval(head, dark, 0.007, 0.084, 0, 0.114, 0.084, 0.106);
  oval(head, gold, 0.008, 0.07, 0, 0.117, 0.018, 0.11);
  oval(head, dark, 0.106, 0.064, 0, 0.096, 0.011, 0.114);
  // External-frame pack, pockets, webbing, bottle and rolled mat.
  box(body, pack, -0.245, 0.336, 0, 0.243, 0.615, 0.361, 0.082);
  box(body, trim, -0.266, 0.62, 0, 0.258, 0.139, 0.369, 0.056);
  box(body, belt, -0.252, 0.092, 0, 0.25, 0.137, 0.37, 0.054);
  box(body, pack, -0.374, 0.329, 0, 0.066, 0.34, 0.284, 0.033);
  const roll = item(
    body,
    new T.CylinderGeometry(0.069, 0.069, 0.47, 24),
    gold,
    -0.27,
    0.735,
    0,
  );
  roll.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    const s = side;
    box(body, dark, -0.27, 0.735, s * 0.13, 0.146, 0.146, 0.03, 0.063);
    oval(body, belt, -0.27, 0.735, s * 0.235, 0.058, 0.058, 0.004);
    oval(body, gold, -0.27, 0.735, s * 0.24, 0.042, 0.042, 0.004);
    box(body, dark, -0.393, 0.387, s * 0.108, 0.04, 0.453, 0.026);
    box(body, cream, -0.413, 0.445, s * 0.108, 0.012, 0.065, 0.024);
    box(body, metal, -0.24, 0.308, s * 0.19, 0.085, 0.225, 0.08, 0.03);
    box(body, sole, -0.24, 0.428, s * 0.19, 0.048, 0.038, 0.049);
    box(body, trim, -0.245, 0.212, s * 0.19, 0.175, 0.192, 0.099, 0.044);
    box(body, dark, -0.25, 0.274, s * 0.23, 0.191, 0.027, 0.016);
    oval(body, dark, 0.015, 0.482, s * 0.148, 0.14, 0.088, 0.044);
    box(body, belt, 0.11, 0.338, s * 0.155, 0.04, 0.32, 0.046).rotation.z =
      -0.12;
    box(body, belt, 0, 0.083, s * 0.171, 0.31, 0.062, 0.043);
    box(body, metal, 0.084, 0.083, s * 0.194, 0.034, 0.044, 0.012);
  }
  function limb(s: number) {
    const thigh = segment(scene, pants, 0.098, 0.57, 0.094);
    const shin = segment(scene, dark, 0.075, 0.552, 0.073);
    const knee = oval(scene, pants, 0, 0, 0, 0.084, 0.095, 0.078);
    const boot = new T.Group();
    scene.add(boot);
    box(boot, leather, 0.047, -0.025, 0, 0.279, 0.128, 0.125, 0.048);
    box(boot, sole, 0.049, -0.083, 0, 0.295, 0.046, 0.13, 0.019);
    box(boot, dark, 0.139, -0.043, 0, 0.123, 0.076, 0.128, 0.032);
    box(boot, leather, -0.01, 0.034, 0, 0.148, 0.153, 0.129, 0.026);
    box(boot, dark, -0.01, 0.101, 0, 0.156, 0.056, 0.138, 0.022);
    for (let j = 0; j < 3; j++)
      box(boot, gold, 0.061, 0.056 - j * 0.023, 0, 0.014, 0.009, 0.104);
    const upper = segment(scene, coat, 0.083, 0.442, 0.08),
      lower = segment(scene, light, 0.069, 0.365, 0.068);
    const hand = oval(scene, dark, 0, 0, 0, 0.058, 0.059, 0.049);
    const pole = segment(scene, metal, 0.009, 1, 0.009);
    const handle = segment(scene, sole, 0.019, 0.18, 0.019);
    const basket = oval(scene, sole, 0, 0, 0, 0.047, 0.009, 0.047);
    const hip = new T.Vector3(),
      ankle = new T.Vector3(),
      joint = new T.Vector3(),
      shoulder = new T.Vector3(),
      elbow = new T.Vector3(),
      grip = new T.Vector3(),
      tip = new T.Vector3();
    return (cycle: number, lift: number) => {
      const u = (cycle + (s === 1 ? 0 : 0.5)) % 1;
      const swing = Math.max(0, (u - 0.5) * 2);
      const x = u < 0.5 ? 0.3 - 1.2 * u : -0.3 * Math.cos(Math.PI * swing);
      hip.set(0, lift, s * 0.093);
      ankle.set(
        x,
        0.108 + 0.162 * Math.sin(Math.PI * swing) ** 1.35,
        s * 0.102,
      );
      const length = hip.distanceTo(ankle);
      const bend = Math.sqrt(Math.max(0, 0.435 ** 2 - (length / 2) ** 2));
      joint.lerpVectors(hip, ankle, 0.5);
      joint.x += (bend * (lift - ankle.y)) / length;
      joint.y += (bend * x) / length;
      align(thigh, hip, joint);
      align(shin, joint, ankle);
      knee.position.copy(joint);
      boot.position.copy(ankle);
      boot.rotation.z = -0.38 * Math.sin(2 * Math.PI * swing);
      shoulder.set(0.087, lift + 0.462, s * 0.204);
      const reach = -0.228 * Math.cos(2 * Math.PI * u);
      elbow.set(
        0.018 + reach,
        lift + 0.162 + 0.032 * Math.cos(4 * Math.PI * u),
        s * 0.245,
      );
      grip.set(
        0.283 + reach,
        lift + 0.13 + 0.086 * Math.sin(2 * Math.PI * u),
        s * 0.268,
      );
      align(upper, shoulder, elbow);
      align(lower, elbow, grip);
      hand.position.copy(grip);
      tip.set(
        reach * 1.42 - 0.064,
        0.009 + 0.105 * Math.max(0, Math.sin(2 * Math.PI * u)),
        s * 0.307,
      );
      align(pole, grip, tip, true);
      align(handle, grip, tip);
      handle.position.copy(grip);
      basket.position.lerpVectors(tip, grip, 0.06);
    };
  }
  const legs = [limb(1), limb(-1)];
  function draw(step: number) {
    const phase = ((step % 1) + 1) % 1;
    const lift = 0.932 - 0.021 * Math.cos(4 * Math.PI * phase);
    body.position.y = lift;
    body.rotation.set(
      0.023 * Math.sin(phase * Math.PI * 2),
      0.057 * Math.cos(phase * Math.PI * 2),
      -0.17,
    );
    head.rotation.z = 0.116 - 0.026 * Math.sin(phase * Math.PI * 4);
    for (const move of legs) move(phase, lift);
    renderer.render(scene, camera);
  }
  function dispose() {
    const meshes = new Set<T.BufferGeometry>(),
      materials = new Set<T.Material>();
    scene.traverse((m) => {
      if (m instanceof T.Mesh) {
        meshes.add(m.geometry);
        materials.add(m.material);
      }
    });
    for (const resource of [...meshes, ...materials]) resource.dispose();
    renderer.dispose();
  }
  return { draw, dispose };
}
