import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import { Walls } from "../components/BuildingMap3D";
import { openPlanWalls } from "../lib/openPlanWalls";
import sample from "./ground-floor.openplan3d.json";
import sampleUrl from "./ground-floor.openplan3d.json?url";

const walls = openPlanWalls(sample, 0, 0);

export default function FloorPlanDemo() {
  const [view, setView] = useState({ top: false, revision: 0 });
  return (
    <main className="map-editor" style={{ width: "min(calc(100% - 32px), 1100px)", margin: "32px auto" }}>
      <header className="live-head">
        <div className="live-title"><h1>AccessAI ground floor</h1></div>
        <a className="btn small" href={sampleUrl} download="ground-floor.openplan3d.json">
          Download OpenPlan3D plan
        </a>
      </header>
      <p className="map-hint">
        Traced from the repository’s ground-floor drawing. Dimensions are approximate.
        Drag to orbit and scroll to zoom.
      </p>
      <div className="live-actions">
        <button type="button" className="btn small" aria-pressed={!view.top}
          onClick={() => setView({ top: false, revision: view.revision + 1 })}>3D view</button>
        <button type="button" className="btn small" aria-pressed={view.top}
          onClick={() => setView({ top: true, revision: view.revision + 1 })}>Top view</button>
      </div>
      <div className="building-map" style={{ height: "min(66vh, 660px)" }}>
        <Canvas
          key={view.revision}
          aria-label="3D ground-floor walls and door openings"
          camera={{ position: view.top ? [19, 46, 10.1] : [41, 33, 39], fov: 49 }}
          fallback={<p className="map-hint">The 3D view requires WebGL.</p>}
        >
          <color attach="background" args={["#0b1020"]} />
          <ambientLight intensity={1.1} />
          <directionalLight position={[40, 30, 10]} intensity={2} />
          <mesh position={[19, -0.04, 10.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[36, 19]} />
            <meshStandardMaterial color="#263951" />
          </mesh>
          <Walls walls={walls} height={2.8} />
          <OrbitControls target={[19, 0, 10]} maxPolarAngle={Math.PI / 2.02}
            minDistance={4} maxDistance={100} />
        </Canvas>
      </div>
    </main>
  );
}
