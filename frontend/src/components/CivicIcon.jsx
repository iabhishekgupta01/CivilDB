import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const iconsData = [
  { x: -3, y: 1, z: 0, speed: 0.4 },
  { x: 2, y: -1, z: -1, speed: 0.6 },
  { x: 0, y: 2, z: 1, speed: 0.5 },
  { x: -1, y: -2, z: 0.5, speed: 0.7 },
  { x: 3, y: 0, z: -1, speed: 0.3 },
];

export default function CivicIcon({ scrollFactor }) {
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      iconsData.forEach((icon, i) => {
        const time = Date.now() * 0.001 * icon.speed + scrollFactor;
        groupRef.current.children[i].position.x = icon.x + Math.cos(time) * 0.5;
        groupRef.current.children[i].position.y = icon.y + Math.sin(time) * 0.5;
        groupRef.current.children[i].rotation.y = time * 0.5;
      });
    }
  });

  return (
    <group ref={groupRef}>
      {iconsData.map((icon, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#00bfae" emissive="#00bfae" />
        </mesh>
      ))}
    </group>
  );
}
