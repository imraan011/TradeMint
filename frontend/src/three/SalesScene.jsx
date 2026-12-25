import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { money } from "../api";
import { Block, Stage, palette } from "./kit";

const DAYS = 10;
const SHELF = 8;

// Back row: revenue per day. Front row: stock per product, one crate for every 5 units.
function Data({ days, products }) {
  const c = useRef(palette()).current;
  const world = useRef(null);
  const bars = useRef([]);
  const crates = useRef([]);
  const age = useRef(0);
  const max = Math.max(...days.map((d) => d.revenue), 1);

  useFrame(({ pointer }, delta) => {
    age.current += Math.min(delta, 0.05);
    bars.current.forEach((b, i) => {
      if (!b) return;
      const k = Math.min(Math.max((age.current - i * 0.08) / 0.7, 0), 1);
      b.scale.y = Math.max(1 - (1 - k) ** 3, 0.001);
    });
    crates.current.forEach((g, i) => g && (g.position.y = Math.sin(age.current * 1.8 + i * 0.7) * 0.07));
    world.current.rotation.y += (pointer.x * 0.3 - world.current.rotation.y) * 0.06;
  });

  return (
    <group ref={world} position={[0, -0.9, 0]}>
      <Block size={[11.5, 0.25, 5]} color={c.board} edge={c.line} position={[0, -0.13, 0]} />
      {Array.from({ length: DAYS }, (_, i) => {
        const day = days.slice(-DAYS)[i];
        const h = day ? 0.3 + (day.revenue / max) * 2.7 : 0.08;
        return (
          <group key={i} position={[(i - (DAYS - 1) / 2) * 1.08, 0, -1.2]} ref={(n) => (bars.current[i] = n)}>
            <Block size={[0.7, h, 0.7]} color={day ? c.accent : c.board} edge={day ? c.ink : c.line} position={[0, h / 2, 0]} />
          </group>
        );
      })}
      {products.slice(0, SHELF).map((p, i) => (
        <group key={p._id} position={[(i - (SHELF - 1) / 2) * 1.3, 0, 1.3]}>
          <group ref={(n) => (crates.current[i] = n)}>
            {Array.from({ length: Math.min(Math.ceil(p.stock / 5), 5) }, (_, level) => (
              <Block key={level} size={[0.8, 0.34, 0.8]} color={p.stock <= 5 ? c.pending : c.paid} edge={c.ink} position={[0, 0.2 + level * 0.4, 0]} />
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}

export default function SalesScene({ days, products }) {
  const latest = days.at(-1);
  return (
    <div className="scene scene--dash">
      <Stage zoom={36} base={480} label="Orange towers show revenue by day, green and amber crates show stock">
        <Data days={days} products={products} />
      </Stage>
      <p className="scene-key">
        Orange: revenue by day{latest ? ` (latest ${money(latest.revenue)})` : ""}. Green: stock. Amber: 5 or fewer left.
      </p>
    </div>
  );
}
