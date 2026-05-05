export function MinimalistRoom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#f5f5f0" roughness={0.3} metalness={0.02} />
      </mesh>
      <mesh position={[0, 2.4, -10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
      <mesh position={[0, 2.4, 10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
      <mesh position={[-10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
      <mesh position={[10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
      <mesh position={[0, 4.8, 0]}><boxGeometry args={[22, 0.1, 22]} /><meshStandardMaterial color="#ffffff" roughness={0.8} /></mesh>
    </group>
  );
}