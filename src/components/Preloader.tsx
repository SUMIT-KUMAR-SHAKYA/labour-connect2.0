"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Particle {
    id: number;
    x: number;
    y: number;
    size: number;
    vx: number;
    vy: number;
}

interface PreloaderProps {
    onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
    const [progress, setProgress] = useState(0);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [lasersActive, setLasersActive] = useState(false);
    const [done, setDone] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animFrameRef = useRef<number>(0);
    const particlesRef = useRef<Particle[]>([]);

    // Init particles
    useEffect(() => {
        const count = 22;
        const initial: Particle[] = Array.from({ length: count }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 3 + 1.5,
            vx: (Math.random() - 0.5) * 0.06,
            vy: (Math.random() - 0.5) * 0.06,
        }));
        setParticles(initial);
        particlesRef.current = initial;
    }, []);

    // Animate particles via canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particlesRef.current = particlesRef.current.map((p) => {
                let nx = p.x + p.vx;
                let ny = p.y + p.vy;
                let nvx = p.vx;
                let nvy = p.vy;
                if (nx < 0 || nx > 100) { nvx = -nvx; nx = Math.max(0, Math.min(100, nx)); }
                if (ny < 0 || ny > 100) { nvy = -nvy; ny = Math.max(0, Math.min(100, ny)); }
                const px = (nx / 100) * canvas.width;
                const py = (ny / 100) * canvas.height;
                const gradient = ctx.createRadialGradient(px, py, 0, px, py, p.size * 4);
                gradient.addColorStop(0, "rgba(255,255,255,0.9)");
                gradient.addColorStop(0.4, "rgba(20,184,166,0.5)");
                gradient.addColorStop(1, "rgba(20,184,166,0)");
                ctx.beginPath();
                ctx.arc(px, py, p.size, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(255,255,255,0.85)";
                ctx.fill();
                ctx.beginPath();
                ctx.arc(px, py, p.size * 4, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();
                return { ...p, x: nx, y: ny, vx: nvx, vy: nvy };
            });
            animFrameRef.current = requestAnimationFrame(animate);
        };
        animFrameRef.current = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animFrameRef.current);
            window.removeEventListener("resize", resize);
        };
    }, []);

    // Progress bar
    useEffect(() => {
        const timer = setTimeout(() => setLasersActive(true), 200);
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        setDone(true);
                        setTimeout(onComplete, 600);
                    }, 400);
                    return 100;
                }
                return prev + 0.8;
            });
        }, 20);
        return () => { clearInterval(interval); clearTimeout(timer); };
    }, [onComplete]);

    const corners = [
        { x1: 0, y1: 0, x2: 50, y2: 50, name: "top-left" },
        { x1: 100, y1: 0, x2: 50, y2: 50, name: "top-right" },
        { x1: 0, y1: 100, x2: 50, y2: 50, name: "bottom-left" },
        { x1: 100, y1: 100, x2: 50, y2: 50, name: "bottom-right" },
    ];

    return (
        <AnimatePresence>
            {!done && (
                <motion.div
                    key="preloader"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    className="fixed inset-0 z-[9999] overflow-hidden"
                    style={{ backgroundColor: "#020617" }}
                >
                    {/* Teal Grid */}
                    <div className="absolute inset-0 teal-grid opacity-60" />

                    {/* Particle Canvas */}
                    <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

                    {/* SVG Laser Lines */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                        {corners.map((corner, i) => (
                            <motion.line
                                key={corner.name}
                                x1={`${corner.x1}%`}
                                y1={`${corner.y1}%`}
                                x2={`${corner.x1}%`}
                                y2={`${corner.y1}%`}
                                stroke="url(#laserGrad)"
                                strokeWidth="0.15"
                                strokeLinecap="round"
                                initial={{ x2: `${corner.x1}%`, y2: `${corner.y1}%`, opacity: 0 }}
                                animate={
                                    lasersActive
                                        ? { x2: `${corner.x2}%`, y2: `${corner.y2}%`, opacity: [0, 1, 1, 0.6] }
                                        : {}
                                }
                                transition={{ duration: 2, ease: "easeInOut", delay: i * 0.05 }}
                            />
                        ))}
                        <defs>
                            <linearGradient id="laserGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.8" />
                                <stop offset="50%" stopColor="#3b82f6" stopOpacity="1" />
                                <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.6" />
                            </linearGradient>
                        </defs>
                    </svg>

                    {/* Center Logo */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-8">
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.3, duration: 0.6, ease: "backOut" }}
                            className="relative flex items-center justify-center"
                        >
                            {/* Outer Ring – Teal */}
                            <div className="absolute w-28 h-28 rounded-full border-2 border-teal-400/50 spin-slow" />
                            {/* Inner Ring – Blue */}
                            <div className="absolute w-20 h-20 rounded-full border border-blue-500/60 spin-slow-reverse" />
                            {/* Dashes on outer ring */}
                            <div
                                className="absolute w-28 h-28 rounded-full spin-slow"
                                style={{
                                    background: "transparent",
                                    borderRadius: "50%",
                                    border: "2px dashed rgba(20,184,166,0.3)",
                                }}
                            />
                            {/* Logo Box */}
                            <motion.div
                                className="relative z-10 w-16 h-16 rounded-xl flex items-center justify-center text-white font-black text-2xl tracking-wider"
                                style={{
                                    background: "linear-gradient(135deg, #1d4ed8, #0284c7)",
                                    boxShadow: "0 0 30px rgba(59,130,246,0.7), 0 0 60px rgba(59,130,246,0.3)",
                                }}
                                animate={{ boxShadow: ["0 0 30px rgba(59,130,246,0.7), 0 0 60px rgba(59,130,246,0.3)", "0 0 50px rgba(20,184,166,0.8), 0 0 80px rgba(20,184,166,0.4)", "0 0 30px rgba(59,130,246,0.7), 0 0 60px rgba(59,130,246,0.3)"] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            >
                                LC
                            </motion.div>
                        </motion.div>

                        {/* Brand name */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7, duration: 0.5 }}
                            className="text-center"
                        >
                            <p className="text-xl font-bold tracking-[0.3em] text-white/90 uppercase">
                                Labour<span className="gradient-text">Connect</span>
                            </p>
                            <p className="text-xs text-teal-400/70 tracking-[0.5em] mt-1 uppercase">
                                Initializing Platform
                            </p>
                        </motion.div>

                        {/* Progress Bar */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 }}
                            className="w-72 md:w-96"
                        >
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-teal-400/70 tracking-widest font-mono uppercase">
                                    SYSTEM_HANDSHAKE
                                </span>
                                <span className="text-xs text-blue-400 font-mono font-bold">
                                    {Math.round(progress)}%
                                </span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10">
                                <motion.div
                                    className="h-full rounded-full btn-shimmer"
                                    style={{ width: `${progress}%` }}
                                    transition={{ ease: "linear" }}
                                />
                            </div>
                            <div className="mt-2 text-xs text-white/30 font-mono tracking-widest text-center">
                                {progress < 30 ? "LOADING MODULES..." : progress < 60 ? "SYNCING DATA..." : progress < 90 ? "CONNECTING NODES..." : "READY TO LAUNCH..."}
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
