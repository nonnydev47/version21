// "use client";

// import React, { useCallback } from "react";
// import ParticlesJS from "react-tsparticles";
// import type { Engine } from "tsparticles-engine";
// import { loadSlim } from "tsparticles-slim";

// export default function Particles({ className, quantity = 20 }: { className?: string; quantity?: number }) {
//     const particlesInit = useCallback(async (engine: Engine) => {
//         await loadSlim(engine);
//     }, []);

//     return (
//         <ParticlesJS
//             id="tsparticles"
//             init={particlesInit}
//             className={className}
//             options={{
//                 background: { color: "transparent" },
//                 fpsLimit: 60,
//                 interactivity: {
//                     events: { onHover: { enable: true, mode: "repulse" }, resize: true },
//                     modes: { repulse: { distance: 100, duration: 0.4 } }
//                 },
//                 particles: {
//                     number: { value: quantity, density: { enable: true, area: 800 } },
//                     color: { value: "#22c55e" },
//                     links: { enable: true, color: "#22c55e", distance: 120, opacity: 0.3 },
//                     opacity: { value: 0.5 },
//                     size: { value: { min: 1, max: 3 } },
//                     move: { enable: true, speed: 0.5 }
//                 },
//                 detectRetina: true
//             }}
//         />
//     );
// }
