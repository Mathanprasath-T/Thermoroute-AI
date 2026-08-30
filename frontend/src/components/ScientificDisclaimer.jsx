import React from 'react';
import { Info } from 'lucide-react';

export default function ScientificDisclaimer() {
  return (
    <div className="p-3 rounded-2xl bg-dark-900/60 border border-dark-700/60 text-slate-400 text-xs flex items-start gap-2.5 my-4">
      <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
      <div className="leading-relaxed text-[11px] font-mono">
        <strong className="text-slate-200">Decision-Support & Scientific Disclosure:</strong> Street-level microclimate temperatures, Land Surface Temperature (LST) correlations, and kinetic shelf-life decay predictions are simulated estimations produced by our machine learning and physics models for logistics risk intelligence. They do not replace calibrated scientific food-safety laboratory certification.
      </div>
    </div>
  );
}
