import React, { useState } from "react";
import {
  PolicyRule,
  PolicyEvaluationResult,
  ExtractedField,
  FieldStatus,
  Role,
  hasPermission,
} from "../types";
import {
  Scale,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  Plus,
  ShieldCheck,
  Info,
  ShieldAlert,
  Sliders,
} from "lucide-react";

interface PolicyEnginePanelProps {
  rules: PolicyRule[];
  evaluation: PolicyEvaluationResult;
  extractedFields: ExtractedField[];
  onRunAssessment: () => void;
  onAddRule: (rule: PolicyRule) => void;
  currentRole: Role;
}

export const PolicyEnginePanel: React.FC<PolicyEnginePanelProps> = ({
  rules,
  evaluation,
  extractedFields,
  onRunAssessment,
  onAddRule,
  currentRole,
}) => {
  const [showAddRuleModal, setShowAddRuleModal] = useState(false);
  const [newRuleName, setNewRuleName] = useState("");
  const [newMetric, setNewMetric] = useState("Annual Revenue");
  const [newOperator, setNewOperator] = useState<">=" | "<=" | "==" | ">" | "<">(">=");
  const [newThreshold, setNewThreshold] = useState("1000000");
  const [newUnit, setNewUnit] = useState("$");
  const [newDesc, setNewDesc] = useState("");

  const canAssess =
    hasPermission(currentRole, "exception_review") ||
    hasPermission(currentRole, "review_field");

  const acceptedFields = extractedFields.filter(
    (f) => f.status === FieldStatus.ACCEPTED || f.status === FieldStatus.EDITED
  );

  const proposedFields = extractedFields.filter(
    (f) => f.status === FieldStatus.PROPOSED
  );

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    onAddRule({
      id: `POL-${Date.now().toString().slice(-4)}`,
      name: newRuleName.trim(),
      metric: newMetric.trim(),
      operator: newOperator,
      threshold: parseFloat(newThreshold) || 0,
      unit: newUnit,
      description: newDesc.trim() || `Enforce ${newMetric} ${newOperator} ${newThreshold}`,
    });

    setShowAddRuleModal(false);
    setNewRuleName("");
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">
              Deterministic Credit Policy Engine (FR-004)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-purple-100 text-purple-900 border border-purple-200">
              POL-CREDIT-2026-A
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Strict algorithmic rule evaluator. Operates exclusively over human-verified evidence. AI cannot override policy.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-add-policy-rule"
            onClick={() => setShowAddRuleModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Policy Rule
          </button>
          <button
            id="btn-execute-policy-engine"
            onClick={onRunAssessment}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-lg shadow-xs transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Evaluate Rules & Advance Workflow
          </button>
        </div>
      </div>

      {/* Primary Result Status Card */}
      <div className="p-4 bg-slate-50/50 border-b border-slate-200">
        <div
          className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            evaluation.status === "PASS"
              ? "bg-emerald-50/90 border-emerald-300 text-emerald-950"
              : "bg-rose-50/90 border-rose-300 text-rose-950"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl ${
                evaluation.status === "PASS"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-rose-600 text-white shadow-xs"
              }`}
            >
              {evaluation.status === "PASS" ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold uppercase tracking-tight">
                  Policy Status: {evaluation.status}
                </span>
                <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-white/80 border border-current">
                  {evaluation.status === "PASS" ? "ALL CRITERIA SATISFIED" : `${evaluation.exceptions.length} EXCEPTION(S) DETECTED`}
                </span>
              </div>
              <p className="text-xs opacity-90 mt-0.5">
                {evaluation.status === "PASS"
                  ? "All mandatory financial metrics satisfy standard credit authority thresholds."
                  : "Application has exceptions that must undergo formal Credit Analyst exception review before memo drafting."}
              </p>
            </div>
          </div>

          <div className="text-right text-xs bg-white/70 backdrop-blur-xs px-3 py-2 rounded-lg border border-current/20">
            <div className="font-semibold">Evaluated Verified Facts</div>
            <div className="font-mono text-slate-700">
              {evaluation.evaluated_fields.length > 0
                ? evaluation.evaluated_fields.join(", ")
                : "None (Awaiting Verification)"}
            </div>
          </div>
        </div>

        {/* Warning if proposed fields exist */}
        {proposedFields.length > 0 && (
          <div className="mt-3 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Note:</strong> {proposedFields.length} metric(s) are still in <strong>Proposed</strong> status. Per FR-004, unverified proposed metrics are excluded from evaluation until accepted by a Credit Officer.
            </span>
          </div>
        )}
      </div>

      {/* Rules Breakdown Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Rule Code & Name</th>
              <th className="py-3 px-4">Required Metric</th>
              <th className="py-3 px-4">Policy Operator & Threshold</th>
              <th className="py-3 px-4">Verified Actual Value</th>
              <th className="py-3 px-4">Compliance Status</th>
              <th className="py-3 px-4">Audit Evaluation Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {evaluation.ruleResults.map((res) => {
              return (
                <tr
                  key={res.ruleId}
                  id={`rule-row-${res.ruleId}`}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    !res.passed ? "bg-rose-50/30" : ""
                  }`}
                >
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                      {res.ruleId}
                    </span>
                    <span className="ml-2 font-bold text-slate-900">{res.ruleName}</span>
                  </td>

                  <td className="py-3 px-4 font-medium text-slate-800">{res.metric}</td>

                  <td className="py-3 px-4 font-mono font-bold text-slate-700">
                    {res.operator} {res.threshold >= 1000 ? `$${res.threshold.toLocaleString()}` : res.threshold}
                  </td>

                  <td className="py-3 px-4">
                    {res.actualValue !== undefined ? (
                      <span className="font-mono font-bold text-slate-900">
                        {res.actualValue >= 1000 ? `$${res.actualValue.toLocaleString()}` : res.actualValue}
                      </span>
                    ) : (
                      <span className="text-rose-600 font-semibold italic">Missing / Not Accepted</span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    {res.passed ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                        <XCircle className="w-3 h-3" /> FAIL
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {res.reason}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Policy Rule Modal */}
      {showAddRuleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-5">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Add Deterministic Policy Rule
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Configure a strict mathematical rule for credit policy POL-CREDIT-2026-A.
            </p>

            <form onSubmit={handleCreateRule} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rule Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Min Working Capital, Max Leverage"
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Target Metric
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Annual Revenue, EBITDA"
                    value={newMetric}
                    onChange={(e) => setNewMetric(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Operator
                  </label>
                  <select
                    value={newOperator}
                    onChange={(e: any) => setNewOperator(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-bold"
                  >
                    <option value=">=">&gt;= (Greater or Equal)</option>
                    <option value="<=">&lt;= (Less or Equal)</option>
                    <option value=">">&gt; (Strictly Greater)</option>
                    <option value="<">&lt; (Strictly Less)</option>
                    <option value="==">== (Exact Match)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Threshold Value
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newThreshold}
                    onChange={(e) => setNewThreshold(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Display Unit
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $, %, yrs"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Policy Description
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Underwriting mandate description..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddRuleModal(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
                >
                  Deploy Rule to Policy Engine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
