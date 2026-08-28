import React, { useState } from "react";
import { Application, ExtractedField, FieldStatus, Role, hasPermission } from "../types";
import {
  FileText,
  Sparkles,
  CheckCircle2,
  AlertOctagon,
  ArrowRight,
  Edit,
  Eye,
  Lock,
  Download,
  Copy,
  Check,
} from "lucide-react";

interface MemoDraftingPanelProps {
  application: Application;
  onUpdateMemo: (memoContent: string) => void;
  onSubmitForApproval: () => void;
  onGenerateMemo: () => void;
  isGenerating: boolean;
  currentRole: Role;
  currentActorId: string;
}

export const MemoDraftingPanel: React.FC<MemoDraftingPanelProps> = ({
  application,
  onUpdateMemo,
  onSubmitForApproval,
  onGenerateMemo,
  isGenerating,
  currentRole,
  currentActorId,
}) => {
  const [isPreview, setIsPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const canEditMemo = hasPermission(currentRole, "edit_memo");

  const acceptedFields = application.extracted_fields.filter(
    (f) => f.status === FieldStatus.ACCEPTED || f.status === FieldStatus.EDITED
  );

  const hasMinimumEvidence = acceptedFields.length > 0;

  const handleCopy = () => {
    if (!application.memo) return;
    navigator.clipboard.writeText(application.memo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">
              Credit Underwriting Memorandum (FR-007 Grounded Synthesis)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
              Anti-Hallucination Enforced (RC-1)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Credit memos cite verified financial metrics and explicit evidence IDs only.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-200 p-0.5 rounded-lg flex items-center text-xs">
            <button
              onClick={() => setIsPreview(false)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                !isPreview ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Edit className="w-3 h-3 inline mr-1" />
              Editor
            </button>
            <button
              onClick={() => setIsPreview(true)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                isPreview ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Eye className="w-3 h-3 inline mr-1" />
              Formatted Preview
            </button>
          </div>

          <button
            id="btn-generate-grounded-memo"
            onClick={onGenerateMemo}
            disabled={isGenerating || !hasMinimumEvidence}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-all ${
              !hasMinimumEvidence
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : isGenerating
                ? "bg-indigo-400 text-white cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 text-white active:scale-98"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            {isGenerating ? "Generating Memo..." : "Draft with Gemini AI (FR-007)"}
          </button>
        </div>
      </div>

      {/* Minimum Evidence Gate Warning (FR-007) */}
      {!hasMinimumEvidence && (
        <div className="p-4 bg-rose-50 border-b border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
          <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">
              🛑 BLOCKED (FR-007 & RC-5): Minimum Accepted Evidence Criteria Not Met
            </div>
            <p className="mt-0.5 text-rose-800">
              The AI Assist cannot generate a credit memo without at least one human-verified metric (Accepted or Edited).
              Please return to the <strong>2. Human Verification</strong> tab and verify the financial metrics first.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="p-5 space-y-4">
        {/* Verified Facts Reference Chips */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-slate-700">Verified Evidence Facts:</span>
            {acceptedFields.map((f) => (
              <span
                key={f.id}
                className="px-2 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] text-slate-800"
              >
                {f.name}: {f.rawFormattedValue || f.value}
              </span>
            ))}
            {acceptedFields.length === 0 && (
              <span className="text-rose-600 italic">No verified fields found</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleCopy}
              className="p-1 text-slate-500 hover:text-slate-800 transition-colors"
              title="Copy memo text"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Editor or Preview Mode */}
        {!isPreview ? (
          <div>
            <textarea
              rows={16}
              disabled={!canEditMemo}
              value={application.memo || ""}
              onChange={(e) => onUpdateMemo(e.target.value)}
              placeholder="# CREDIT MEMORANDUM\nClick 'Draft with Gemini AI' above or type memorandum..."
              className="w-full p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs leading-relaxed border border-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            {!canEditMemo && (
              <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1 font-medium">
                <Lock className="w-3 h-3" />
                Memo editing requires Credit Analyst or Credit Authority role (FR-010).
              </p>
            )}
          </div>
        ) : (
          <div className="p-5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-serif leading-relaxed max-h-[460px] overflow-y-auto space-y-3 whitespace-pre-wrap select-text">
            {application.memo ? (
              application.memo
            ) : (
              <span className="text-slate-400 italic font-sans">
                No memo content generated yet. Click "Draft with Gemini AI" to synthesize.
              </span>
            )}
          </div>
        )}

        {/* Footer & Final Submission */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="text-xs text-slate-500 font-mono">
            Standard: SME-GS-1.0 • Grounded in {acceptedFields.length} verified metrics
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-submit-for-approval"
              onClick={onSubmitForApproval}
              disabled={!application.memo || !canEditMemo}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white rounded-lg shadow-xs transition-all ${
                !application.memo || !canEditMemo
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 active:scale-98"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Submit to Credit Authority for Final Approval
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
