export function DarkModeRoom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 2.4, -10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#111111" roughness={0.5} metalness={0.05} /></mesh>
      <mesh position={[0, 2.4, 10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#111111" roughness={0.5} metalness={0.05} /></mesh>
      <mesh position={[-10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#111111" roughness={0.5} metalness={0.05} /></mesh>
      <mesh position={[10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#111111" roughness={0.5} metalness={0.05} /></mesh>
      <mesh position={[0, 4.8, 0]}><boxGeometry args={[22, 0.14, 22]} /><meshStandardMaterial color="#0f0f0f" roughness={0.7} /></mesh>
    </group>
  );
}