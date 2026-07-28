"use client";

import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  OrbitControls,
  RoundedBox,
  useGLTF,
} from "@react-three/drei";
import { MutableRefObject, Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

type LanePoint = [number, number];

const lanes: LanePoint[][] = [
  [[-0.58, 0.48], [-1.02, 0.48], [-1.02, 0.94], [-1.68, 0.94], [-1.68, 2.92]],
  [[-0.66, 0.26], [-1.28, 0.26], [-1.28, 0.56], [-1.82, 0.56]],
  [[-0.66, 0.02], [-1.42, 0.02], [-1.42, -0.36], [-1.82, -0.36]],
  [[-0.66, -0.24], [-1.14, -0.24], [-1.14, -0.88], [-1.68, -0.88], [-1.68, -2.92]],
  [[-0.5, -0.58], [-0.5, -1.18], [-0.92, -1.18], [-0.92, -2.92]],
  [[0.58, 0.48], [1.04, 0.48], [1.04, 1.02], [1.7, 1.02], [1.7, 2.92]],
  [[0.66, 0.25], [1.28, 0.25], [1.28, 0.62], [1.82, 0.62]],
  [[0.66, 0.0], [1.46, 0.0], [1.46, -0.34], [1.82, -0.34]],
  [[0.66, -0.25], [1.15, -0.25], [1.15, -0.94], [1.7, -0.94], [1.7, -2.92]],
  [[0.5, -0.58], [0.5, -1.24], [0.96, -1.24], [0.96, -2.92]],
  [[-0.28, 0.66], [-0.28, 1.38], [-0.72, 1.38], [-0.72, 2.92]],
  [[0.28, 0.66], [0.28, 1.48], [0.76, 1.48], [0.76, 2.92]],
];

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uAura;
  uniform vec3 uColor;
  varying vec2 vUv;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    float laneNoise = hash(floor(vUv.x * 90.0) + floor(uTime * 22.0));
    float currentA = fract(vUv.x - uTime * (0.36 + uIntensity * 0.055));
    float currentB = fract(vUv.x - uTime * 0.23 + 0.47);
    float headA = smoothstep(0.68, 0.82, currentA) * (1.0 - smoothstep(0.82, 0.98, currentA));
    float headB = smoothstep(0.76, 0.88, currentB) * (1.0 - smoothstep(0.88, 0.99, currentB));
    float filament = 0.55 + 0.45 * sin(vUv.x * 230.0 - uTime * 31.0 + laneNoise * 5.0);
    float energy = 0.09 + headA + headB * 0.72;
    energy *= mix(0.74, 1.15, filament);
    energy *= uIntensity;

    vec3 whiteHot = mix(uColor, vec3(1.0), min(1.0, headA + headB));
    float alpha = uAura > 0.5 ? energy * 0.19 : min(1.0, energy * 1.2);
    gl_FragColor = vec4(whiteHot * (1.2 + energy * 2.6), alpha);
  }
`;

function CurrentLane({
  points,
  index,
  voltage,
}: {
  points: LanePoint[];
  index: number;
  voltage: MutableRefObject<number>;
}) {
  const core = useRef<THREE.ShaderMaterial>(null);
  const aura = useRef<THREE.ShaderMaterial>(null);
  const color = useMemo(
    () => new THREE.Color(index % 4 === 0 ? "#ffe600" : "#00ffd0"),
    [index]
  );
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(([x, z]) => new THREE.Vector3(x, 0.25, z)),
        false,
        "centripetal"
      ),
    [points]
  );
  const coreGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 96, 0.022, 6, false),
    [curve]
  );
  const auraGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 96, 0.09, 8, false),
    [curve]
  );

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime() + index * 0.11;
    for (const material of [core.current, aura.current]) {
      if (!material) continue;
      material.uniforms.uTime.value = time;
      material.uniforms.uIntensity.value = voltage.current;
    }
  });

  const uniforms = (isAura: boolean) => ({
    uTime: { value: 0 },
    uIntensity: { value: 0.65 },
    uAura: { value: isAura ? 1 : 0 },
    uColor: { value: color },
  });

  return (
    <>
      <mesh geometry={auraGeometry} renderOrder={3}>
        <shaderMaterial
          ref={aura}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms(true)}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={coreGeometry} renderOrder={4}>
        <shaderMaterial
          ref={core}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms(false)}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

function LightningFilaments({ voltage }: { voltage: MutableRefObject<number> }) {
  const arcs = useMemo(() => {
    const endpoints = [
      [new THREE.Vector3(-0.53, 0.48, 0.43), new THREE.Vector3(-1.12, 0.3, 0.73)],
      [new THREE.Vector3(0.55, 0.45, 0.35), new THREE.Vector3(1.22, 0.27, 0.72)],
      [new THREE.Vector3(-0.48, 0.46, -0.42), new THREE.Vector3(-1.05, 0.29, -0.9)],
      [new THREE.Vector3(0.5, 0.47, -0.4), new THREE.Vector3(1.12, 0.28, -0.84)],
    ];
    return endpoints.map(([start, end], index) => {
      const geometry = new THREE.BufferGeometry();
      const material = new THREE.LineBasicMaterial({
        color: index === 0 ? "#fff36a" : "#bafff3",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      return { line: new THREE.Line(geometry, material), start, end, index };
    });
  }, []);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    arcs.forEach(({ line, start, end, index }) => {
      const points: THREE.Vector3[] = [];
      const segments = 13;
      for (let segment = 0; segment <= segments; segment++) {
        const t = segment / segments;
        const point = start.clone().lerp(end, t);
        if (segment !== 0 && segment !== segments) {
          const strength = Math.sin(t * Math.PI) * (0.026 + voltage.current * 0.017);
          point.x += Math.sin(time * 34 + segment * 9.7 + index) * strength;
          point.y += Math.cos(time * 39 + segment * 7.3) * strength;
          point.z += Math.sin(time * 28 + segment * 12.1) * strength;
        }
        points.push(point);
      }
      line.geometry.setFromPoints(points);
      const flicker = Math.max(0, Math.sin(time * 15 + index * 1.7));
      (line.material as THREE.LineBasicMaterial).opacity =
        Math.max(0, voltage.current - 0.52) * (0.34 + flicker * 0.66);
    });
  });

  return (
    <>
      {arcs.map(({ line, index }) => <primitive key={index} object={line} renderOrder={5} />)}
    </>
  );
}

function RealPCB() {
  const { scene } = useGLTF("/assets/burrboard-real-pcb.glb");
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const source = object.material as THREE.MeshStandardMaterial;
      const material = source.clone();
      material.envMapIntensity = 1.55;
      material.roughness = Math.min(material.roughness ?? 0.5, 0.42);
      object.material = material;
    });
    return clone;
  }, [scene]);

  return (
    <group scale={76}>
      <primitive object={model} position={[-0.2042922, -0.00076, -0.1026668]} />
    </group>
  );
}

function Processor({ voltage }: { voltage: MutableRefObject<number> }) {
  const coreMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const processor = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const energy = voltage.current;
    if (processor.current) {
      processor.current.position.y =
        0.31 + Math.sin(clock.getElapsedTime() * 2.1) * 0.008 + Math.max(0, energy - 1) * 0.045;
    }
    if (coreMaterial.current) {
      coreMaterial.current.emissiveIntensity = 1.4 + energy * 4.8;
    }
  });

  const contacts = Array.from({ length: 12 }, (_, index) => -0.5 + index * 0.091);

  return (
    <group ref={processor} position={[0, 0.31, 0]}>
      <RoundedBox args={[1.42, 0.2, 1.42]} radius={0.1} smoothness={4} castShadow>
        <meshPhysicalMaterial
          color="#080a09"
          metalness={0.74}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.14}
        />
      </RoundedBox>
      <RoundedBox position={[0, 0.135, 0]} args={[1.08, 0.085, 1.08]} radius={0.055} smoothness={4}>
        <meshPhysicalMaterial color="#9b927b" metalness={0.96} roughness={0.2} clearcoat={0.55} />
      </RoundedBox>
      <RoundedBox position={[0, 0.188, 0]} args={[0.62, 0.035, 0.42]} radius={0.025} smoothness={3}>
        <meshStandardMaterial
          ref={coreMaterial}
          color="#00ffd0"
          emissive="#00ffd0"
          emissiveIntensity={3}
          metalness={0.42}
          roughness={0.16}
          toneMapped={false}
        />
      </RoundedBox>
      {contacts.map((offset) => (
        <group key={offset}>
          <mesh position={[offset, -0.08, -0.77]}>
            <boxGeometry args={[0.045, 0.035, 0.2]} />
            <meshStandardMaterial color="#e8b64e" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[offset, -0.08, 0.77]}>
            <boxGeometry args={[0.045, 0.035, 0.2]} />
            <meshStandardMaterial color="#e8b64e" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[-0.77, -0.08, offset]}>
            <boxGeometry args={[0.2, 0.035, 0.045]} />
            <meshStandardMaterial color="#e8b64e" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0.77, -0.08, offset]}>
            <boxGeometry args={[0.2, 0.035, 0.045]} />
            <meshStandardMaterial color="#e8b64e" metalness={1} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.7, 0]} color="#00ffd0" intensity={5} distance={3.8} />
    </group>
  );
}

function BoardAssembly() {
  const group = useRef<THREE.Group>(null);
  const voltage = useRef(0.72);
  const hovering = useRef(false);
  const { pointer } = useThree();

  useFrame(({ clock }, delta) => {
    const baseline = hovering.current ? 1.05 : 0.72;
    voltage.current = THREE.MathUtils.damp(voltage.current, baseline, 2.2, delta);
    if (!group.current) return;
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -0.7 + pointer.y * 0.045,
      3,
      delta
    );
    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      -0.05 + pointer.x * 0.055 + Math.sin(clock.getElapsedTime() * 0.25) * 0.008,
      3,
      delta
    );
  });

  const overdrive = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    voltage.current = 2.25;
  };

  return (
    <group
      ref={group}
      position={[1.15, -0.15, 0]}
      rotation={[-0.7, -0.12, -0.05]}
      onPointerEnter={() => { hovering.current = true; }}
      onPointerLeave={() => { hovering.current = false; }}
      onPointerDown={overdrive}
    >
      <RealPCB />
      {lanes.map((points, index) => (
        <CurrentLane key={index} points={points} index={index} voltage={voltage} />
      ))}
      <Processor voltage={voltage} />
      <LightningFilaments voltage={voltage} />
    </group>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[3, 7, 5]} intensity={4.2} color="#f4fff9" castShadow />
      <pointLight position={[-3, 2, 2]} intensity={18} distance={11} color="#00d9b0" />
      <pointLight position={[4, 1, -3]} intensity={12} distance={9} color="#ffdf28" />
      <Environment preset="city" />
    </>
  );
}

export default function PCBExperience() {
  return (
    <Canvas
      camera={{ position: [0, 4.35, 9.2], fov: 38 }}
      dpr={[1, 1.7]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      shadows
      style={{ cursor: "grab" }}
    >
      <Lighting />
      <Suspense fallback={null}>
        <BoardAssembly />
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.8}
        maxPolarAngle={Math.PI / 1.9}
        target={[1, 0, 0]}
        autoRotate
        autoRotateSpeed={0.12}
      />
    </Canvas>
  );
}

useGLTF.preload("/assets/burrboard-real-pcb.glb");
