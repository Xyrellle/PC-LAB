import type { PCComponent, Vec3 } from "../../types/pc";

function Box({
  size,
  at = [0, 0, 0],
  color,
  metal = 0.5,
}: {
  size: Vec3;
  at?: Vec3;
  color: string;
  metal?: number;
}) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metal} roughness={0.48} />
    </mesh>
  );
}
function Fan({ size = 0.85, at = [0, 0, 0] }: { size?: number; at?: Vec3 }) {
  return (
    <group position={at}>
      <Box size={[size, size, 0.09]} color="#293237" />
      <mesh position={[0, 0, 0.065]}>
        <torusGeometry args={[size * 0.38, 0.035, 8, 32]} />
        <meshStandardMaterial color="#82d9b0" metalness={0.4} roughness={0.4} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 7]}>
          <mesh position={[size * 0.19, 0, 0.075]} rotation={[0, 0, 0.5]}>
            <boxGeometry args={[size * 0.29, size * 0.13, 0.025]} />
            <meshStandardMaterial
              color="#65787e"
              metalness={0.5}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[size * 0.11, size * 0.11, 0.04, 16]} />
        <meshStandardMaterial color="#1c2427" />
      </mesh>
    </group>
  );
}
export default function ProceduralPart({ part }: { part: PCComponent }) {
  const { dimensions: d, color, kind } = part;
  if (kind === "case")
    return (
      <group>
        {[-1, 1].flatMap((x) =>
          [-1, 1].map((z) => (
            <Box
              key={`${x}${z}`}
              size={[0.1, 4.5, 0.1]}
              at={[x * 1.35, 0, z * 1.25]}
              color={color}
            />
          )),
        )}
        {[-1, 1].flatMap((y) =>
          [-1, 1].map((z) => (
            <Box
              key={`h${y}${z}`}
              size={[2.8, 0.1, 0.1]}
              at={[0, y * 2.2, z * 1.25]}
              color={color}
            />
          )),
        )}
        {[-1, 1].flatMap((y) =>
          [-1, 1].map((x) => (
            <Box
              key={`d${y}${x}`}
              size={[0.1, 0.1, 2.6]}
              at={[x * 1.35, y * 2.2, 0]}
              color={color}
            />
          )),
        )}
        <Box size={[2.8, 0.12, 2.6]} at={[0, -2.2, 0]} color="#30393e" />
        <Box size={[2.7, 0.07, 2.5]} at={[0, 2.2, 0]} color="#39454a" />
        {[-1, 1].flatMap((x) =>
          [-1, 1].map((z) => (
            <Box
              key={`foot${x}${z}`}
              size={[0.35, 0.16, 0.4]}
              at={[x, -2.34, z * 0.85]}
              color="#11181b"
            />
          )),
        )}
      </group>
    );
  if (kind === "fan") return <Fan size={d[0]} />;
  if (kind === "cooler")
    return (
      <group>
        {Array.from({ length: 10 }, (_, i) => (
          <Box
            key={i}
            size={[0.88, 0.045, 0.68]}
            at={[0, -0.43 + i * 0.095, -0.05]}
            color={color}
            metal={0.8}
          />
        ))}
        <Fan size={0.85} at={[0, 0, 0.4]} />
        {[-0.25, 0.25].map((x) => (
          <Box
            key={x}
            size={[0.065, 0.95, 0.07]}
            at={[x, 0, -0.2]}
            color="#b99765"
          />
        ))}
      </group>
    );
  if (kind === "gpu")
    return (
      <group>
        <Box size={d} color={color} />
        <group position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <Fan size={0.82} at={[-0.54, 0, 0]} />
          <Fan size={0.82} at={[0.54, 0, 0]} />
        </group>
        <Box size={[1.65, 0.035, 0.045]} at={[0, -0.1, 0.68]} color="#8fdeb9" />
        <Box size={[0.1, 0.6, 1.4]} at={[-1.08, 0, 0]} color="#929fa3" />
      </group>
    );
  if (kind === "board")
    return (
      <group>
        <Box size={d} color={color} />
        <Box
          size={[0.72, 0.72, 0.065]}
          at={[-0.25, 0.55, 0.09]}
          color="#253135"
        />
        {[-0.4, -0.7, -1.02].map((y) => (
          <Box
            key={y}
            size={[1.75, 0.06, 0.08]}
            at={[-0.03, y, 0.1]}
            color="#222b2e"
          />
        ))}
        {[0.66, 0.92].map((x) => (
          <Box
            key={x}
            size={[0.11, 1.35, 0.07]}
            at={[x, 0.5, 0.09]}
            color="#1b2827"
          />
        ))}
        <Box size={[0.4, 1.1, 0.28]} at={[-0.98, 0.65, 0.15]} color="#7e8b8f" />
        <Box size={[0.4, 0.5, 0.16]} at={[0.6, -0.85, 0.13]} color="#526767" />
        {Array.from({ length: 8 }, (_, i) => (
          <Box
            key={i}
            size={[0.05, 0.18, 0.035]}
            at={[-0.7 + i * 0.16, 1.24, 0.08]}
            color="#aac0a7"
          />
        ))}
      </group>
    );
  if (kind === "ram")
    return (
      <group>
        <Box size={d} color="#273c39" />
        <Box size={[d[0] + 0.02, d[1], 0.07]} at={[0, 0, 0.18]} color={color} />
        {[-0.4, -0.1, 0.2, 0.5].map((y) => (
          <Box
            key={y}
            size={[0.16, 0.19, 0.05]}
            at={[0, y, 0.07]}
            color="#101f1c"
          />
        ))}
      </group>
    );
  if (kind === "psu")
    return (
      <group>
        <Box size={d} color={color} />
        {Array.from({ length: 9 }, (_, i) => (
          <Box
            key={i}
            size={[1.25, 0.025, 0.025]}
            at={[0, -0.28 + i * 0.07, 0.91]}
            color="#182023"
          />
        ))}
        <Box size={[0.48, 0.23, 0.025]} at={[0.86, 0, 0.3]} color="#8fdeb9" />
      </group>
    );
  if (kind === "nvme")
    return (
      <group>
        <Box size={d} color={color} />
        {[-0.25, 0, 0.25].map((x) => (
          <Box
            key={x}
            size={[0.16, 0.15, 0.03]}
            at={[x, 0, 0.06]}
            color="#20292c"
          />
        ))}
      </group>
    );
  return (
    <group>
      <Box size={d} color={color} />
      <Box
        size={[d[0] * 0.7, d[1] * 0.5, 0.015]}
        at={[0, 0, d[2] / 2 + 0.01]}
        color={kind === "cpu" ? "#dae2e0" : "#23353a"}
      />
    </group>
  );
}
