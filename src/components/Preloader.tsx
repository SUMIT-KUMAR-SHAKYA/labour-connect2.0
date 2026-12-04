"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
const SoftAurora = dynamic(() => import("./SoftAurora"), { ssr: false });
const FloatingParticles = dynamic(() => import("./FloatingParticles"), { ssr: false });

export default function Preloader({ onComplete }: { onComplete: () => void }) {
    const [done, setDone] = useState(false);

    useEffect(() => {
        // Duration of the animation
        const timer = setTimeout(() => {
            setDone(true);
            
            // Allow exit transition to complete before calling onComplete
            setTimeout(() => {
                onComplete();
                
                // Dispatch custom event and set global flag for coordination
                if (typeof window !== "undefined") {
                    (window as any).lc_preloader_done = true;
                    window.dispatchEvent(new Event("lc_preloader_finished"));
                }
            }, 800);
        }, 3200);

        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <AnimatePresence>
            {!done && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
                    className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-slate-950 overflow-hidden"
                >
                    {/* Background Visual Components */}
                    <div className="absolute inset-0 z-0 opacity-40">
                        <SoftAurora
                            color1="#14b8a6"
                            color2="#0ea5e9"
                            speed={0.4}
                            scale={1.5}
                            brightness={1.2}
                            noiseFrequency={2.5}
                            noiseAmplitude={1}
                            bandHeight={0.5}
                            bandSpread={1.0}
                        />
                    </div>

                    <div className="absolute inset-0 z-0 pointer-events-none">
                        <FloatingParticles />
                    </div>

                    {/* Central Glowing Logo */}
                    <div className="relative z-10 flex flex-col items-center">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="w-32 h-32 rounded-[42px] flex items-center justify-center mb-10 relative"
                        >
                            {/* Deep Background Glow */}
                            <div className="absolute inset-0 rounded-[42px] bg-primary blur-3xl opacity-30 animate-pulse" />
                            
                            {/* Inner Glow / Border */}
                            <div className="absolute inset-[-4px] rounded-[46px] bg-gradient-to-br from-blue-400 via-teal-400 to-indigo-500 opacity-50 blur-sm" />

                            {/* Main Logo Card */}
                            <div className="absolute inset-0 rounded-[42px] bg-gradient-to-br from-blue-600 to-teal-500 shadow-2xl flex items-center justify-center border border-white/30 overflow-hidden">
                                 {/* Light Flare */}
                                 <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-white/10 rotate-45" />
                                 <span className="relative z-20 text-white font-black text-5xl tracking-tighter drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]">
                                    LC
                                </span>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4, duration: 0.8 }}
                            className="flex flex-col items-center gap-3"
                        >
                            <h1 className="text-white text-4xl md:text-5xl font-black tracking-tighter flex items-center gap-1">
                                LABOUR<span className="text-primary">CONNECT</span>
                            </h1>
                            <div className="flex items-center gap-4">
                                <div className="h-[2px] w-12 bg-gradient-to-r from-transparent to-primary" />
                                <p className="text-slate-400 font-bold tracking-[0.3em] uppercase text-xs">
                                    Crafting Excellence
                                </p>
                                <div className="h-[2px] w-12 bg-gradient-to-l from-transparent to-primary" />
                            </div>
                        </motion.div>
                    </div>

                    {/* Progress Indicator */}
                    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3, ease: "linear" }}
                            className="h-full bg-primary shadow-[0_0_15px_rgba(37,99,235,0.8)]"
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
