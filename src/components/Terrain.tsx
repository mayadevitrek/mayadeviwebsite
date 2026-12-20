import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls.js";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import { point } from "./Route";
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
function elevation(x: number, z: number, route: boolean) {
  let rough = 0;
  for (let f = 0.65; f < 30; f *= 2.1)
    rough += (1 - Math.abs(noise(x * f, z * f) * 2 - 1)) / Math.pow(f, 0.84);
  const distance = route
    ? Math.abs(z - 1.36 * Math.sin(((x + 4.92) / 9.84) * 10))
    : Math.abs(z - 0.41 * x + 1);
  const amplitude = route
    ? Math.min(1, distance * 0.47)
    : Math.exp(-distance * distance * 0.74);
  return (rough * 0.59 + 0.13) * amplitude + 0.13 * rough - 0.46;
}
function land(route: boolean) {
  const detail = innerWidth < 780 ? 96 : 208;
  const mesh = new THREE.PlaneGeometry(12, 8, detail, detail);
  mesh.rotateX(-Math.PI / 2);
  const pos = mesh.attributes.position,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      h = elevation(x, z, route);
    pos.setY(i, h);
    const color = new THREE.Color("#244940")
      .lerp(new THREE.Color("#807761"), THREE.MathUtils.clamp(h + 0.45, 0, 1))
      .lerp(
        new THREE.Color("#edf5ff"),
        THREE.MathUtils.clamp((h - 0.7) * 3, 0, 1),
      );
    colors.push(color.r, color.g, color.b);
  }
  mesh.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  return mesh;
}
function at(i: number, n: number, route: boolean) {
  const [u, v] = route
    ? point(i, n)
    : [(treks[i].center[0] - 79.6) * 11, (31 - treks[i].center[1]) * 19];
  return coordinate(u, v, route, 0.22);
}
function coordinate(u: number, v: number, route: boolean, lift: number) {
  const x = (u - 50) * 0.12,
    z = (v - 50) * 0.08;
  return new THREE.Vector3(x, elevation(x, z, route) + lift, z);
}
interface Props {
  t?: Trek;
  index: number;
  select: (i: number) => void;
  reset: number;
}
function Mountains({ t, index, select, reset }: Props) {
  const controls = useRef<Controls>(null);
  const { camera, invalidate, size } = useThree();
  const route = !!t,
    n = t?.stages.length || treks.length;
  const geometry = useMemo(() => land(route), [route]);
  const markers = useMemo(
    () => Array.from({ length: n }, (_, i) => at(i, n, route)),
    [n, route],
  );
  const path = useMemo(
    () =>
      route
        ? Array.from({ length: 221 }, (_, i) => at(i, 221, true))
        : outline.geometry.coordinates[0].map(([x, y]) =>
            coordinate((x - 79.6) * 11, (31 - y) * 19, false, 0.15),
          ),
    [route],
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
      ? new THREE.Vector3(0, 11, 7).multiplyScalar(
          Math.max(1, (size.height / size.width) * 1.37),
        )
      : aim.current.clone().add(new THREE.Vector3(0, 4.8, 5.5));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.copy(eye.current);
      controls.current?.target.copy(aim.current);
      aim.current = null;
    }
    invalidate();
  }, [index, markers, reset, camera, invalidate, size]);
  useFrame(() => {
    if (aim.current && controls.current) {
      camera.position.lerp(eye.current, 0.105);
      controls.current.target.lerp(aim.current, 0.105);
      controls.current.update();
      if (camera.position.distanceTo(eye.current) < 0.015) aim.current = null;
      else invalidate();
    }
  });
  const progress = Math.round((index * 220) / (n - 1));
  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight
        position={[-6, 6, -2]}
        color="#ffebcc"
        intensity={2.7}
      />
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
      {route && index > 0 && (
        <mesh renderOrder={1}>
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
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              select(i);
            }}
          >
            <sphereGeometry args={[i === index ? 0.155 : 0.105, 12, 10]} />
            <meshBasicMaterial color={i === index ? "#ff662b" : "#fff"} />
          </mesh>
        </group>
      ))}
      <OrbitControls
        ref={controls}
        makeDefault
        minDistance={2}
        maxDistance={25}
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
      <color attach="background" args={["#b7d5e5"]} />
      <fog attach="fog" args={["#b7d5e5", 13, 28]} />
      <Mountains {...props} />
    </Canvas>
  );
}
