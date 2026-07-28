"use client";

import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  OrbitControls,
  RoundedBox,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import { MutableRefObject, Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

type Point = [number, number];

const electricLanes: Point[][] = [
  [[-0.62, 0.48], [-1.18, 0.48], [-1.66, 0.96], [-2.62, 0.96], [-3.5, 1.72]],
  [[-0.68, 0.18], [-1.42, 0.18], [-1.9, 0.62], [-2.82, 0.62], [-3.55, 0.62]],
  [[-0.68, -0.18], [-1.52, -0.18], [-2.02, -0.55], [-2.84, -0.55], [-3.55, -0.55]],
  [[-0.62, -0.5], [-1.25, -0.5], [-1.78, -1.02], [-2.72, -1.02], [-3.5, -1.78]],
  [[0.62, 0.48], [1.2, 0.48], [1.72, 1.02], [2.56, 1.02], [3.5, 1.72]],
  [[0.68, 0.18], [1.46, 0.18], [1.96, 0.62], [2.84, 0.62], [3.55, 0.62]],
  [[0.68, -0.18], [1.45, -0.18], [2.02, -0.58], [2.82, -0.58], [3.55, -0.58]],
  [[0.62, -0.5], [1.2, -0.5], [1.75, -1.04], [2.72, -1.04], [3.5, -1.78]],
  [[-0.38, 0.66], [-0.38, 1.02], [-0.9, 1.45], [-0.9, 2.12]],
  [[0.34, 0.66], [0.34, 1.2], [0.82, 1.58], [0.82, 2.12]],
  [[-0.34, -0.66], [-0.34, -1.18], [-0.88, -1.56], [-0.88, -2.12]],
  [[0.38, -0.66], [0.38, -1.08], [0.95, -1.55], [0.95, -2.12]],
];

const componentData = [
  [-2.74, -1.54, 0.5, 0.19, 0.2],
  [-2.18, -1.53, 0.28, 0.15, 0.22],
  [-2.68, 1.45, 0.58, 0.18, 0.2],
  [-1.9, 1.65, 0.32, 0.14, 0.2],
  [2.56, 1.5, 0.62, 0.2, 0.24],
  [2.96, 0.82, 0.3, 0.17, 0.3],
  [2.58, -1.5, 0.52, 0.18, 0.22],
  [1.84, -1.76, 0.26, 0.14, 0.24],
  [-1.52, -1.72, 0.28, 0.14, 0.2],
  [1.5, 1.72, 0.3, 0.15, 0.2],
] as const;

function ElectricityPulse({
  curve,
  lane,
  offset,
  activity,
}: {
  curve: THREE.CatmullRomCurve3;
  lane: number;
  offset: number;
  activity: MutableRefObject<number>;
}) {
  const pulse = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const color = lane % 4 === 0 ? "#ffed00" : "#2affd5";

  useFrame(({ clock }) => {
    const boost = activity.current;
    const t = (clock.elapsedTime * (0.22 + boost * 0.34) + offset + lane * 0.073) % 1;
    const position = curve.getPointAt(t);
    const envelope = Math.sin(t * Math.PI);
    const size = (0.55 + boost * 0.85) * (0.55 + envelope * 0.45);
    pulse.current?.position.copy(position);
    halo.current?.position.copy(position);
    pulse.current?.scale.setScalar(size);
    halo.current?.scale.setScalar(size * 1.8);
  });

  return (
    <>
      <mesh ref={halo}>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={pulse}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </>
  );
}

function ElectricLane({
  points,
  lane,
  activity,
}: {
  points: Point[];
  lane: number;
  activity: MutableRefObject<number>;
}) {
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const color = lane % 4 === 0 ? "#ffed00" : "#20f2c8";
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(([x, z]) => new THREE.Vector3(x, 0.2, z)),
        false,
        "catmullrom",
        0.02
      ),
    [points]
  );
  const copperGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 56, 0.03, 6, false),
    [curve]
  );
  const glowGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 56, 0.075, 6, false),
    [curve]
  );

  useFrame(({ clock }) => {
    if (!glow.current) return;
    glow.current.emissiveIntensity =
      1.2 + activity.current * 3.4 + Math.sin(clock.elapsedTime * 3 + lane) * 0.22;
  });

  return (
    <>
      <mesh geometry={copperGeometry}>
        <meshStandardMaterial color="#9b7138" metalness={0.9} roughness={0.24} />
      </mesh>
      <mesh geometry={glowGeometry}>
        <meshStandardMaterial
          ref={glow}
          color={color}
          emissive={color}
          emissiveIntensity={3}
          transparent
          opacity={0.52}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {[0, 0.34, 0.68].map((offset) => (
        <ElectricityPulse
          key={offset}
          curve={curve}
          lane={lane}
          offset={offset}
          activity={activity}
        />
      ))}
    </>
  );
}

function Processor({ activity }: { activity: MutableRefObject<number> }) {
  const { scene } = useGLTF("/assets/cpu-ipoly3d-cc0.glb");
  const processor = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const sourceMaterial of materials) {
          const material = sourceMaterial as THREE.MeshStandardMaterial;
          material.envMapIntensity = 2.2;
          material.roughness = Math.min(material.roughness ?? 0.4, 0.3);
        }
      }
    });
    return clone;
  }, [scene]);
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const boost = activity.current;
    group.current.position.y = 0.37 + Math.sin(clock.elapsedTime * 1.7) * 0.018 + boost * 0.055;
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.45) * 0.025;
    const scale = 1 + boost * 0.035;
    group.current.scale.setScalar(scale);
    if (core.current) core.current.emissiveIntensity = 1.5 + boost * 4.5;
  });

  return (
    <group ref={group}>
      <primitive object={processor} scale={0.43} rotation={[-Math.PI / 2, 0, 0]} />
      <RoundedBox position={[0, 0.095, 0]} args={[0.78, 0.12, 0.56]} radius={0.055} smoothness={4}>
        <meshStandardMaterial
          ref={core}
          color="#f9e900"
          emissive="#ffed00"
          emissiveIntensity={2}
          metalness={0.35}
          roughness={0.18}
          toneMapped={false}
        />
      </RoundedBox>
      <mesh position={[0, 0.162, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.53, 0.3]} />
        <meshBasicMaterial color="#fffbd2" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.45, 0]} color="#ffed00" intensity={4} distance={3.2} />
    </group>
  );
}

function Components() {
  return (
    <>
      {componentData.map(([x, z, width, height, depth], index) => (
        <RoundedBox
          key={`${x}-${z}`}
          position={[x, 0.27, z]}
          args={[width, height, depth]}
          radius={0.035}
          smoothness={3}
        >
          <meshStandardMaterial
            color={index % 3 === 0 ? "#d6c5a0" : "#0d1211"}
            metalness={0.7}
            roughness={0.32}
          />
        </RoundedBox>
      ))}
      {[[-3, 1.85], [-2.55, 1.85], [2.92, -1.12], [2.92, -1.52]].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0.34, z]}>
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 0.28, 18]} />
            <meshStandardMaterial color="#172927" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.145, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.014, 18]} />
            <meshStandardMaterial color="#cabd99" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Board() {
  const board = useRef<THREE.Group>(null);
  const activity = useRef(0.2);
  const hovering = useRef(false);
  const { pointer } = useThree();

  useFrame(({ clock }, delta) => {
    if (!board.current) return;
    const ambientEnergy = hovering.current ? 0.42 : 0.18;
    activity.current = THREE.MathUtils.damp(activity.current, ambientEnergy, 2.4, delta);
    board.current.rotation.z = THREE.MathUtils.damp(
      board.current.rotation.z,
      -0.06 + pointer.x * 0.075,
      3,
      delta
    );
    board.current.rotation.x = THREE.MathUtils.damp(
      board.current.rotation.x,
      -0.62 + pointer.y * 0.055 + Math.sin(clock.elapsedTime * 0.35) * 0.015,
      3,
      delta
    );
  });

  const surge = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    activity.current = 1.55;
  };

  return (
    <group
      ref={board}
      rotation={[-0.62, -0.14, -0.06]}
      position={[1.05, -0.1, 0]}
      onPointerEnter={() => { hovering.current = true; }}
      onPointerLeave={() => { hovering.current = false; }}
      onPointerDown={surge}
    >
      <RoundedBox args={[7.6, 0.24, 4.8]} radius={0.16} smoothness={5} receiveShadow>
        <meshPhysicalMaterial
          color="#061512"
          roughness={0.3}
          metalness={0.38}
          clearcoat={0.95}
          clearcoatRoughness={0.18}
        />
      </RoundedBox>
      <RoundedBox position={[0, 0.13, 0]} args={[7.38, 0.035, 4.58]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color="#0a241e" roughness={0.52} metalness={0.28} />
      </RoundedBox>

      {electricLanes.map((points, lane) => (
        <ElectricLane key={lane} points={points} lane={lane} activity={activity} />
      ))}

      <group position={[0, 0.2, 0]}>
        <RoundedBox args={[1.64, 0.16, 1.64]} radius={0.13} smoothness={4}>
          <meshPhysicalMaterial color="#0b0e0d" metalness={0.78} roughness={0.2} clearcoat={1} />
        </RoundedBox>
        <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.91, 0.025, 8, 64]} />
          <meshBasicMaterial color="#1affcd" transparent opacity={0.5} toneMapped={false} />
        </mesh>
        <Processor activity={activity} />
      </group>

      <Components />
      {[[-3.35, -2], [3.35, -2], [-3.35, 2], [3.35, 2]].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.035, 10, 24]} />
          <meshStandardMaterial color="#cf9841" metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.46} />
      <directionalLight position={[4, 7, 5]} intensity={3.4} color="#f5fffb" castShadow />
      <pointLight position={[-4, 2, 2]} intensity={15} distance={10} color="#15e7c4" />
      <pointLight position={[4, 0, 4]} intensity={11} distance={9} color="#ffed00" />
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
      shadows
      style={{ cursor: "grab" }}
    >
      <fog attach="fog" args={["#070908", 9, 16]} />
      <SceneLights />
      <Suspense fallback={null}>
        <Board />
      </Suspense>
      <Sparkles count={56} scale={[11, 7, 6]} size={1.1} speed={0.2} color="#8fffea" opacity={0.4} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.9}
        maxPolarAngle={Math.PI / 1.85}
        autoRotate
        autoRotateSpeed={0.24}
      />
    </Canvas>
  );
}

useGLTF.preload("/assets/cpu-ipoly3d-cc0.glb");
