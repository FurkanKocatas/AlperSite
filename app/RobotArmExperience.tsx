"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const MODEL_UID = "6fa4d326c5314b71be3e6869ce7b9c9f";
const VIEWER_SCRIPT = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";

type SketchfabNode = {
  instanceID: number;
  name?: string;
  type?: string;
};

type SketchfabMaterial = {
  name?: string;
  channels?: Record<string, {
    color?: number[];
    factor?: number;
    enable?: boolean;
  }>;
};

type SketchfabApi = {
  start: () => void;
  addEventListener: (event: string, callback: () => void) => void;
  getNodeMap: (
    callback: (error: unknown, nodes: Record<string, SketchfabNode>) => void,
  ) => void;
  getMatrix: (
    instanceID: number,
    callback: (error: unknown, matrix: number[]) => void,
  ) => void;
  setMatrix: (instanceID: number, matrix: number[]) => void;
  getMaterialList: (
    callback: (error: unknown, materials: SketchfabMaterial[]) => void,
  ) => void;
  setMaterial: (material: SketchfabMaterial) => void;
  getAnimations?: (
    callback: (error: unknown, animations: [string, string, number][]) => void,
  ) => void;
  setCurrentAnimationByUID?: (uid: string) => void;
  setCycleMode?: (mode: string) => void;
  setSpeed?: (speed: number) => void;
  play?: () => void;
};

type SketchfabClient = {
  init: (
    uid: string,
    options: Record<string, unknown> & {
      success: (api: SketchfabApi) => void;
      error: () => void;
    },
  ) => void;
};

type SketchfabConstructor = new (
  iframe: HTMLIFrameElement,
) => SketchfabClient;

declare global {
  interface Window {
    Sketchfab?: SketchfabConstructor;
  }
}

function recolorForSemikon(api: SketchfabApi) {
  api.getMaterialList((error, materials) => {
    if (error || !materials?.length) return;

    materials.forEach((material, index) => {
      const name = material.name?.toLowerCase() ?? "";
      const isHardware = /(bolt|screw|bearing|steel|metal|joint|grip)/.test(name);
      const isDark = /(black|rubber|cable|base)/.test(name);
      const color = isHardware
        ? [0.28, 0.3, 0.29]
        : isDark || index % 3 === 2
          ? [0.025, 0.03, 0.028]
          : [1, 0.957, 0.133];

      const albedo = material.channels?.AlbedoPBR;
      const diffuse = material.channels?.DiffuseColor;
      if (albedo) {
        albedo.color = color;
        albedo.factor = 1;
      } else if (diffuse) {
        diffuse.color = color;
        diffuse.factor = 1;
      }

      const metalness = material.channels?.MetalnessPBR;
      if (metalness) metalness.factor = isHardware ? 0.82 : 0.35;
      const roughness = material.channels?.RoughnessPBR;
      if (roughness) roughness.factor = isHardware ? 0.28 : 0.42;
      api.setMaterial(material);
    });
  });
}

function playMechanicalMotion(api: SketchfabApi) {
  api.getAnimations?.((error, animations) => {
    if (error || !animations?.length) return;
    api.setCurrentAnimationByUID?.(animations[0][0]);
    api.setCycleMode?.("one");
    api.setSpeed?.(0.42);
    api.play?.();
  });
}

export default function RobotArmExperience() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    let frame = 0;
    let lastUpdate = 0;
    let api: SketchfabApi | null = null;
    let rootID: number | null = null;
    let matrixReady = false;
    let basePosition = new THREE.Vector3();
    let baseQuaternion = new THREE.Quaternion();
    let baseScale = new THREE.Vector3(1, 1, 1);
    const target = new THREE.Vector2();
    const eased = new THREE.Vector2();
    const matrix = new THREE.Matrix4();
    const cursorQuaternion = new THREE.Quaternion();
    const cursorEuler = new THREE.Euler();

    const onPointerMove = (event: PointerEvent) => {
      target.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };

    const animate = (time: number) => {
      eased.lerp(target, 0.065);

      if (api && rootID !== null && matrixReady && time - lastUpdate > 42) {
        cursorEuler.set(
          THREE.MathUtils.clamp(-eased.y * 0.16, -0.16, 0.16),
          THREE.MathUtils.clamp(eased.x * 0.48, -0.48, 0.48),
          THREE.MathUtils.clamp(-eased.x * 0.035, -0.035, 0.035),
          "YXZ",
        );
        cursorQuaternion.setFromEuler(cursorEuler).premultiply(baseQuaternion);
        matrix.compose(basePosition, cursorQuaternion, baseScale);
        api.setMatrix(rootID, matrix.toArray());
        lastUpdate = time;
      }

      frame = window.requestAnimationFrame(animate);
    };

    const initialize = () => {
      if (cancelled || !window.Sketchfab || !iframe) return;
      const client = new window.Sketchfab(iframe);

      client.init(MODEL_UID, {
        success: (viewerApi) => {
          if (cancelled) return;
          api = viewerApi;
          viewerApi.start();
          viewerApi.addEventListener("viewerready", () => {
            if (cancelled) return;
            recolorForSemikon(viewerApi);
            playMechanicalMotion(viewerApi);

            viewerApi.getNodeMap((error, nodes) => {
              if (error || !nodes) return;
              const transforms = Object.values(nodes).filter(
                (node) => node.type === "MatrixTransform",
              );
              const namedRoot = transforms.find((node) =>
                /(armature|robot.?arm|rig|root|base)/i.test(node.name ?? ""),
              );
              rootID = (namedRoot ?? transforms[0])?.instanceID ?? null;
              if (rootID === null) return;

              viewerApi.getMatrix(rootID, (matrixError, values) => {
                if (matrixError || !values?.length) return;
                matrix.fromArray(values);
                matrix.decompose(basePosition, baseQuaternion, baseScale);
                matrixReady = true;
              });
            });
          });
        },
        error: () => {
          api = null;
        },
        autostart: 1,
        preload: 1,
        transparent: 1,
        ui_animations: 0,
        ui_controls: 0,
        ui_fadeout: 0,
        ui_fullscreen: 0,
        ui_help: 0,
        ui_hint: 0,
        ui_infos: 0,
        ui_inspector: 0,
        ui_settings: 0,
        ui_stop: 0,
        ui_vr: 0,
        ui_watermark_link: 0,
        dnt: 1,
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    frame = window.requestAnimationFrame(animate);

    if (window.Sketchfab) {
      initialize();
    } else {
      let script = document.querySelector<HTMLScriptElement>(
        `script[src="${VIEWER_SCRIPT}"]`,
      );
      if (!script) {
        script = document.createElement("script");
        script.src = VIEWER_SCRIPT;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", initialize, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("pointermove", onPointerMove);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="robot-arm-experience">
      <div className="robot-arm-orbit" aria-hidden="true"><i /><i /></div>
      <iframe
        ref={iframeRef}
        className="robot-arm-frame"
        title="İmleci takip eden mekanik robot kol"
        allow="autoplay; fullscreen; xr-spatial-tracking"
      />
      <div className="robot-arm-caption" aria-hidden="true">
        <span>6 AXIS / LIVE TRACKING</span>
        <i />
      </div>
    </div>
  );
}
