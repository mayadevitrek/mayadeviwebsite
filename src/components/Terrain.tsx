import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls.js";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import { station, subdivisions, trace } from "../data/relief";
import { treks, type Trek } from "../data/treks";
import outline from "../data/nepal.json";

// Deterministic ridged value noise. No terrain samples are implied.
function hash(x: number, z: number) {
  const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
const smooth = (v: number) => v * v * (3 - 2 * v);
function noise(x: number, z: number) {
  const u = Math.floor(x),
    v = Math.floor(z),
    a = smooth(x - u),
    b = smooth(z - v);
  return (
    (1 - b) * ((1 - a) * hash(u, v) + a * hash(u + 1, v)) +
    b * ((1 - a) * hash(u, v + 1) + a * hash(u + 1, v + 1))
  );
}
function elevation(x: number, z: number, t?: Trek) {
  let rough = 0;
  const seed = t ? t.center[0] * 17 : 0;
  for (let f = 0.58; f < 31; f *= 2.05)
    rough +=
      (1 - Math.abs(noise((x + seed) * f, z * f) * 2 - 1)) / Math.pow(f, 0.85);
  if (t) {
    const spine = station(t, ((x + 4.92) / 9.84) * (t.stages.length - 1));
    const offset = Math.abs(z - (spine.z - 50) * 0.08);
    const wall = 1 - Math.exp(-0.7 * offset);
    return (spine.meters - 3000) / 2430 + wall * (0.08 + rough * 0.55);
  }
  const distance = z - 0.41 * x + 1;
  return (
    (rough * 0.59 + 0.13) * Math.exp(-distance * distance * 0.74) +
    0.13 * rough -
    0.46
  );
}
function land(t?: Trek) {
  const detail = innerWidth < 780 ? 128 : 224;
  const mesh = new THREE.PlaneGeometry(12, 8, detail, Math.round(detail * 0.7));
  mesh.rotateX(-Math.PI / 2);
  const pos = mesh.attributes.position,
    colors = [];
  const forest = new THREE.Color(t?.id === "mustang" ? "#91684a" : "#164539");
  const moss = new THREE.Color(t?.id === "mustang" ? "#dda264" : "#659280");
  const rock = new THREE.Color("#7e8074");
  const snow = new THREE.Color("#f6f9ff");
  const clamp = THREE.MathUtils.clamp;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      h = elevation(x, z, t);
    pos.setY(i, h);
    const v = h + (noise(x * 5, z * 5) - 0.5) * 0.23;
    const color = forest
      .clone()
      .lerp(moss, clamp(v + 0.84, 0, 1))
      .lerp(rock, clamp((v - 0.14) * 1.55, 0, 1))
      .lerp(snow, clamp((v - (t ? 1.03 : 0.68)) * 3.25, 0, 1));
    colors.push(color.r, color.g, color.b);
  }
  mesh.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  return mesh;
}
// Extend the mesh boundary down to a level base, like a cut relief model.
function cutEdges(surface: THREE.PlaneGeometry) {
  const { widthSegments: w, heightSegments: h } = surface.parameters;
  const perimeter: number[] = [];
  for (let x = 0; x < w; x++) perimeter.push(x);
  for (let z = 0; z < h; z++) perimeter.push(z * (w + 1) + w);
  for (let x = w; x > 0; x--) perimeter.push(h * (w + 1) + x);
  for (let z = h; z > 0; z--) perimeter.push(z * (w + 1));
  const pos = surface.attributes.position;
  const points: number[] = [];
  for (let k = 0; k < perimeter.length; k++) {
    const a = perimeter[k],
      b = perimeter[(k + 1) % perimeter.length];
    const top = (i: number) => [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const base = (i: number) => [pos.getX(i), -1.42, pos.getZ(i)];
    points.push(
      ...top(a),
      ...top(b),
      ...base(a),
      ...top(b),
      ...base(a),
      ...base(b),
    );
  }
  const edges = new THREE.BufferGeometry();
  edges.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  edges.computeVertexNormals();
  return edges;
}
function coordinate(u: number, v: number, t?: Trek) {
  const x = (u - 50) * 0.12,
    z = (v - 50) * 0.08;
  return new THREE.Vector3(x, elevation(x, z, t) + 0.135, z);
}
interface Props {
  t?: Trek;
  index: number;
  select: (i: number) => void;
  reset: number;
  zoom: number;
}
function Mountains({ t, index, select, reset, zoom }: Props) {
  const controls = useRef<Controls>(null);
  const { camera, invalidate, size } = useThree();
  const geometry = useMemo(() => land(t), [t]);
  const edges = useMemo(() => cutEdges(geometry), [geometry]);
  const path = useMemo(
    () =>
      t
        ? trace(t).map(({ x, z }) => coordinate(x, z, t))
        : outline.geometry.coordinates[0].map(([x, y]) =>
            coordinate((x - 79.6) * 11, (31 - y) * 19),
          ),
    [t],
  );
  const markers = useMemo(
    () =>
      t
        ? t.stages.map((_, i) => path[i * subdivisions])
        : treks.map(({ center: [x, y] }) =>
            coordinate((x - 79.6) * 11, (31 - y) * 19),
          ),
    [t, path],
  );
  const aim = useRef<THREE.Vector3 | null>(null),
    eye = useRef(new THREE.Vector3());
  const lastReset = useRef(reset),
    prev = useRef(index);
  useEffect(() => {
    const overview = lastReset.current !== reset || prev.current === index;
    lastReset.current = reset;
    prev.current = index;
    aim.current = overview ? new THREE.Vector3() : markers[index].clone();
    eye.current = overview
      ? new THREE.Vector3(0, 11, 8).multiplyScalar(
          Math.max(1, (size.height / size.width) * 1.46),
        )
      : aim.current.clone().add(new THREE.Vector3(0, 6.1, 5.6));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.copy(eye.current);
      controls.current?.target.copy(aim.current);
      aim.current = null;
    }
    invalidate();
  }, [index, markers, reset, camera, invalidate, size]);
  const prevZoom = useRef(zoom);
  useEffect(() => {
    const offset = zoom - prevZoom.current;
    const orbit = controls.current;
    prevZoom.current = zoom;
    if (!offset || !orbit) return;
    aim.current = null;
    const vector = camera.position.clone().sub(orbit.target);
    vector
      .multiplyScalar(0.78 ** offset)
      .clampLength(orbit.minDistance, orbit.maxDistance);
    camera.position.copy(orbit.target).add(vector);
    orbit.update();
    invalidate();
  }, [camera, zoom, invalidate]);
  useFrame(() => {
    if (aim.current && controls.current) {
      camera.position.lerp(eye.current, 0.105);
      controls.current.target.lerp(aim.current, 0.105);
      controls.current.update();
      if (camera.position.distanceTo(eye.current) < 0.015) aim.current = null;
      else invalidate();
    }
  });
  const progress = index * subdivisions;
  return (
    <>
      <hemisphereLight args={["#e3f2ff", "#66819b", 1.85]} />
      <directionalLight
        position={[-6, 6, -2]}
        color="#ffebcc"
        intensity={2.05}
      />
      <mesh geometry={edges}>
        <meshStandardMaterial color="#213933" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          vertexColors
          flatShading
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh renderOrder={1}>
        <tubeGeometry
          args={[new THREE.CatmullRomCurve3(path), 280, 0.024, 5, false]}
        />
        <meshBasicMaterial depthTest={false} color="#fff6db" />
      </mesh>
      {t && index > 0 && (
        <mesh renderOrder={2}>
          <tubeGeometry
            args={[
              new THREE.CatmullRomCurve3(path.slice(0, progress + 1)),
              progress,
              0.046,
              6,
              false,
            ]}
          />
          <meshBasicMaterial depthTest={false} color="#ff6827" />
        </mesh>
      )}
      {markers.map((p, i) => (
        <group position={p} key={i}>
          {i === index && (
            <mesh renderOrder={3}>
              <sphereGeometry args={[0.205, 18, 14]} />
              <meshBasicMaterial color="#183128" depthTest={false} />
            </mesh>
          )}
          <mesh
            renderOrder={4}
            onClick={(e) => {
              e.stopPropagation();
              select(i);
            }}
          >
            <sphereGeometry args={[i === index ? 0.155 : 0.105, 12, 10]} />
            <meshBasicMaterial
              depthTest={false}
              color={i === index ? "#ff732a" : "#fff"}
            />
          </mesh>
        </group>
      ))}
      <OrbitControls
        ref={controls}
        makeDefault
        minDistance={2}
        maxDistance={32}
        maxPolarAngle={Math.PI * 0.47}
        onStart={() => {
          aim.current = null;
        }}
      />
    </>
  );
}
export default function Terrain(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 11, 7], fov: 43 }}
    >
      <color attach="background" args={["#193b3c"]} />
      <fog attach="fog" args={["#193b3c", 16, 42]} />
      <Mountains {...props} />
    </Canvas>
  );
}
