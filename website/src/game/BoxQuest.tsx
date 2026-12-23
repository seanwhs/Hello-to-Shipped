import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

// ── The educational model ────────────────────────────────────────────────────
// Layers of the CSS box model, outside → inside, exactly as the books teach:
// margin (transparent) → border → padding → content.
export interface LayerSpec {
  id: "margin" | "border" | "padding" | "content";
  label: string;
  color: string;
  size: number; // half-extent scale for the learn mode
  info: string;
}

export const LAYERS: LayerSpec[] = [
  {
    id: "margin",
    label: "MARGIN",
    color: "#FF6A3B",
    size: 4.2,
    info: "Transparent space OUTSIDE the border. Pushes neighbors away, never painted, can be negative. Separates components.",
  },
  {
    id: "border",
    label: "BORDER",
    color: "#2A3430",
    size: 3.4,
    info: "The visible edge: width, style, color. Drawn between padding and margin — part of the visible box under border-box.",
  },
  {
    id: "padding",
    label: "PADDING",
    color: "#D4A030",
    size: 2.7,
    info: "Inside space, painted with the element's background. Adds to the clickable, hoverable area of the element.",
  },
  {
    id: "content",
    label: "CONTENT",
    color: "#15857A",
    size: 1.6,
    info: "The payload: text, an image, or child boxes. Under content-box, width sizes THIS layer only — the classic beginner trap.",
  },
];

// Labels live inside the 3D scene (no DOM overlay), drawn on top of the layers.
function Label({ text, color, active }: { text: string; color: string; active?: boolean }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 72;
    const g = c.getContext("2d")!;
    g.fillStyle = active ? color : "#FBF8F1";
    g.strokeStyle = color;
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(4, 4, 248, 64, 32);
    g.fill();
    g.stroke();
    g.fillStyle = active ? "#fff" : "#1E2B28";
    g.font = "bold 32px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 128, 38);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, color, active]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, 0.3, 2.3]} scale={[1.45, 0.41, 1]} renderOrder={1}>
      <spriteMaterial map={texture} depthTest={false} />
    </sprite>
  );
}

const layerY = (i: number) => 1.5 - i * 1.15;

// ── Learn mode: the exploded box model ───────────────────────────────────────
function ExplodedBox({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.25;
    }
  });
  return (
    <group ref={group}>
      {LAYERS.map((layer, i) => {
        const y = layerY(i); // explode vertically: margin at top
        const isSel = selected === layer.id;
        return (
          <mesh
            key={layer.id}
            position={[0, y, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(layer.id);
            }}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "auto")}
          >
            <boxGeometry args={[layer.size, 0.55, layer.size]} />
            <meshStandardMaterial
              color={layer.color}
              transparent
              opacity={layer.id === "margin" ? 0.55 : isSel ? 1 : 0.88}
              emissive={isSel ? layer.color : "#000000"}
              emissiveIntensity={isSel ? 0.35 : 0}
            />
            <Label text={layer.label} color={layer.color} active={isSel} />
          </mesh>
        );
      })}
    </group>
  );
}

// ── Challenge mode: build a box to spec ──────────────────────────────────────
export interface Challenge {
  content: number;
  padding: number;
  border: number;
}
// content-box arithmetic: padding and border add to the declared width.
export const totalWidth = (c: Challenge) => c.content + 2 * c.padding + 2 * c.border;

function SpecBox({ c, ok }: { c: Challenge; ok: boolean }) {
  const w = Math.max(totalWidth(c), 40) / 120; // scale px → world units
  const inner = Math.max(c.content, 8) / 120;
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!group.current) return;
    const target = ok ? 1.08 : 1;
    const s = THREE.MathUtils.lerp(group.current.scale.x, target, dt * 6);
    group.current.scale.setScalar(s);
  });
  return (
    <group ref={group}>
      <RoundedBox args={[w, w * 0.66, w]} radius={0.04} smoothness={4}>
        <meshStandardMaterial color={ok ? "#15857A" : "#D4A030"} />
      </RoundedBox>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[inner, inner * 0.62, inner * 1.01]} />
        <meshStandardMaterial color="#E4F1EF" emissive={ok ? "#15857A" : "#000000"} emissiveIntensity={ok ? 0.25 : 0} />
      </mesh>
    </group>
  );
}

// ── Quiz mode data ───────────────────────────────────────────────────────────
export interface QuizQuestion {
  question: string;
  answer: LayerSpec["id"];
  explain: string;
}
export const QUIZ: QuizQuestion[] = [
  { question: "Which layer does width measure under box-sizing: content-box?", answer: "content", explain: "content-box sizes the content layer only; padding and border add on top — the classic 244px surprise." },
  { question: "Which layer is transparent and pushes neighbors away?", answer: "margin", explain: "Margin is outside the border, never painted, and collapses with adjacent vertical margins." },
  { question: "Which layer is painted with the element's own background?", answer: "padding", explain: "Padding is inside the element, so its background shows; margin shows the parent's background." },
  { question: "Which layer adds to the clickable area of a button?", answer: "padding", explain: "Padding grows the interactive box — that is why comfortable buttons have generous padding." },
  { question: "Which layer is the visible edge itself?", answer: "border", explain: "The border is drawn between padding and margin — width, style, and color in one declaration." },
  { question: "Under border-box with a fixed width, which layer shrinks when you add padding?", answer: "content", explain: "The declared width stays the same, so the extra padding is taken out of the content area." },
];

// ── Scene wrapper shared by all modes ────────────────────────────────────────
export function Scene({ children }: { children: React.ReactNode }) {
  return (
    <Canvas camera={{ position: [5, 4, 8], fov: 42 }} dpr={[1, 2]}>
      <color attach="background" args={["#FBF8F1"]} />
      <fog attach="fog" args={["#FBF8F1", 14, 26]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 8, 5]} intensity={1.4} />
      <directionalLight position={[-6, 4, -4]} intensity={0.4} color="#8FC6BD" />
      {children}
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minDistance={4}
        maxDistance={16}
        maxPolarAngle={Math.PI / 1.9}
      />
      <gridHelper args={[24, 24, "#D5D0C8", "#EDE9E0"]} position={[0, -2.6, 0]} />
    </Canvas>
  );
}

// ── Mode components (used by GamePage) ───────────────────────────────────────
export function LearnScene({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  return (
    <Scene>
      <ExplodedBox selected={selected} onSelect={onSelect} />
    </Scene>
  );
}

export function ChallengeScene({ c, ok }: { c: Challenge; ok: boolean }) {
  return (
    <Scene>
      <SpecBox c={c} ok={ok} />
    </Scene>
  );
}

export function QuizScene({ onPick }: { answer?: LayerSpec["id"]; onPick: (id: LayerSpec["id"]) => void }) {
  return (
    <Scene>
      {LAYERS.map((layer, i) => {
        const y = layerY(i);
        return (
          <mesh
            key={layer.id}
            position={[0, y, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onPick(layer.id);
            }}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "auto")}
          >
            <boxGeometry args={[layer.size, 0.55, layer.size]} />
            <meshStandardMaterial color={layer.color} transparent opacity={0.88} />
            <Label text={layer.label} color={layer.color} />
          </mesh>
        );
      })}
    </Scene>
  );
}
