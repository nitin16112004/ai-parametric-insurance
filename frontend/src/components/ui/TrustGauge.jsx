import { motion } from "framer-motion";

export default function TrustGauge({ value = 50 }) {
  const v = Math.max(0, Math.min(100, value));
  const angle = (v / 100) * 180;
  const color =
    v >= 80 ? "from-emerald-400 to-emerald-600" :
    v >= 50 ? "from-yellow-400 to-amber-600" :
    "from-red-400 to-rose-600";

  return (
    <div className="relative w-56 h-32 mx-auto">
      <div className="absolute inset-0 rounded-t-full border-8 border-slate-700/70 border-b-0" />
      <motion.div
        initial={{ rotate: -90 }}
        animate={{ rotate: -90 + angle }}
        transition={{ type: "spring", stiffness: 90, damping: 14 }}
        className="absolute left-1/2 bottom-0 w-1 h-24 origin-bottom -translate-x-1/2 rounded-full bg-white"
      />
      <div className="absolute inset-x-0 bottom-2 text-center">
        <p className={`text-3xl font-bold bg-gradient-to-r ${color} bg-clip-text text-transparent`}>{v}</p>
        <p className="text-xs text-slate-400">Trust Score</p>
      </div>
    </div>
  );
}