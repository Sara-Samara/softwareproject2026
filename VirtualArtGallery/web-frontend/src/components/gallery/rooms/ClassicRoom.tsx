export function ClassicRoom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#1e1811" roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[0, 2.4, -10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#ece6dc" roughness={0.72} /></mesh>
      <mesh position={[0, 2.4, 10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#ece6dc" roughness={0.72} /></mesh>
      <mesh position={[-10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#ece6dc" roughness={0.72} /></mesh>
      <mesh position={[10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#ece6dc" roughness={0.72} /></mesh>
      <mesh position={[0, 4.8, 0]}><boxGeometry args={[22, 0.14, 22]} /><meshStandardMaterial color="#f3efe8" roughness={0.9} /></mesh>
    </group>
  );
}