"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export const BackgroundBubbles = () => {
    const [positions, setPositions] = useState<{ x: number, y: number }[]>([]);

    useEffect(() => {
        const newPositions = Array.from({ length: 10 }).map(() => ({
            x: Math.random() * window.innerWidth - window.innerWidth / 2,
            y: Math.random() * window.innerHeight - window.innerHeight / 2,
        }));
        setPositions(newPositions);
    }, []);

    return (
        <>
            {positions.map((pos, i) => (
                <motion.span
                    key={i}
                    className="absolute w-3 h-3 rounded-full bg-primary/30"
                    initial={{ x: pos.x, y: pos.y, opacity: 0.3 }}
                    animate={{
                        x: [Math.random() * 200 - 100, Math.random() * -200, Math.random() * 200],
                        y: [Math.random() * 200 - 100, Math.random() * 200, Math.random() * -200],
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 15 + Math.random() * 8,
                        repeat: Infinity,
                        repeatType: "mirror",
                        ease: "easeInOut",
                    }}
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                    }}
                />
            ))}
        </>
    );
};
