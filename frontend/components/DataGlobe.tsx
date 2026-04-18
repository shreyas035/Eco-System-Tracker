"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

export default function DataGlobe() {
  const [points, setPoints] = useState<any[]>([]);

  useEffect(() => {
    // random demo points (you can replace with real carbon data later)
    const data = Array.from({ length: 200 }, () => ({
      lat: (Math.random() - 0.5) * 180,
      lng: (Math.random() - 0.5) * 360,
      size: Math.random() * 0.5 + 0.2,
    }));

    setPoints(data);
  }, []);

  return (
  <div className="w-full h-full">
    <Globe
      width={160}
      height={160}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
      backgroundColor="rgba(0,0,0,0)"
      pointsData={points}
      pointAltitude="size"
      pointColor={() => "#00ff88"}
      pointRadius={0.4}
      autoRotate={true}
      autoRotateSpeed={0.6}
    />
  </div>
);
}