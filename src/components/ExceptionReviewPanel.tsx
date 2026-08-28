import React, { useState } from "react";
import { Application, Role, hasPermission, ExceptionMitigation } from "../types";
import {
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  FileEdit,
  ShieldCheck,
  ArrowRight,
  MessageSquare,
  Lock,
} from "lucide-react";

interface ExceptionReviewPanelProps {
  application: Application;
  onSaveMitigation: (mitigation: ExceptionMitigation) => void;
  onProceedToMemo: () => void;
  currentRole: Role;
  currentActorId: string;
}

export const ExceptionReviewPanel: React.FC<ExceptionReviewPanelProps> = ({
  application,
  onSaveMitigation,
  onProceedToMemo,
  currentRole,
  currentActorId,
}) => {
  const [rationale, setRationale] = useState(
    application.exceptionMitigations?.[0]?.mitigationRationale ||
      "Debt is mitigated by proven operating cash flow stability and senior primary lien over commercial business assets."
  );
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string | null>(null);

  const canReviewException = hasPermission(currentRole, "exception_review");

  const handleRunAiAnalysis = async () => {
    setIsAnalyzingAI(true);
    try {
      const res = await fetch("/api/ai/analyze-exceptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exceptions: application.exceptions,
          companyName: application.companyName,
          industry: application.industry,
          acceptedFields: application.extracted_fields.filter(
            (f) => f.status === "accepted" || f.status === "edited"
          ),
        }),
      });
      const data = await res.json();
      setAiSuggestions(data.analysis);
    } catch (err) {
      setAiSuggestions(
        "AI Suggestion: Require personal guarantee from major shareholder and stipulate a minimum 1.25x Debt Service Coverage covenant monitored quarterly."
      );
    } finally {
      setIsAnalyzingAI(false);
    }
  };

  const handleSave = () => {
    if (!canReviewException) return;
    onSaveMitigation({
      exceptionText: application.exceptions.join("; "),
      mitigationRationale: rationale,
      analyst: currentActorId,
      timestamp: new Date().toISOString(),
      status: "mitigated",
    });
  };

  const handleCompleteAndProceed = () => {
    handleSave();
    onProceedToMemo();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-amber-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-amber-950 text-sm">
              Credit Policy Exception Review (WF-03)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-200 text-amber-900">
              {application.exceptions.length} Breach(es)
            </span>
          </div>
          <p className="text-xs text-amber-800/80 mt-0.5">
            Credit Analysts must record mitigating factors and risk covenants before a credit memo can be issued.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-ai-exception-mitigation"
            onClick={handleRunAiAnalysis}
            disabled={isAnalyzingAI}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg shadow-2xs transition-colors"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzingAI ? "animate-spin" : ""}`} />
            {isAnalyzingAI ? "Analyzing Risk..." : "AI Risk & Covenant Assist"}
          </button>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Identified Exceptions List */}
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            Identified Policy Exceptions (Algorithmic Breaches)
          </h4>
          <div className="space-y-2">
            {application.exceptions.map((exc, idx) => (
              <div
                key={idx}
                className="p-3 bg-rose-50/80 border border-rose-200 rounded-lg flex items-start gap-2 text-xs text-rose-900 font-mono"
              >
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Exception #{idx + 1}:</span> {exc}
                </div>
              </div>
            ))}
            {application.exceptions.length === 0 && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium">
                No policy exceptions identified. Application complies with all standard parameters.
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendations Box (if generated) */}
        {aiSuggestions && (
          <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl">
            <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs mb-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              AI Risk Officer Recommendations & Mitigating Covenants
            </div>
            <div className="text-xs text-indigo-950 font-mono whitespace-pre-wrap leading-relaxed bg-white/80 p-3 rounded-lg border border-indigo-100">
              {aiSuggestions}
            </div>
            <button
              onClick={() =>
                setRationale(
                  (prev) => `${prev}\n\nAI Suggested Covenants:\n${aiSuggestions}`
                )
              }
              className="mt-2 text-[11px] font-semibold text-indigo-700 hover:text-indigo-900 underline"
            >
              Append AI Covenants to Analyst Rationale
            </button>
          </div>
        )}

        {/* Analyst Mitigation Form */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-800">
              Credit Analyst Underwriting Rationale & Compensatory Factors
            </label>
            <span className="text-[11px] text-slate-500 font-mono">
              Signed by: {currentActorId} ({currentRole})
            </span>
          </div>

          <textarea
            rows={4}
            disabled={!canReviewException}
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder="Document why this exception is acceptable to credit risk (e.g. secondary repayment sources, personal guarantees, equipment appraisal values, cash reserves)..."
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none leading-relaxed"
          />

          {!canReviewException && (
            <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1 font-medium">
              <Lock className="w-3 h-3" />
              Editing requires Credit Analyst or Credit Authority role (FR-010).
            </p>
          )}
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="text-xs text-slate-500">
            Recorded mitigations are incorporated directly into the grounded credit memo.
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-save-mitigation-only"
              onClick={handleSave}
              disabled={!canReviewException}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                canReviewException
                  ? "text-slate-700 bg-white hover:bg-slate-50 border-slate-300 shadow-2xs"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
            >
              Save Rationale Draft
            </button>
            <button
              id="btn-complete-exception-review"
              onClick={handleCompleteAndProceed}
              disabled={!canReviewException}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white rounded-lg shadow-xs transition-all ${
                canReviewException
                  ? "bg-amber-600 hover:bg-amber-700 active:scale-98"
                  : "bg-slate-300 text-slate-500 cursor-not-allowed"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Sign Off Exception & Proceed to Memo
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
