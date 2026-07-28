"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, RoundedBox, Sparkles } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type PointerState = {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  burst: number;
};

type PCBExperienceProps = {
  scrollProgress: MotionValue<number>;
};

const traceDefinitions = [
  [[-0.55, 0.26], [-1.05, 0.72], [-1.75, 0.72], [-2.35, 1.46], [-3.55, 1.46]],
  [[-0.58, 0.02], [-1.3, 0.02], [-1.92, 0.48], [-2.68, 0.48], [-3.55, 0.48]],
  [[-0.52, -0.3], [-1.08, -0.72], [-1.82, -0.72], [-2.48, -1.55], [-3.55, -1.55]],
  [[-0.25, -0.72], [-0.25, -1.25], [-0.92, -1.7], [-0.92, -2.2]],
  [[0.55, 0.3], [1.08, 0.82], [1.82, 0.82], [2.38, 1.56], [3.55, 1.56]],
  [[0.58, 0.04], [1.26, 0.04], [1.86, 0.46], [2.6, 0.46], [3.55, 0.46]],
  [[0.54, -0.3], [1.05, -0.78], [1.72, -0.78], [2.35, -1.62], [3.55, -1.62]],
  [[0.26, -0.72], [0.26, -1.3], [0.92, -1.72], [0.92, -2.2]],
  [[-0.3, 0.7], [-0.3, 1.25], [-1.02, 1.72], [-1.02, 2.2]],
  [[0.28, 0.7], [0.28, 1.28], [1.05, 1.72], [1.05, 2.2]],
  [[-0.5, 0.48], [-1.18, 1.1], [-2.02, 1.1], [-2.55, 1.9], [-3.25, 1.9]],
  [[0.5, -0.5], [1.22, -1.12], [2.05, -1.12], [2.58, -1.95], [3.25, -1.95]],
];

const componentDefinitions = [
  { type: "chip", position: [-2.65, 0.31, -1.55], size: [0.62, 0.22, 0.44], threshold: 0.1 },
  { type: "resistor", position: [-2.05, 0.29, -1.62], size: [0.42, 0.16, 0.22], threshold: 0.15 },
  { type: "chip", position: [-2.72, 0.32, 1.12], size: [0.78, 0.24, 0.52], threshold: 0.2 },
  { type: "resistor", position: [-1.72, 0.29, 1.56], size: [0.48, 0.16, 0.22], threshold: 0.24 },
  { type: "chip", position: [2.42, 0.32, 1.55], size: [0.9, 0.24, 0.5], threshold: 0.28 },
  { type: "resistor", position: [2.96, 0.29, 0.7], size: [0.42, 0.16, 0.26], threshold: 0.31 },
  { type: "chip", position: [2.6, 0.32, -1.46], size: [0.72, 0.24, 0.48], threshold: 0.34 },
  { type: "resistor", position: [1.72, 0.29, -1.72], size: [0.44, 0.16, 0.22], threshold: 0.37 },
  { type: "cap", position: [-3.05, 0.42, 1.8], size: [0.27, 0.48, 0.27], threshold: 0.18 },
  { type: "cap", position: [-2.55, 0.42, 1.8], size: [0.27, 0.48, 0.27], threshold: 0.22 },
  { type: "cap", position: [3.05, 0.42, -0.92], size: [0.28, 0.48, 0.28], threshold: 0.3 },
  { type: "cap", position: [2.68, 0.42, -0.92], size: [0.28, 0.48, 0.28], threshold: 0.33 },
  { type: "port", position: [-3.4, 0.42, -0.15], size: [0.48, 0.52, 0.92], threshold: 0.4 },
  { type: "port", position: [3.38, 0.38, -0.15], size: [0.4, 0.44, 0.78], threshold: 0.43 },
] as const;

type JourneyKeyframe = {
  p: number;
  position: readonly [number, number, number];
  scale: number;
  rotation: readonly [number, number, number];
};

const journeyKeyframes: readonly JourneyKeyframe[] = [
  { p: 0, position: [1.15, -0.05, 0], scale: 1, rotation: [-0.62, -0.14, -0.06] },
  { p: 0.13, position: [1.15, -0.05, 0], scale: 1, rotation: [-0.62, -0.14, -0.06] },
  { p: 0.19, position: [3.2, 1.35, -1.2], scale: 0.5, rotation: [-0.4, 0.65, 0.2] },
  { p: 0.29, position: [2.95, -1.55, -1.1], scale: 0.48, rotation: [-0.52, -0.25, -0.18] },
  { p: 0.37, position: [-3.25, 1.2, -1], scale: 0.46, rotation: [-0.45, -0.58, -0.24] },
  { p: 0.45, position: [3.2, -0.8, -0.6], scale: 0.54, rotation: [-0.58, 0.34, 0.16] },
  { p: 0.49, position: [2.15, 0.08, 0], scale: 0.92, rotation: [-0.76, 0.04, -0.015] },
  { p: 0.6, position: [2.15, 0.08, 0], scale: 0.92, rotation: [-0.76, 0.04, -0.015] },
  { p: 0.68, position: [3.15, -1.65, -1.5], scale: 0.46, rotation: [-0.45, 0.5, 0.24] },
  { p: 0.78, position: [-3.25, 1.5, -1.1], scale: 0.43, rotation: [-0.58, -0.45, -0.2] },
  { p: 0.89, position: [3.05, 1.38, -1.35], scale: 0.45, rotation: [-0.4, 0.62, 0.24] },
  { p: 0.97, position: [1.4, -2.4, -2.8], scale: 0.35, rotation: [-0.2, 0.1, 0.45] },
  { p: 1, position: [0, -4.5, -4], scale: 0.08, rotation: [0.2, 0, 0.9] },
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

function getJourneyFrame(progress: number) {
  let from = journeyKeyframes[0];
  let to = journeyKeyframes[journeyKeyframes.length - 1];
  for (let i = 0; i < journeyKeyframes.length - 1; i += 1) {
    if (progress >= journeyKeyframes[i].p && progress <= journeyKeyframes[i + 1].p) {
      from = journeyKeyframes[i];
      to = journeyKeyframes[i + 1];
      break;
    }
  }
  const amount = smooth((progress - from.p) / Math.max(0.0001, to.p - from.p));
  return {
    position: from.position.map((value, i) => THREE.MathUtils.lerp(value, to.position[i], amount)),
    rotation: from.rotation.map((value, i) => THREE.MathUtils.lerp(value, to.rotation[i], amount)),
    scale: THREE.MathUtils.lerp(from.scale, to.scale, amount),
  };
}

function ElectricTrace({
  points,
  index,
  pointerState,
  scrollProgress,
}: {
  points: number[][];
  index: number;
  pointerState: React.MutableRefObject<PointerState>;
  scrollProgress: MotionValue<number>;
}) {
  const pulse = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(([x, z]) => new THREE.Vector3(x, 0.205, z)),
        false,
        "catmullrom",
        0.035
      ),
    [points]
  );
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.022, 7, false), [curve]);
  const color = index % 4 === 0 ? new THREE.Color("#ffed00") : new THREE.Color("#25f6d2");

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const speed = 0.2 + scrollProgress.get() * 0.22 + pointerState.current.burst * 0.32;
    if (material.current) {
      material.current.uniforms.uTime.value = elapsed * speed;
      material.current.uniforms.uBoost.value = 1 + pointerState.current.burst * 2.8;
    }
    if (pulse.current) {
      const t = (elapsed * speed + index * 0.087) % 1;
      pulse.current.position.copy(curve.getPointAt(t));
      const pulseScale = 0.8 + pointerState.current.burst * 0.8;
      pulse.current.scale.setScalar(pulseScale);
    }
  });

  return (
    <>
      <mesh geometry={geometry}>
        <shaderMaterial
          ref={material}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uBoost: { value: 1 },
            uColor: { value: color },
          }}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            uniform float uTime;
            uniform float uBoost;
            uniform vec3 uColor;
            void main() {
              float lane = 0.16;
              float phase = fract(vUv.x - uTime);
              float packet = smoothstep(0.82, 0.985, phase);
              float microPulse = pow(max(0.0, sin((vUv.x - uTime * 1.8) * 42.0)), 18.0) * 0.45;
              float energy = lane + packet * 4.2 * uBoost + microPulse;
              gl_FragColor = vec4(uColor * energy, 0.24 + packet * 0.76);
            }
          `}
        />
      </mesh>
      <mesh ref={pulse}>
        <sphereGeometry args={[0.072, 14, 14]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
        <pointLight color={color} intensity={2.4} distance={1.3} />
      </mesh>
    </>
  );
}

function Processor({
  pointerState,
  scrollProgress,
}: {
  pointerState: React.MutableRefObject<PointerState>;
  scrollProgress: MotionValue<number>;
}) {
  const core = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const lid = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    const charge = 1 + Math.sin(time * 3.4) * 0.055 + pointerState.current.burst * 0.34;
    core.current?.scale.setScalar(charge);
    if (halo.current) {
      halo.current.rotation.z = time * 0.32;
      halo.current.scale.setScalar(1 + Math.sin(time * 2.1) * 0.08 + pointerState.current.burst * 0.2);
    }
    if (lid.current) {
      const assembly = smooth(scrollProgress.get() / 0.12);
      lid.current.position.y = THREE.MathUtils.lerp(0.55, 0.27, assembly) + Math.sin(time * 1.7) * 0.015;
      lid.current.rotation.y = THREE.MathUtils.lerp(0.3, 0, assembly);
    }
  });

  const pins = Array.from({ length: 11 });
  return (
    <group position={[0, 0.22, 0]}>
      <mesh ref={halo} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.012, 8, 72]} />
        <meshBasicMaterial color="#25f6d2" transparent opacity={0.7} blending={THREE.AdditiveBlending} />
      </mesh>
      <RoundedBox args={[1.28, 0.25, 1.58]} radius={0.12} smoothness={4}>
        <meshPhysicalMaterial color="#060807" metalness={0.82} roughness={0.18} clearcoat={1} />
      </RoundedBox>
      <mesh ref={core} position={[0, 0.17, 0]}>
        <boxGeometry args={[0.7, 0.035, 0.82]} />
        <meshBasicMaterial color="#ffed00" toneMapped={false} />
        <pointLight color="#ffed00" intensity={4.5} distance={2.4} />
      </mesh>
      <group ref={lid}>
        <RoundedBox args={[0.86, 0.12, 1.02]} radius={0.06} smoothness={3}>
          <meshPhysicalMaterial color="#101412" metalness={0.86} roughness={0.22} clearcoat={1} />
        </RoundedBox>
        <mesh position={[0, 0.065, 0]}>
          <boxGeometry args={[0.42, 0.012, 0.14]} />
          <meshBasicMaterial color="#25f6d2" toneMapped={false} />
        </mesh>
      </group>
      {pins.map((_, i) => {
        const offset = -0.75 + i * 0.15;
        return (
          <group key={i}>
            <mesh position={[-0.78, 0.1, offset]}>
              <boxGeometry args={[0.34, 0.045, 0.055]} />
              <meshStandardMaterial color="#d9aa48" metalness={1} roughness={0.22} />
            </mesh>
            <mesh position={[0.78, 0.1, offset]}>
              <boxGeometry args={[0.34, 0.045, 0.055]} />
              <meshStandardMaterial color="#d9aa48" metalness={1} roughness={0.22} />
            </mesh>
          </group>
        );
      })}
      {pins.slice(0, 9).map((_, i) => {
        const offset = -0.6 + i * 0.15;
        return (
          <group key={`vertical-${i}`}>
            <mesh position={[offset, 0.1, -0.94]}>
              <boxGeometry args={[0.055, 0.045, 0.34]} />
              <meshStandardMaterial color="#d9aa48" metalness={1} roughness={0.22} />
            </mesh>
            <mesh position={[offset, 0.1, 0.94]}>
              <boxGeometry args={[0.055, 0.045, 0.34]} />
              <meshStandardMaterial color="#d9aa48" metalness={1} roughness={0.22} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function DroppingPart({
  definition,
  index,
  scrollProgress,
}: {
  definition: (typeof componentDefinitions)[number];
  index: number;
  scrollProgress: MotionValue<number>;
}) {
  const part = useRef<THREE.Group>(null);
  const [x, finalY, z] = definition.position;
  const [width, height, depth] = definition.size;

  useFrame(() => {
    if (!part.current) return;
    const amount = smooth((scrollProgress.get() - definition.threshold) / 0.12);
    const scatterX = ((index % 3) - 1) * 0.42;
    part.current.position.set(
      x + (1 - amount) * scatterX,
      finalY + (1 - amount) * (2.2 + (index % 4) * 0.42),
      z + (1 - amount) * Math.sin(index * 2.1) * 0.5
    );
    part.current.rotation.set((1 - amount) * 0.65, (1 - amount) * (index * 0.37), (1 - amount) * -0.28);
  });

  if (definition.type === "cap") {
    return (
      <group ref={part}>
        <mesh>
          <cylinderGeometry args={[width / 2, width / 2, height, 20]} />
          <meshStandardMaterial color="#102b28" metalness={0.76} roughness={0.25} />
        </mesh>
        <mesh position={[0, height / 2 + 0.008, 0]}>
          <cylinderGeometry args={[width / 2.04, width / 2.04, 0.018, 20]} />
          <meshStandardMaterial color="#d5c59e" metalness={0.96} roughness={0.16} />
        </mesh>
      </group>
    );
  }

  if (definition.type === "port") {
    return (
      <group ref={part}>
        <RoundedBox args={[width, height, depth]} radius={0.06} smoothness={3}>
          <meshStandardMaterial color="#b8bcb8" metalness={0.92} roughness={0.23} />
        </RoundedBox>
        <mesh position={[0, 0, depth / 2 + 0.006]}>
          <boxGeometry args={[width * 0.56, height * 0.44, 0.025]} />
          <meshStandardMaterial color="#050606" metalness={0.3} roughness={0.7} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={part}>
      <RoundedBox args={[width, height, depth]} radius={0.045} smoothness={3}>
        <meshStandardMaterial
          color={definition.type === "resistor" ? "#d6c39c" : "#0a0d0c"}
          metalness={definition.type === "resistor" ? 0.52 : 0.76}
          roughness={0.3}
        />
      </RoundedBox>
      {definition.type === "chip" && Array.from({ length: 4 }, (_, pin) => (
        <mesh key={pin} position={[-width / 2 - 0.05, -height / 3, -depth * 0.3 + pin * (depth * 0.2)]}>
          <boxGeometry args={[0.12, 0.025, 0.035]} />
          <meshStandardMaterial color="#d6ac57" metalness={1} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function Board({
  scrollProgress,
  pointerState,
}: {
  scrollProgress: MotionValue<number>;
  pointerState: React.MutableRefObject<PointerState>;
}) {
  const journey = useRef<THREE.Group>(null);
  const board = useRef<THREE.Group>(null);
  const assemblyRing = useRef<THREE.Mesh>(null);
  const { size } = useThree();

  useFrame(({ clock }) => {
    const progress = scrollProgress.get();
    const frame = getJourneyFrame(progress);
    const mobile = size.width < 780;
    const mobileX = mobile ? 0.42 : 1;
    const mobileScale = mobile ? 0.68 : 1;

    pointerState.current.x = THREE.MathUtils.lerp(pointerState.current.x, pointerState.current.targetX, 0.045);
    pointerState.current.y = THREE.MathUtils.lerp(pointerState.current.y, pointerState.current.targetY, 0.045);
    pointerState.current.burst *= 0.962;

    if (journey.current) {
      journey.current.position.x = THREE.MathUtils.lerp(journey.current.position.x, frame.position[0] * mobileX, 0.06);
      journey.current.position.y = THREE.MathUtils.lerp(
        journey.current.position.y,
        frame.position[1] + (mobile && progress < 0.14 ? 1.15 : 0),
        0.06
      );
      journey.current.position.z = THREE.MathUtils.lerp(journey.current.position.z, frame.position[2], 0.06);
      const scale = frame.scale * mobileScale;
      journey.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.06);
    }
    if (board.current) {
      board.current.rotation.x = THREE.MathUtils.lerp(
        board.current.rotation.x,
        frame.rotation[0] + pointerState.current.y * 0.09,
        0.055
      );
      board.current.rotation.y = THREE.MathUtils.lerp(
        board.current.rotation.y,
        frame.rotation[1] + pointerState.current.x * 0.12,
        0.055
      );
      board.current.rotation.z = THREE.MathUtils.lerp(
        board.current.rotation.z,
        frame.rotation[2] + pointerState.current.x * 0.04 + Math.sin(clock.getElapsedTime() * 0.4) * 0.01,
        0.055
      );
    }
    if (assemblyRing.current) {
      assemblyRing.current.rotation.z = clock.getElapsedTime() * -0.22;
      const assembled = smooth((progress - 0.08) / 0.46);
      (assemblyRing.current.material as THREE.MeshBasicMaterial).opacity = (1 - assembled) * 0.4;
      assemblyRing.current.scale.setScalar(1 + (1 - assembled) * 0.2);
    }
  });

  return (
    <group ref={journey}>
      <group ref={board}>
        <RoundedBox args={[7.7, 0.24, 4.85]} radius={0.17} smoothness={5}>
          <meshPhysicalMaterial color="#06130f" roughness={0.3} metalness={0.42} clearcoat={0.95} clearcoatRoughness={0.18} />
        </RoundedBox>
        <RoundedBox position={[0, 0.13, 0]} args={[7.46, 0.035, 4.61]} radius={0.13} smoothness={4}>
          <meshStandardMaterial color="#0a211b" roughness={0.48} metalness={0.28} />
        </RoundedBox>
        <mesh ref={assemblyRing} position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.4, 0.012, 8, 96]} />
          <meshBasicMaterial color="#25f6d2" transparent opacity={0.4} blending={THREE.AdditiveBlending} />
        </mesh>

        {traceDefinitions.map((points, index) => (
          <ElectricTrace
            key={index}
            points={points}
            index={index}
            pointerState={pointerState}
            scrollProgress={scrollProgress}
          />
        ))}
        <Processor pointerState={pointerState} scrollProgress={scrollProgress} />
        {componentDefinitions.map((definition, index) => (
          <DroppingPart key={index} definition={definition} index={index} scrollProgress={scrollProgress} />
        ))}
        {[
          [-3.35, -2.02], [3.35, -2.02], [-3.35, 2.02], [3.35, 2.02],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.038, 10, 26]} />
            <meshStandardMaterial color="#d39b3e" metalness={1} roughness={0.22} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 7, 5]} intensity={3.8} color="#f5fffb" />
      <pointLight position={[-4, 2, 2]} intensity={17} distance={10} color="#15e7c4" />
      <pointLight position={[4, 0, 4]} intensity={13} distance={9} color="#ffed00" />
      <Environment preset="city" />
    </>
  );
}

export default function PCBExperience({ scrollProgress }: PCBExperienceProps) {
  const pointerState = useRef<PointerState>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    burst: 0,
  });

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      pointerState.current.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerState.current.targetY = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const handleCharge = () => {
      pointerState.current.burst = 1;
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleCharge, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleCharge);
    };
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 3.8, 8.8], fov: 39 }}
      dpr={[1, 1.55]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#070908", 10, 18]} />
      <SceneLights />
      <Suspense fallback={null}>
        <Board scrollProgress={scrollProgress} pointerState={pointerState} />
      </Suspense>
      <Sparkles count={54} scale={[11, 7, 6]} size={1.15} speed={0.2} color="#8fffea" opacity={0.38} />
    </Canvas>
  );
}
