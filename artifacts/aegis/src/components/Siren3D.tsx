import { motion } from "framer-motion";

/**
 * Pure-CSS 3D rotating siren beacon. Emits a sweeping cone of light that
 * rotates around a central rose lamp dome. Used inside EmergencyOverlay
 * while an alert is active.
 */
export function Siren3D({ size = 140 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size, perspective: 600 }}
      data-testid="siren-3d"
      aria-hidden
    >
      {/* Outer glow */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(244,63,94,0.55) 0%, rgba(244,63,94,0.15) 35%, transparent 70%)",
          filter: "blur(6px)",
        }}
      />

      {/* Rotating sweep cone */}
      <motion.div
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: size * 1.2,
            height: size * 0.55,
            transform: "translate(-2%, -50%)",
            background:
              "conic-gradient(from 0deg at 0% 50%, rgba(255,180,180,0.0) 0deg, rgba(255,80,80,0.55) 18deg, rgba(255,40,60,0.0) 38deg)",
            filter: "blur(4px)",
            mixBlendMode: "screen",
          }}
        />
        {/* Counter-sweep secondary */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: size * 1.1,
            height: size * 0.5,
            transform: "translate(-2%, -50%) rotate(180deg)",
            background:
              "conic-gradient(from 0deg at 0% 50%, rgba(255,180,180,0.0) 0deg, rgba(255,140,160,0.35) 14deg, rgba(255,40,60,0.0) 30deg)",
            filter: "blur(5px)",
            mixBlendMode: "screen",
          }}
        />
      </motion.div>

      {/* Base plate */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: size * 0.08,
          width: size * 0.78,
          height: size * 0.14,
          background:
            "linear-gradient(180deg, rgba(50,55,80,1) 0%, rgba(20,22,35,1) 100%)",
          borderRadius: size * 0.07,
          boxShadow:
            "0 8px 18px -6px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      />

      {/* Lamp dome with pulse */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: size * 0.46,
          height: size * 0.46,
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 35% 30%, #ffd1d1 0%, #ff5566 40%, #b91c1c 80%, #5b0a14 100%)",
          boxShadow:
            "0 0 28px 8px rgba(244,63,94,0.65), inset 0 -6px 14px rgba(0,0,0,0.4), inset 0 4px 10px rgba(255,255,255,0.35)",
        }}
        animate={{
          scale: [1, 1.06, 1],
          boxShadow: [
            "0 0 28px 8px rgba(244,63,94,0.55), inset 0 -6px 14px rgba(0,0,0,0.4), inset 0 4px 10px rgba(255,255,255,0.35)",
            "0 0 44px 14px rgba(244,63,94,0.85), inset 0 -6px 14px rgba(0,0,0,0.4), inset 0 4px 10px rgba(255,255,255,0.45)",
            "0 0 28px 8px rgba(244,63,94,0.55), inset 0 -6px 14px rgba(0,0,0,0.4), inset 0 4px 10px rgba(255,255,255,0.35)",
          ],
        }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Top highlight */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: size * 0.18,
          height: size * 0.10,
          marginTop: -size * 0.12,
          marginLeft: -size * 0.05,
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)",
          filter: "blur(1px)",
        }}
      />
    </div>
  );
}
