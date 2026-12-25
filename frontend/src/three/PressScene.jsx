import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Block, Stage, palette } from "./kit";

const LENGTH = 14;
const PARCELS = 5;

function Machine() {
  const c = useRef(palette()).current;
  const world = useRef(null);
  const head = useRef(null);
  const coin = useRef(null);
  const parcels = useRef([]);
  const slats = useRef([]);
  const clock = useRef(1.2);
  const [stamped, setStamped] = useState([]);

  useFrame(({ pointer }, delta) => {
    clock.current += Math.min(delta, 0.05);
    const t = clock.current;
    const done = [];
    let under = 0;
    parcels.current.forEach((p, i) => {
      if (!p) return;
      const x = ((t * 1.3 + (i * LENGTH) / PARCELS) % LENGTH) - LENGTH / 2;
      p.position.x = x;
      done[i] = x > 0;
      under = Math.max(under, 1 - Math.min(Math.abs(x) / 0.7, 1));
    });
    slats.current.forEach((s, i) => s && (s.position.x = ((t * 1.3 + i) % LENGTH) - LENGTH / 2));
    head.current.position.y = 3 - under * 1.55;
    coin.current.rotation.y = t * 1.6;
    coin.current.position.y = 4.9 + Math.sin(t * 2) * 0.18;
    // the whole machine turns a little with the pointer
    world.current.rotation.y += (pointer.x * 0.35 - world.current.rotation.y) * 0.06;
    if (done.some((d, i) => d !== stamped[i])) setStamped(done);
  });

  return (
    <group ref={world} position={[0, -1.4, 0]}>
      <Block size={[LENGTH, 0.5, 2.2]} color={c.board} edge={c.line} position={[0, -0.25, 0]} />
      {Array.from({ length: LENGTH }, (_, i) => (
        <group key={i} ref={(n) => (slats.current[i] = n)}>
          <Block size={[0.08, 0.04, 2.1]} color={c.line} edge={c.line} position={[0, 0.02, 0]} />
        </group>
      ))}
      {Array.from({ length: PARCELS }, (_, i) => (
        <group key={i} ref={(n) => (parcels.current[i] = n)}>
          <Block size={[1.15, 0.9, 1.15]} color={stamped[i] ? c.paid : c.white} edge={c.ink} position={[0, 0.5, 0]} />
          <Block size={[0.24, 0.02, 1.16]} color={stamped[i] ? c.white : c.pending} edge={c.ink} position={[0, 0.96, 0]} />
        </group>
      ))}
      <Block size={[0.5, 4.2, 0.4]} color={c.board} edge={c.line} position={[0, 2.1, -1.7]} />
      <Block size={[1.5, 0.5, 2.6]} color={c.board} edge={c.line} position={[0, 4.1, -0.6]} />
      <group ref={head}>
        <Block size={[0.45, 1.2, 0.45]} color={c.accent} edge={c.ink} position={[0, 0.8, 0]} />
        <Block size={[1.5, 0.45, 1.5]} color={c.accent} edge={c.ink} />
      </group>
      <group ref={coin}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.14, 32]} />
          <meshLambertMaterial color={c.pending} />
        </mesh>
      </group>
    </group>
  );
}

export default function PressScene() {
  return (
    <div className="scene">
      <Stage zoom={52} label="Parcels ride a belt through a press that stamps each one as paid">
        <Machine />
      </Stage>
      <p className="scene-key">White parcels are waiting. The press turns them green once paid.</p>
    </div>
  );
}
