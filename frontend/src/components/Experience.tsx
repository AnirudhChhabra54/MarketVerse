import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Float, Stars } from "@react-three/drei";
import * as THREE from "three";

// Function to generate random positions
const getRandomPos = () => [(Math.random() - 0.5) * 15, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 5];

interface StockData {
    symbol: string;
    price: number;
    change: number;
    percent_change: number;
    volume: number;
    company: string;
}

const CyberCandle = ({ stock, onClick }: { stock: StockData; onClick: (s: StockData) => void }) => {
    const groupRef = useRef<THREE.Group>(null);
    const [hovered, setHover] = useState(false);

    // Color Palette: Cyan for Bullish, Purple for Bearish (Cyberpunk style)
    const isPositive = stock.change >= 0;
    const color = isPositive ? "#00f3ff" : "#bd00ff";

    // Height based on absolute percent change (min height 1.5, max 4)
    const height = Math.max(1.5, Math.min(Math.abs(stock.percent_change) * 5, 4));

    useFrame((state) => {
        if (!groupRef.current) return;
        // Float effect
        groupRef.current.position.y += Math.sin(state.clock.elapsedTime + stock.percent_change) * 0.002;
        // Slow rotation
        groupRef.current.rotation.y += 0.005;
    });

    const pos = useMemo(() => getRandomPos(), []);

    return (
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
            <group position={pos as [number, number, number]} ref={groupRef}>
                {/* Hit Box */}
                <mesh
                    onClick={() => onClick(stock)}
                    onPointerOver={() => setHover(true)}
                    onPointerOut={() => setHover(false)}
                    visible={false}
                >
                    <boxGeometry args={[1, height, 1]} />
                </mesh>

                {/* Outer Glass Shell */}
                <mesh scale={hovered ? 1.05 : 1}>
                    <boxGeometry args={[0.8, height, 0.8]} />
                    <meshPhysicalMaterial
                        color={color}
                        transparent
                        opacity={0.3}
                        roughness={0.1}
                        metalness={0.8}
                        emissive={color}
                        emissiveIntensity={0.5}
                        wireframe={false}
                    />
                </mesh>

                {/* Inner Wireframe Core (The "Data" look) */}
                <mesh scale={[0.9, 0.98, 0.9]}>
                    <boxGeometry args={[0.8, height, 0.8]} />
                    <meshBasicMaterial
                        color={color}
                        wireframe={true}
                        transparent
                        opacity={0.8}
                    />
                </mesh>

                {/* Directional Arrow (Floating inside/above) */}
                <group position={[0, height / 2 + 0.5, 0]}>
                    {/* Arrow Shape */}
                    <mesh rotation={[isPositive ? 0 : Math.PI, 0, 0]}>
                        <coneGeometry args={[0.3, 0.6, 4]} />
                        <meshBasicMaterial color="white" />
                    </mesh>
                </group>

                {/* Ticker Symbol */}
                <Text
                    position={[0, height / 2 + 1.2, 0]}
                    fontSize={0.4}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                    outlineWidth={0.02}
                    outlineColor="black"
                >
                    {stock.symbol}
                </Text>

                {/* Price Change */}
                <Text
                    position={[0, -height / 2 - 0.5, 0]}
                    fontSize={0.3}
                    color={color}
                    anchorX="center"
                    anchorY="middle"
                >
                    {stock.percent_change.toFixed(2)}%
                </Text>
            </group>
        </Float>
    );
};

export const Experience = ({ stocks, onSelect }: { stocks: StockData[], onSelect: (s: StockData) => void }) => {
    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            {stocks.map((stock) => (
                <CyberCandle key={stock.symbol} stock={stock} onClick={onSelect} />
            ))}
        </>
    );
};
