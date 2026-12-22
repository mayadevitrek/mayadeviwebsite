import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls.js";
import type { OrbitControls as Controls } from "three-stdlib";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { sheet } from "../data/relief";
import type { Trek } from "../data/treks";
import { base } from "./common";
import { Pins, locations, type View } from "./ReliefMap";

function land(
  t: Trek,
  buffer: ArrayBuffer,
  exaggeration: number,
  stride: number,
) {
  const { width, depth, cols: rawCols, rows: rawRows } = sheet(t);
  const cols = (rawCols - 1) / stride + 1,
    rows = (rawRows - 1) / stride + 1;
  const samples = new Uint16Array(buffer);
  if (samples.length !== rawCols * rawRows)
    throw Error("Invalid elevation grid");
  const scale = 12 / width,
    length = depth * scale;
  const mesh = new THREE.PlaneGeometry(12, length, cols - 1, rows - 1);
  mesh.rotateX(-Math.PI / 2);
  const pos = mesh.attributes.position;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const height = samples[(y * rawCols + x) * stride];
      pos.setY(y * cols + x, height * scale * exaggeration);
    }
  // Evaluate the same two triangles as PlaneGeometry at each WGS84 point.
  const markers = locations(t).map(([u, v]) => {
    const x = u * (cols - 1),
      y = v * (rows - 1),
      i = Math.floor(x) + cols * Math.floor(y);
    const a = x % 1,
      b = y % 1;
    const z =
      a + b <= 1
        ? (1 - a - b) * pos.getY(i) +
          a * pos.getY(i + 1) +
          b * pos.getY(i + cols)
        : (a + b - 1) * pos.getY(i + cols + 1) +
          (1 - b) * pos.getY(i + 1) +
          (1 - a) * pos.getY(i + cols);
    return new THREE.Vector3((u - 0.5) * 12, z, (v - 0.5) * length);
  });
  return { mesh, markers };
}

type Props = View & { exaggeration: number };
function Mountains({
  view,
  layer,
}: {
  view: Props;
  layer: RefObject<HTMLDivElement | null>;
}) {
  const { t, reset, index, zoom, exaggeration } = view;
  const url = base + "terrain/" + sheet(t).id;
  const data = useLoader(THREE.FileLoader, url + ".bin", (loader) =>
    loader.setResponseType("arraybuffer"),
  );
  const texture = useLoader(THREE.TextureLoader, url + ".webp");
  // Use fewer terrain vertices on compact displays. Retain full relief texture detail.
  const { camera, invalidate, size } = useThree();
  const stride = size.width < 480 ? 3 : size.width < 850 ? 2 : 1;
  const { mesh, markers } = useMemo(
    () => land(t, data as ArrayBuffer, exaggeration, stride),
    [t, data, exaggeration, stride],
  );
  useEffect(() => () => mesh.dispose(), [mesh]);
  const orbit = useRef<Controls>(null);
  const destination = useRef<{ eye: THREE.Vector3; aim: THREE.Vector3 } | null>(
    null,
  );
  const prior = useRef({ index, reset, zoom });
  useEffect(() => {
    const previous = prior.current;
    prior.current = { index, reset, zoom };
    const controls = orbit.current;
    if (!controls) return;
    const amount = zoom - previous.zoom;
    const overview =
      reset !== previous.reset ||
      index === markers.length - 1 ||
      index === previous.index;
    const aim = overview
      ? markers[markers.length - 1].clone().lerp(markers[0], 0.67)
      : markers[index].clone();
    const eye = aim
      .clone()
      .add(
        new THREE.Vector3(
          0,
          overview ? 5.4 : 2.65,
          overview ? 6.2 : 3.15,
        ).multiplyScalar(Math.max(1, Math.min(1.44, size.height / size.width))),
      );
    if (amount && reset === previous.reset) {
      aim.copy(controls.target);
      eye
        .copy(camera.position)
        .sub(aim)
        .multiplyScalar(0.76 ** amount)
        .clampLength(1.5, 19)
        .add(aim);
    }
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      amount ||
      (previous.index === index && previous.reset === reset)
    ) {
      camera.position.copy(eye);
      controls.target.copy(aim);
      controls.update();
      destination.current = null;
    } else destination.current = { eye, aim };
    invalidate();
  }, [index, markers, reset, zoom, camera, invalidate, size]);
  const point = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const controls = orbit.current,
      els = layer.current?.children;
    if (!controls || !els) return;
    const target = destination.current;
    if (target) {
      const alpha = 1 - Math.exp(-9 * Math.min(0.4, dt));
      camera.position.lerp(target.eye, alpha);
      controls.target.lerp(target.aim, alpha);
      controls.update();
      if (camera.position.distanceTo(target.eye) < 0.004)
        destination.current = null;
      else invalidate();
    }
    camera.updateMatrixWorld();
    const path: string[] = [];
    for (const [i, p] of markers.entries()) {
      point.copy(p).project(camera);
      const x = 50 * (point.x + 1),
        y = 50 * (1 - point.y);
      const node = els[i + 1] as HTMLElement;
      node.style.left = x + "%";
      node.style.top = y + "%";
      node.style.visibility =
        point.z > 1 || point.z < -1 ? "hidden" : "visible";
      if (i < markers.length - 1) path.push(x + "," + y);
    }
    for (const line of els[0].children)
      line.setAttribute("points", path.join(" "));
    const compass = els[els.length - 1] as HTMLElement;
    compass.style.transform = "rotate(" + controls.getAzimuthalAngle() + "rad)";
  });
  return (
    <>
      <mesh geometry={mesh}>
        <meshBasicMaterial
          map={texture}
          map-colorSpace={THREE.SRGBColorSpace}
          map-anisotropy={2}
          side={THREE.DoubleSide}
        />
      </mesh>
      <OrbitControls
        ref={orbit}
        makeDefault
        minDistance={1.5}
        maxDistance={19}
        maxPolarAngle={Math.PI * 0.415}
        onStart={() => {
          destination.current = null;
        }}
      />
    </>
  );
}

export default function Terrain(view: Props) {
  const layer = useRef<HTMLDivElement>(null);
  return (
    <>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: false }}
        frameloop="demand"
        camera={{ position: [0, 6, 7], fov: 46 }}
      >
        <color attach="background" args={["#b4cbd2"]} />
        <fog attach="fog" args={["#bacfd6", 8, 22]} />
        <Mountains view={view} layer={layer} />
      </Canvas>
      <Pins view={view} layer={layer} />
    </>
  );
}
