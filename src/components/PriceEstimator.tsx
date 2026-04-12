"use client";

import { useState } from "react";
import { Calculator, Clock, Briefcase } from "lucide-react";
import { motion } from "framer-motion";

export default function PriceEstimator() {
    const [category, setCategory] = useState("Electrician");
    const [hours, setHours] = useState(4);

    const calculateWage = () => {
        let baseRate = 200;
        switch (category) {
            case "Electrician": baseRate = 250; break;
            case "Plumber": baseRate = 220; break;
            case "Painter": baseRate = 180; break;
            case "Carpenter": baseRate = 240; break;
            case "Mason": baseRate = 200; break;
            case "Helper": baseRate = 120; break;
        }
        const minWage = (baseRate * hours * 0.9).toFixed(0);
        const maxWage = (baseRate * hours * 1.1).toFixed(0);
        return `₹${minWage} - ₹${maxWage}`;
    };

    const categories = ["Electrician", "Plumber", "Painter", "Carpenter", "Mason", "Helper"];

    return (
        <section className="py-20 px-4">
            <div className="max-w-xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="glass rounded-[32px] p-8 md:p-10 shadow-2xl relative overflow-hidden"
                >
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -ml-16 -mb-16" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-primary rounded-2xl text-white shadow-xl shadow-primary/20">
                                <Calculator size={24} />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-foreground">Price Estimator</h3>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Instant Quotation</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            {/* Category Selection */}
                            <div>
                                <label className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-3 block">Service Category</label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {categories.map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setCategory(c)}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all border ${
                                                category === c
                                                ? "bg-primary text-white border-primary shadow-lg scale-105"
                                                : "bg-background/50 text-muted-foreground border-border hover:border-primary/50"
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Hours Selection */}
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <label className="text-sm font-black uppercase tracking-widest text-muted-foreground">Estimated Hours</label>
                                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-sm font-black">
                                        {hours} Hours
                                    </span>
                                </div>
                                <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                                    <div 
                                        className="absolute top-0 left-0 h-full bg-primary transition-all duration-300"
                                        style={{ width: `${(hours / 12) * 100}%` }}
                                    />
                                    <input
                                        type="range"
                                        min="1"
                                        max="12"
                                        value={hours}
                                        onChange={(e) => setHours(Number(e.target.value))}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                </div>
                                <div className="flex justify-between mt-2">
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Minimal Job</span>
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Shift</span>
                                </div>
                            </div>

                            {/* Result Display */}
                            <motion.div
                                key={calculateWage()}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-gradient-to-br from-primary to-blue-600 rounded-[24px] p-6 text-center shadow-2xl shadow-primary/30 border border-white/20"
                            >
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 mb-1">Total Estimated Cost</p>
                                <div className="text-4xl font-black text-white tracking-tighter">
                                    {calculateWage()}
                                </div>
                                <div className="mt-2 h-1 w-12 bg-white/20 rounded-full mx-auto" />
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
