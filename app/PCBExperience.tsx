"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  OrbitControls,
  RoundedBox,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

const traceDefinitions = [
  [[-3.5, 1.6], [-2.4, 1.6], [-1.8, 0.8], [-0.9, 0.8], [-0.45, 0.35]],
  [[-3.5, 0.6], [-2.7, 0.6], [-2.1, 0.1], [-0.5, 0.1]],
  [[-3.5, -1.5], [-2.4, -1.5], [-1.7, -0.8], [-0.55, -0.8]],
  [[3.5, 1.45], [2.5, 1.45], [1.8, 0.8], [0.5, 0.8]],
  [[3.5, 0.2], [2.6, 0.2], [1.9, -0.4], [0.5, -0.4]],
  [[3.5, -1.55], [2.3, -1.55], [1.55, -0.9], [0.5, -0.9]],
  [[-0.1, 2.2], [-0.1, 1.5], [0.25, 1.2]],
  [[0.3, -2.2], [0.3, -1.6], [-0.1, -1.25]],
];

function Trace({
  points,
  index,
}: {
  points: number[][];
  index: number;
}) {
  const pulse = useRef<THREE.Mesh>(null);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(([x, y]) => new THREE.Vector3(x, 0.18, y)),
        false,
        "catmullrom",
        0.02
      ),
    [points]
  );
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 42, 0.018, 6, false), [curve]);

  useFrame(({ clock }) => {
    if (!pulse.current) return;
    const t = (clock.getElapsedTime() * 0.18 + index * 0.137) % 1;
    pulse.current.position.copy(curve.getPointAt(t));
  });

  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={index % 3 === 0 ? "#ffed00" : "#25f6d2"}
          emissive={index % 3 === 0 ? "#ffed00" : "#25f6d2"}
          emissiveIntensity={4}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={pulse}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
        <pointLight color={index % 3 === 0 ? "#ffed00" : "#25f6d2"} intensity={2} distance={1.2} />
      </mesh>
    </>
  );
}

function PinRow({ x }: { x: number }) {
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[x, 0.33, -0.72 + i * 0.18]}>
          <boxGeometry args={[0.38, 0.045, 0.06]} />
          <meshStandardMaterial color="#e2b24b" metalness={0.95} roughness={0.25} />
        </mesh>
      ))}
    </>
  );
}

function ComponentField() {
  const parts = useMemo(
    () =>
      [
        [-2.65, 0.28, -1.65, 0.38, 0.16, 0.16],
        [-2.2, 0.28, -1.65, 0.28, 0.12, 0.2],
        [-2.65, 0.28, 1.18, 0.54, 0.17, 0.2],
        [-1.9, 0.28, 1.48, 0.32, 0.14, 0.19],
        [2.45, 0.28, 1.55, 0.62, 0.18, 0.24],
        [2.9, 0.28, 0.75, 0.3, 0.15, 0.3],
        [2.55, 0.28, -1.48, 0.48, 0.16, 0.2],
        [1.85, 0.28, -1.72, 0.24, 0.12, 0.22],
        [-1.45, 0.28, -1.65, 0.26, 0.12, 0.18],
        [1.45, 0.28, 1.65, 0.28, 0.14, 0.18],
      ] as const,
    []
  );
  const caps = [
    [-2.9, 1.7], [-2.3, 1.7], [2.95, -0.9], [2.8, -1.25], [1.8, 1.5],
  ];

  return (
    <>
      {parts.map(([x, y, z, w, h, d], i) => (
        <RoundedBox key={i} position={[x, y, z]} args={[w, h, d]} radius={0.035} smoothness={3}>
          <meshStandardMaterial color={i % 3 === 0 ? "#d8c7a1" : "#101413"} metalness={0.65} roughness={0.35} />
        </RoundedBox>
      ))}
      {caps.map(([x, z], i) => (
        <group key={i} position={[x, 0.33, z]}>
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 0.28, 18]} />
            <meshStandardMaterial color="#152a28" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.145, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.014, 18]} />
            <meshStandardMaterial color="#c7b993" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function ImportedPCB() {
  const { scene } = useGLTF("/assets/pcb-cc0.glb");
  const model = useMemo(() => scene.clone(), [scene]);
  return (
    <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.4}>
      <primitive object={model} scale={0.45} position={[3.4, 1.9, -1.8]} rotation={[0.2, -0.6, 0.35]} />
    </Float>
  );
}

function Board() {
  const board = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame(({ clock }) => {
    if (!board.current) return;
    board.current.rotation.z = THREE.MathUtils.lerp(board.current.rotation.z, pointer.x * 0.08, 0.03);
    board.current.rotation.x = THREE.MathUtils.lerp(
      board.current.rotation.x,
      -0.62 + pointer.y * 0.06 + Math.sin(clock.getElapsedTime() * 0.35) * 0.018,
      0.03
    );
  });

  return (
    <group ref={board} rotation={[-0.62, -0.14, -0.06]} position={[1.05, -0.1, 0]}>
      <RoundedBox args={[7.6, 0.24, 4.8]} radius={0.16} smoothness={5}>
        <meshPhysicalMaterial color="#071411" roughness={0.32} metalness={0.35} clearcoat={0.9} clearcoatRoughness={0.2} />
      </RoundedBox>
      <RoundedBox position={[0, 0.13, 0]} args={[7.38, 0.03, 4.58]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color="#0c211d" roughness={0.55} metalness={0.25} />
      </RoundedBox>

      {traceDefinitions.map((points, i) => <Trace key={i} points={points} index={i} />)}

      <group position={[0, 0.23, 0]}>
        <RoundedBox args={[1.15, 0.25, 1.55]} radius={0.12} smoothness={4}>
          <meshPhysicalMaterial color="#070909" metalness={0.7} roughness={0.22} clearcoat={1} />
        </RoundedBox>
        <RoundedBox position={[0, 0.14, 0]} args={[0.65, 0.035, 0.46]} radius={0.05} smoothness={3}>
          <meshBasicMaterial color="#ffed00" toneMapped={false} />
        </RoundedBox>
        <PinRow x={-0.7} />
        <PinRow x={0.7} />
      </group>

      <ComponentField />
      {[
        [-3.35, -2], [3.35, -2], [-3.35, 2], [3.35, 2],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.15, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.13, 0.035, 10, 24]} />
            <meshStandardMaterial color="#cf9841" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <ImportedPCB />
    </group>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 7, 5]} intensity={3.4} color="#f5fffb" />
      <pointLight position={[-4, 2, 2]} intensity={16} distance={10} color="#15e7c4" />
      <pointLight position={[4, 0, 4]} intensity={12} distance={9} color="#ffed00" />
      <Environment preset="city" />
    </>
  );
}

export default function PCBExperience() {
  return (
    <Canvas
      camera={{ position: [0, 3.8, 8.8], fov: 39 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#070908", 9, 16]} />
      <SceneLights />
      <Suspense fallback={null}>
        <Board />
      </Suspense>
      <Sparkles count={70} scale={[11, 7, 6]} size={1.2} speed={0.18} color="#8fffea" opacity={0.45} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.9}
        maxPolarAngle={Math.PI / 1.85}
        autoRotate
        autoRotateSpeed={0.28}
      />
    </Canvas>
  );
}

useGLTF.preload("/assets/pcb-cc0.glb");
