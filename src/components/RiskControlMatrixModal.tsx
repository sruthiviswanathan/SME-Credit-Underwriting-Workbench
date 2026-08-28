import React from "react";
import { RiskControl } from "../types";
import { SlidersHorizontal, CheckCircle2, Shield, AlertCircle } from "lucide-react";

interface RiskControlMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  controls: RiskControl[];
}

export const RiskControlMatrixModal: React.FC<RiskControlMatrixModalProps> = ({
  isOpen,
  onClose,
  controls,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Enterprise Risk & Governance Controls Matrix
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Mandatory Operational Risk Controls (RC-1 to RC-5)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 text-xs font-semibold rounded-lg"
          >
            Close
          </button>
        </div>

        {/* Controls List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {controls.map((rc) => (
            <div
              key={rc.id}
              className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded font-mono font-bold bg-indigo-100 text-indigo-900 border border-indigo-200 text-[11px]">
                    {rc.id}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">{rc.control}</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <CheckCircle2 className="w-3 h-3" /> {rc.status}
                </span>
              </div>

              <div className="text-slate-600">
                <strong className="text-slate-800">Target Risk:</strong> {rc.risk}
              </div>

              <div className="text-slate-500 text-[11px]">
                <strong className="text-slate-700">Governance Description:</strong> {rc.description}
              </div>

              <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-200/60">
                Enforcement Layer / Owner: <span className="font-semibold text-slate-600">{rc.owner}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
