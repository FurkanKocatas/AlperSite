"use client";

import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
} from "postprocessing";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";
import {
  MutableRefObject,
  Suspense,
  useEffect,
  useMemo,
  useRef,
} from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type LanePoint = [number, number];

const lanes: LanePoint[][] = [
  [[-0.62, 0.48], [-1.15, 0.48], [-1.15, 1.1], [-2.55, 1.1], [-2.55, 1.72]],
  [[-0.68, 0.3], [-1.45, 0.3], [-1.45, 0.72], [-2.78, 0.72]],
  [[-0.7, 0.08], [-1.82, 0.08], [-1.82, -0.46], [-2.78, -0.46]],
  [[-0.68, -0.25], [-1.24, -0.25], [-1.24, -1.2], [-2.55, -1.2], [-2.55, -1.72]],
  [[-0.46, -0.62], [-0.46, -1.38], [-1.02, -1.38], [-1.02, -1.82]],
  [[0.62, 0.48], [1.05, 0.48], [1.05, 1.22], [2.48, 1.22], [2.48, 1.72]],
  [[0.68, 0.28], [1.4, 0.28], [1.4, 0.78], [2.78, 0.78]],
  [[0.7, 0.04], [1.75, 0.04], [1.75, -0.52], [2.78, -0.52]],
  [[0.68, -0.27], [1.22, -0.27], [1.22, -1.08], [2.58, -1.08], [2.58, -1.72]],
  [[0.44, -0.62], [0.44, -1.44], [1.05, -1.44], [1.05, -1.82]],
  [[-0.3, 0.64], [-0.3, 1.42], [-0.82, 1.42], [-0.82, 1.82]],
  [[0.3, 0.64], [0.3, 1.52], [0.82, 1.52], [0.82, 1.82]],
];

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const currentShader = `
  uniform float uTime;
  uniform float uPower;
  uniform float uAura;
  uniform vec3 uColor;
  varying vec2 vUv;

  float pulse(float phase, float center, float width) {
    float d = min(abs(phase - center), 1.0 - abs(phase - center));
    return exp(-pow(d / width, 2.0));
  }

  void main() {
    float phase = fract(vUv.x - uTime * (0.4 + uPower * 0.045));
    float primary = pulse(phase, 0.76, 0.072);
    float tail = pulse(phase, 0.59, 0.17) * 0.42;
    float secondary = pulse(fract(phase + 0.47), 0.76, 0.045) * 0.72;
    float highFrequency = 0.8 + sin(vUv.x * 390.0 - uTime * 68.0) * 0.2;
    float energy = (primary + tail + secondary) * highFrequency * uPower;
    float alive = 0.045 + energy;
    vec3 hot = mix(uColor, vec3(1.0, 0.995, 0.88), min(1.0, primary * 1.8));

    if (uAura > 0.5) {
      gl_FragColor = vec4(hot * (2.5 + energy * 3.4), alive * 0.18);
    } else {
      gl_FragColor = vec4(hot * (4.2 + energy * 8.5), min(1.0, alive * 1.65));
    }
  }
`;

function PostProcessing() {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const next = new EffectComposer(gl, { multisampling: 0 });
    next.addPass(new RenderPass(scene, camera));
    const bloom = new BloomEffect({
      intensity: 2.35,
      luminanceThreshold: 0.38,
      luminanceSmoothing: 0.18,
      mipmapBlur: true,
      radius: 0.8,
    });
    next.addPass(new EffectPass(camera, bloom));
    return next;
  }, [camera, gl, scene]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size]);

  useEffect(() => () => composer.dispose(), [composer]);
  useFrame((_, delta) => composer.render(delta), 1);
  return null;
}

function CopperCurrent({
  points,
  index,
  power,
}: {
  points: LanePoint[];
  index: number;
  power: MutableRefObject<number>;
}) {
  const core = useRef<THREE.ShaderMaterial>(null);
  const aura = useRef<THREE.ShaderMaterial>(null);
  const color = useMemo(
    () => new THREE.Color(index % 5 === 0 ? "#ffd235" : "#50ffe0"),
    [index]
  );
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(([x, z]) => new THREE.Vector3(x, 0.088, z)),
        false,
        "centripetal"
      ),
    [points]
  );
  const copper = useMemo(
    () => new THREE.TubeGeometry(curve, 100, 0.021, 7, false),
    [curve]
  );
  const coreGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 100, 0.008, 5, false),
    [curve]
  );
  const auraGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 100, 0.046, 7, false),
    [curve]
  );
  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0.8 },
      uAura: { value: 0 },
      uColor: { value: color },
    }),
    [color]
  );
  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0.8 },
      uAura: { value: 1 },
      uColor: { value: color },
    }),
    [color]
  );

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime() + index * 0.083;
    if (core.current) {
      core.current.uniforms.uTime.value = time;
      core.current.uniforms.uPower.value = power.current;
    }
    if (aura.current) {
      aura.current.uniforms.uTime.value = time;
      aura.current.uniforms.uPower.value = power.current;
    }
  });

  return (
    <>
      <mesh geometry={copper} receiveShadow>
        <meshPhysicalMaterial
          color="#c57a2f"
          metalness={1}
          roughness={0.2}
          clearcoat={0.48}
        />
      </mesh>
      {points.slice(1).map(([x, z], pointIndex) => (
        <group key={`${x}-${z}-${pointIndex}`} position={[x, 0.094, z]}>
          <mesh>
            <cylinderGeometry args={[0.058, 0.058, 0.016, 24]} />
            <meshPhysicalMaterial color="#c87a2e" metalness={1} roughness={0.2} clearcoat={0.4} />
          </mesh>
          <mesh position-y={0.012}>
            <cylinderGeometry args={[0.024, 0.024, 0.008, 20]} />
            <meshStandardMaterial
              color={index % 5 === 0 ? "#ffe985" : "#aaffef"}
              emissive={index % 5 === 0 ? "#ffd52c" : "#34ffdb"}
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <mesh geometry={auraGeometry} position-y={0.018} renderOrder={7}>
        <shaderMaterial
          ref={aura}
          vertexShader={vertexShader}
          fragmentShader={currentShader}
          uniforms={auraUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={coreGeometry} position-y={0.018} renderOrder={8}>
        <shaderMaterial
          ref={core}
          vertexShader={vertexShader}
          fragmentShader={currentShader}
          uniforms={coreUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

function SurfaceMountParts() {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const leftContacts = useRef<THREE.InstancedMesh>(null);
  const rightContacts = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo(() => {
    const result: { x: number; z: number; angle: number }[] = [];
    for (let i = 0; i < 68; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const band = Math.floor(i / 2) % 17;
      const x = side * (1.05 + (band % 4) * 0.42);
      const z = -1.52 + (Math.floor(i / 8) % 8) * 0.43 + ((i * 7) % 3) * 0.035;
      result.push({ x, z, angle: i % 3 === 0 ? Math.PI / 2 : 0 });
    }
    return result;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    placements.forEach(({ x, z, angle }, index) => {
      dummy.position.set(x, 0.19, z);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bodies.current?.setMatrixAt(index, dummy.matrix);

      const offsetX = Math.cos(angle) * 0.088;
      const offsetZ = -Math.sin(angle) * 0.088;
      dummy.position.set(x - offsetX, 0.19, z - offsetZ);
      dummy.updateMatrix();
      leftContacts.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.set(x + offsetX, 0.19, z + offsetZ);
      dummy.updateMatrix();
      rightContacts.current?.setMatrixAt(index, dummy.matrix);
    });
    for (const mesh of [bodies.current, leftContacts.current, rightContacts.current]) {
      if (mesh) mesh.instanceMatrix.needsUpdate = true;
    }
  }, [placements]);

  return (
    <>
      <instancedMesh ref={bodies} args={[undefined, undefined, placements.length]} castShadow>
        <boxGeometry args={[0.15, 0.065, 0.072]} />
        <meshStandardMaterial color="#121512" metalness={0.25} roughness={0.48} />
      </instancedMesh>
      <instancedMesh ref={leftContacts} args={[undefined, undefined, placements.length]} castShadow>
        <boxGeometry args={[0.04, 0.069, 0.076]} />
        <meshStandardMaterial color="#b9b6a8" metalness={0.94} roughness={0.24} />
      </instancedMesh>
      <instancedMesh ref={rightContacts} args={[undefined, undefined, placements.length]} castShadow>
        <boxGeometry args={[0.04, 0.069, 0.076]} />
        <meshStandardMaterial color="#b9b6a8" metalness={0.94} roughness={0.24} />
      </instancedMesh>
    </>
  );
}

const capacitors: [number, number, number][] = [
  [-2.32, 1.45, 0.12], [-2.02, 1.45, 0.12], [-1.72, 1.45, 0.1],
  [1.68, 1.43, 0.13], [2.02, 1.43, 0.13], [2.36, 1.43, 0.1],
  [-2.42, -1.35, 0.11], [-2.08, -1.35, 0.09], [2.15, -1.35, 0.12],
  [2.48, -1.35, 0.1], [-0.92, 1.12, 0.085], [0.93, 1.12, 0.085],
];

function Capacitors() {
  return (
    <>
      {capacitors.map(([x, z, radius], index) => (
        <group key={`${x}-${z}`} position={[x, 0.23, z]}>
          <mesh castShadow>
            <cylinderGeometry args={[radius, radius, 0.28, 24]} />
            <meshPhysicalMaterial
              color={index % 4 === 0 ? "#182f35" : "#151917"}
              metalness={0.58}
              roughness={0.3}
              clearcoat={0.65}
            />
          </mesh>
          <mesh position-y={0.142}>
            <cylinderGeometry args={[radius * 0.88, radius * 0.88, 0.012, 24]} />
            <meshStandardMaterial color="#aeb5af" metalness={1} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </>
  );
}

const chips: [number, number, number, number][] = [
  [-2.1, 0.12, 0.56, 0.42],
  [2.05, 0.1, 0.52, 0.46],
  [-1.55, -0.93, 0.44, 0.32],
  [1.62, -0.92, 0.6, 0.34],
  [-1.52, 0.9, 0.42, 0.3],
  [1.45, 0.92, 0.4, 0.3],
];

function IntegratedCircuits() {
  return (
    <>
      {chips.map(([x, z, width, depth], chipIndex) => (
        <group key={`${x}-${z}`} position={[x, 0.205, z]}>
          <RoundedBox args={[width, 0.13, depth]} radius={0.035} smoothness={3} castShadow>
            <meshPhysicalMaterial color="#090b0a" metalness={0.34} roughness={0.27} clearcoat={0.45} />
          </RoundedBox>
          {Array.from({ length: 7 }, (_, pin) => {
            const offset = -width * 0.42 + pin * ((width * 0.84) / 6);
            return (
              <group key={pin}>
                <mesh position={[offset, -0.025, depth / 2 + 0.036]}>
                  <boxGeometry args={[0.026, 0.025, 0.09]} />
                  <meshStandardMaterial color="#c8b782" metalness={1} roughness={0.22} />
                </mesh>
                <mesh position={[offset, -0.025, -depth / 2 - 0.036]}>
                  <boxGeometry args={[0.026, 0.025, 0.09]} />
                  <meshStandardMaterial color="#c8b782" metalness={1} roughness={0.22} />
                </mesh>
              </group>
            );
          })}
          <mesh position={[-width * 0.31, 0.07, depth * 0.27]}>
            <cylinderGeometry args={[0.025, 0.025, 0.008, 16]} />
            <meshStandardMaterial color={chipIndex % 2 ? "#353a36" : "#5c625d"} roughness={0.42} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Processor({ power }: { power: MutableRefObject<number> }) {
  const die = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const flicker = 0.92 + Math.sin(clock.elapsedTime * 43) * 0.04;
    if (die.current) die.current.emissiveIntensity = (0.5 + power.current * 1.75) * flicker;
    if (glow.current) glow.current.intensity = Math.max(0, power.current - 0.4) * 5.2;
  });

  return (
    <group position={[0, 0.28, 0]}>
      <RoundedBox args={[1.5, 0.16, 1.5]} radius={0.09} smoothness={5} castShadow>
        <meshPhysicalMaterial color="#07100d" metalness={0.46} roughness={0.22} clearcoat={0.9} />
      </RoundedBox>
      <RoundedBox position-y={0.13} args={[1.14, 0.12, 1.14]} radius={0.075} smoothness={5} castShadow>
        <meshPhysicalMaterial
          color="#aca892"
          metalness={0.94}
          roughness={0.17}
          clearcoat={0.55}
          clearcoatRoughness={0.12}
        />
      </RoundedBox>
      <RoundedBox position={[0, 0.205, 0]} args={[0.54, 0.035, 0.42]} radius={0.024} smoothness={3}>
        <meshStandardMaterial
          ref={die}
          color="#163a34"
          emissive="#35ffd9"
          emissiveIntensity={1}
          metalness={0.72}
          roughness={0.12}
          toneMapped={false}
        />
      </RoundedBox>
      {Array.from({ length: 18 }, (_, index) => {
        const offset = -0.64 + index * 0.075;
        return (
          <group key={index}>
            <mesh position={[offset, -0.092, -0.77]}>
              <boxGeometry args={[0.035, 0.025, 0.12]} />
              <meshStandardMaterial color="#d29b36" metalness={1} roughness={0.18} />
            </mesh>
            <mesh position={[offset, -0.092, 0.77]}>
              <boxGeometry args={[0.035, 0.025, 0.12]} />
              <meshStandardMaterial color="#d29b36" metalness={1} roughness={0.18} />
            </mesh>
          </group>
        );
      })}
      <pointLight ref={glow} position={[0, 0.7, 0]} color="#3affdf" intensity={2} distance={3.2} decay={2} />
    </group>
  );
}

function EdgeHardware() {
  return (
    <>
      <group position={[-2.48, 0.29, -0.12]}>
        {[-0.32, 0, 0.32].map((z) => (
          <RoundedBox key={z} position={[0, 0, z]} args={[0.55, 0.43, 0.25]} radius={0.035} smoothness={3} castShadow>
            <meshPhysicalMaterial color="#777e79" metalness={0.92} roughness={0.24} clearcoat={0.3} />
          </RoundedBox>
        ))}
      </group>
      <group position={[2.25, 0.23, 0]}>
        {[-0.35, 0.35].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <RoundedBox args={[0.82, 0.16, 0.16]} radius={0.035} smoothness={3} castShadow>
              <meshStandardMaterial color="#171b19" metalness={0.22} roughness={0.42} />
            </RoundedBox>
            {Array.from({ length: 11 }, (_, pin) => (
              <mesh key={pin} position={[-0.34 + pin * 0.068, 0.092, 0]}>
                <boxGeometry args={[0.025, 0.05, 0.025]} />
                <meshStandardMaterial color="#ba8b37" metalness={1} roughness={0.2} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group position={[0, 0.22, -1.7]}>
        {[-1.25, -0.72, 0.72, 1.25].map((x) => (
          <RoundedBox key={x} position={[x, 0, 0]} args={[0.42, 0.13, 0.24]} radius={0.03} smoothness={3} castShadow>
            <meshPhysicalMaterial color="#202723" metalness={0.6} roughness={0.3} clearcoat={0.3} />
          </RoundedBox>
        ))}
      </group>
    </>
  );
}

function SurgeArcs({ power }: { power: MutableRefObject<number> }) {
  const arcs = useMemo(() => {
    const targets = [
      new THREE.Vector3(-1.58, 0.3, 0.92),
      new THREE.Vector3(1.6, 0.32, 0.9),
      new THREE.Vector3(-1.72, 0.26, -0.82),
      new THREE.Vector3(1.82, 0.25, -0.75),
      new THREE.Vector3(0.78, 0.28, 1.46),
    ];
    return targets.map((target, index) => {
      const geometry = new THREE.BufferGeometry();
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color(index === 0 ? "#fff0a1" : index === 3 ? "#7dfff0" : "#d9fff8").multiplyScalar(8),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      return { line: new THREE.Line(geometry, material), target, index };
    });
  }, []);
  const lastUpdate = useRef(0);

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    const strength = THREE.MathUtils.smoothstep(power.current, 1.35, 4.1);
    if (now - lastUpdate.current > 0.038) {
      lastUpdate.current = now;
      arcs.forEach(({ line, target, index }) => {
        const points: THREE.Vector3[] = [];
        const start = new THREE.Vector3(
          index % 2 ? 0.48 : -0.48,
          0.47,
          index > 3 ? 0.47 : index > 1 ? -0.42 : 0.4
        );
        for (let segment = 0; segment <= 17; segment += 1) {
          const t = segment / 17;
          const point = start.clone().lerp(target, t);
          if (segment > 0 && segment < 17) {
            const envelope = Math.sin(t * Math.PI) * (0.04 + strength * 0.065);
            point.x += Math.sin(now * 91 + segment * 17.7 + index) * envelope;
            point.y += Math.cos(now * 77 + segment * 11.3) * envelope;
            point.z += Math.sin(now * 83 + segment * 23.1) * envelope;
          }
          points.push(point);
        }
        line.geometry.setFromPoints(points);
      });
    }
    arcs.forEach(({ line, index }) => {
      const strobe = Math.sin(now * 63 + index * 8.4) > -0.15 ? 1 : 0.18;
      (line.material as THREE.LineBasicMaterial).opacity = Math.min(1, strength * 1.45) * strobe;
    });
  });

  return <>{arcs.map(({ line, index }) => <primitive key={index} object={line} renderOrder={11} />)}</>;
}

function CarvedBoardSurface() {
  const geometry = useMemo(() => {
    const evaluator = new Evaluator();
    evaluator.useGroups = false;

    const baseGeometry = new RoundedBoxGeometry(6, 0.19, 4.2, 5, 0.16);
    baseGeometry.translate(0, 0.015, 0);
    let board = new Brush(baseGeometry);
    board.updateMatrixWorld();

    const up = new THREE.Vector3(0, 1, 0);
    for (const points of lanes) {
      for (let pointIndex = 0; pointIndex < points.length - 1; pointIndex += 1) {
        const [startX, startZ] = points[pointIndex];
        const [endX, endZ] = points[pointIndex + 1];
        const start = new THREE.Vector3(startX, 0.116, startZ);
        const end = new THREE.Vector3(endX, 0.116, endZ);
        const direction = end.clone().sub(start);
        const cutterGeometry = new THREE.CapsuleGeometry(0.045, direction.length(), 3, 8);
        const cutter = new Brush(cutterGeometry);
        cutter.position.copy(start).add(end).multiplyScalar(0.5);
        cutter.quaternion.setFromUnitVectors(up, direction.normalize());
        cutter.updateMatrixWorld();
        const previousGeometry = board.geometry;
        board = evaluator.evaluate(board, cutter, SUBTRACTION);
        board.updateMatrixWorld();
        if (previousGeometry !== baseGeometry) previousGeometry.dispose();
        cutterGeometry.dispose();
      }
    }

    board.geometry.computeVertexNormals();
    board.geometry.computeBoundingSphere();
    return board.geometry;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow castShadow>
      <meshPhysicalMaterial
        color="#053f31"
        metalness={0.24}
        roughness={0.3}
        clearcoat={0.72}
        clearcoatRoughness={0.25}
      />
    </mesh>
  );
}

function RealisticBoard({ power }: { power: MutableRefObject<number> }) {
  return (
    <group>
      <RoundedBox args={[6.04, 0.2, 4.24]} radius={0.17} smoothness={6} position-y={-0.035} receiveShadow castShadow>
        <meshPhysicalMaterial color="#7a3f1d" metalness={0.65} roughness={0.28} clearcoat={0.25} />
      </RoundedBox>
      <CarvedBoardSurface />
      {[
        [-2.72, -1.8], [-2.72, 1.8], [2.72, -1.8], [2.72, 1.8],
      ].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0.08, z]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.105, 0.105, 0.24, 30]} />
            <meshStandardMaterial color="#020303" metalness={0.15} roughness={0.55} />
          </mesh>
          <mesh position-y={-0.05} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.105, 0.018, 12, 30]} />
            <meshStandardMaterial color="#bd8346" metalness={1} roughness={0.24} />
          </mesh>
        </group>
      ))}
      {lanes.map((points, index) => (
        <CopperCurrent key={index} points={points} index={index} power={power} />
      ))}
      <SurfaceMountParts />
      <Capacitors />
      <IntegratedCircuits />
      <EdgeHardware />
      <Processor power={power} />
      <SurgeArcs power={power} />
    </group>
  );
}

function BoardAssembly() {
  const group = useRef<THREE.Group>(null);
  const power = useRef(1.02);
  const hover = useRef(false);
  const surge = useRef(0);
  const { pointer } = useThree();

  useFrame(({ clock }, delta) => {
    surge.current = THREE.MathUtils.damp(surge.current, 0, 2.15, delta);
    const targetPower = Math.max(hover.current ? 1.52 : 1.02, surge.current);
    power.current = THREE.MathUtils.damp(power.current, targetPower, 4.2, delta);
    if (!group.current) return;
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -0.49 + pointer.y * 0.055,
      2.4,
      delta
    );
    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      -0.055 + pointer.x * 0.075 + Math.sin(clock.elapsedTime * 0.22) * 0.008,
      2.4,
      delta
    );
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      -0.12 + pointer.x * 0.035,
      2.4,
      delta
    );
  });

  const overdrive = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    surge.current = 4.4;
  };

  return (
    <group
      ref={group}
      position={[1.02, -0.35, 0]}
      rotation={[-0.49, -0.12, -0.055]}
      onPointerEnter={() => { hover.current = true; }}
      onPointerLeave={() => { hover.current = false; }}
      onPointerDown={overdrive}
    >
      <RealisticBoard power={power} />
    </group>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight
        position={[2.5, 7, 5]}
        intensity={4.8}
        color="#fff8e9"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.00015}
      />
      <spotLight
        position={[-4, 5, 3]}
        intensity={70}
        angle={0.48}
        penumbra={0.8}
        distance={14}
        color="#8effe6"
      />
      <pointLight position={[4, 1.2, -2]} intensity={18} distance={8} color="#ffc94d" decay={2} />
      <Environment preset="warehouse" environmentIntensity={0.8} />
    </>
  );
}

export default function PCBExperience() {
  return (
    <Canvas
      camera={{ position: [0.1, 4.7, 8.8], fov: 36 }}
      dpr={[1, 1.8]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.92,
      }}
      shadows
      style={{ cursor: "grab" }}
    >
      <Lighting />
      <Suspense fallback={null}>
        <BoardAssembly />
        <ContactShadows
          position={[1, -1.72, 0]}
          opacity={0.62}
          scale={10}
          blur={2.2}
          far={4}
          color="#00130e"
        />
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        autoRotate
        autoRotateSpeed={0.42}
        rotateSpeed={0.72}
        minPolarAngle={0.01}
        maxPolarAngle={Math.PI - 0.01}
        target={[1, 0, 0]}
        dampingFactor={0.07}
      />
      <PostProcessing />
    </Canvas>
  );
}
