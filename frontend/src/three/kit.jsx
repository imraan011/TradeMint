import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

// WebGL cannot read CSS variables by itself, so resolve the palette from :root.
export const palette = () => {
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(`--color-${n}`).trim();
  return { board: v("board"), line: v("board-type"), accent: v("accent"), paid: v("paid"), pending: v("pending"), white: v("cotton"), ink: v("ink") };
};

// A flat coloured box with hard edges: the whole visual language of the scenes.
export function Block({ size, color, edge, ...props }) {
  const geometry = useMemo(() => new THREE.BoxGeometry(...size), [size.join()]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);
  useEffect(() => () => (geometry.dispose(), edges.dispose()), [geometry, edges]);
  return (
    <group {...props}>
      <mesh geometry={geometry}>
        <meshLambertMaterial color={color} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={edge} />
      </lineSegments>
    </group>
  );
}

// Isometric camera, paused off screen, still for reduced motion.
export function Stage({ zoom, children, label, base = 600 }) {
  const [node, setNode] = useState(null);
  const [visible, setVisible] = useState(true);
  const [width, setWidth] = useState(600);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    io.observe(node);
    ro.observe(node);
    return () => (io.disconnect(), ro.disconnect());
  }, [node]);
  return (
    <div ref={setNode} style={{ position: "absolute", inset: 0 }} role="img" aria-label={label}>
      <Canvas
        orthographic
        dpr={[1, 2]}
        frameloop={still || !visible ? "demand" : "always"}
        camera={{ position: [10, 8.2, 10], zoom: zoom * Math.min(width / base, 1.2), near: -50, far: 100 }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      >
        <ambientLight intensity={2} />
        <directionalLight position={[4, 10, 2]} intensity={1.6} />
        {children}
      </Canvas>
    </div>
  );
}
