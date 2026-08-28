import React, { useState } from "react";
import { ExtractedField, FieldStatus, Role, hasPermission } from "../types";
import {
  Check,
  Edit3,
  X,
  RotateCcw,
  Sparkles,
  Link,
  ShieldAlert,
  UserCheck,
  Info,
  CheckCheck,
  AlertCircle,
} from "lucide-react";

interface FieldReviewPanelProps {
  fields: ExtractedField[];
  onAcceptField: (fieldId: string) => void;
  onRejectField: (fieldId: string) => void;
  onEditField: (fieldId: string, newValue: number | string, reason: string) => void;
  onResetField: (fieldId: string) => void;
  onAcceptAll: () => void;
  onSelectEvidence: (evidenceId: string) => void;
  currentRole: Role;
  currentActorId: string;
}

export const FieldReviewPanel: React.FC<FieldReviewPanelProps> = ({
  fields,
  onAcceptField,
  onRejectField,
  onEditField,
  onResetField,
  onAcceptAll,
  onSelectEvidence,
  currentRole,
  currentActorId,
}) => {
  const [editingField, setEditingField] = useState<ExtractedField | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editReason, setEditReason] = useState("");
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const canReview = hasPermission(currentRole, "review_field");

  const handleActionClick = (action: () => void) => {
    if (!canReview) {
      setPermissionError(
        `🚫 FORBIDDEN (FR-010): Role '${currentRole}' cannot perform 'review_field'. Only Intake Specialist, Credit Analyst, and Credit Authority have review permissions.`
      );
      setTimeout(() => setPermissionError(null), 5000);
      return;
    }
    action();
  };

  const handleOpenEdit = (field: ExtractedField) => {
    if (!canReview) {
      handleActionClick(() => {});
      return;
    }
    setEditingField(field);
    setEditValue(String(field.value));
    setEditReason(field.editReason || "");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingField || !editReason.trim()) return;

    const parsedNum = parseFloat(editValue.replace(/[^0-9.-]+/g, ""));
    const finalVal = !isNaN(parsedNum) ? parsedNum : editValue;

    onEditField(editingField.id, finalVal, editReason.trim());
    setEditingField(null);
  };

  const getStatusBadge = (status: FieldStatus) => {
    switch (status) {
      case FieldStatus.ACCEPTED:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Check className="w-3 h-3" /> Accepted
          </span>
        );
      case FieldStatus.EDITED:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Edit3 className="w-3 h-3" /> Edited
          </span>
        );
      case FieldStatus.REJECTED:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <X className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Sparkles className="w-3 h-3" /> Proposed
          </span>
        );
    }
  };

  const getConfidenceColor = (conf: number) => {
    if (conf >= 0.9) return "text-emerald-700 bg-emerald-50 border-emerald-200";
    if (conf >= 0.75) return "text-blue-700 bg-blue-50 border-blue-200";
    return "text-amber-700 bg-amber-50 border-amber-200";
  };

  const proposedCount = fields.filter((f) => f.status === FieldStatus.PROPOSED).length;
  const verifiedCount = fields.filter(
    (f) => f.status === FieldStatus.ACCEPTED || f.status === FieldStatus.EDITED
  ).length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">
              Human-in-the-Loop Extraction Verification (HITL)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-800">
              {verifiedCount}/{fields.length} Verified
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Credit Officers must accept or edit AI-proposed metrics before policy evaluation (FR-004).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {proposedCount > 0 && (
            <button
              id="btn-accept-all-fields"
              onClick={() => handleActionClick(onAcceptAll)}
              disabled={!canReview}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-2xs transition-all ${
                canReview
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Accept All ({proposedCount} Proposed)
            </button>
          )}
        </div>
      </div>

      {/* RBAC Violation Alert Banner */}
      {permissionError && (
        <div className="p-3 bg-rose-50 border-b border-rose-200 text-xs text-rose-800 flex items-center gap-2 animate-shake">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-medium">{permissionError}</span>
        </div>
      )}

      {/* Explanation Banner */}
      <div className="px-4 py-2 bg-indigo-50/50 border-b border-indigo-100/70 text-xs text-indigo-900 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span>
            <strong>Policy Rule Gating:</strong> Proposed or Rejected fields are strictly ignored by the Policy Engine. Only <strong>Accepted</strong> and <strong>Edited</strong> fields are evaluated.
          </span>
        </div>
        {!canReview && (
          <span className="font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded text-[11px]">
            ReadOnly: Observer Mode
          </span>
        )}
      </div>

      {/* Fields Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Financial Metric</th>
              <th className="py-3 px-4">Extracted Value</th>
              <th className="py-3 px-4">AI Confidence</th>
              <th className="py-3 px-4">Traceable Source (BR-03)</th>
              <th className="py-3 px-4">Review Status</th>
              <th className="py-3 px-4 text-right">Reviewer Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {fields.map((f) => (
              <tr
                key={f.id}
                id={`field-row-${f.id}`}
                className="hover:bg-slate-50/80 transition-colors"
              >
                {/* Metric Name */}
                <td className="py-3 px-4">
                  <div className="font-bold text-slate-900">{f.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">{f.id}</div>
                </td>

                {/* Value */}
                <td className="py-3 px-4">
                  <div className="font-mono font-bold text-slate-900 text-sm">
                    {f.rawFormattedValue || (typeof f.value === "number" ? `$${f.value.toLocaleString()}` : f.value)}
                  </div>
                  {f.status === FieldStatus.EDITED && f.originalValue !== undefined && (
                    <div className="text-[10px] text-slate-400 font-mono">
                      Original: ${Number(f.originalValue).toLocaleString()}
                    </div>
                  )}
                </td>

                {/* AI Confidence */}
                <td className="py-3 px-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-semibold border ${getConfidenceColor(
                      f.confidence
                    )}`}
                  >
                    {(f.confidence * 100).toFixed(0)}% Match
                  </span>
                </td>

                {/* Source Evidence Link */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1 flex-wrap">
                    {f.source_evidence_ids.map((evId) => (
                      <button
                        key={evId}
                        type="button"
                        id={`link-ev-${evId}`}
                        onClick={() => onSelectEvidence(evId)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer"
                        title="Click to highlight source evidence document"
                      >
                        <Link className="w-3 h-3 text-indigo-500" />
                        {evId}
                      </button>
                    ))}
                  </div>
                </td>

                {/* Status & Reviewer Stamp */}
                <td className="py-3 px-4">
                  <div>{getStatusBadge(f.status)}</div>
                  {f.reviewer && (
                    <div className="text-[10px] text-slate-500 mt-1">
                      By <span className="font-semibold text-slate-700">{f.reviewer}</span>
                    </div>
                  )}
                  {f.editReason && (
                    <div className="text-[10px] text-blue-600 mt-0.5 italic truncate max-w-[180px]" title={f.editReason}>
                      Reason: "{f.editReason}"
                    </div>
                  )}
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {f.status !== FieldStatus.ACCEPTED && (
                      <button
                        id={`btn-accept-${f.id}`}
                        onClick={() => handleActionClick(() => onAcceptField(f.id))}
                        title={canReview ? "Accept and verify metric" : "Forbidden for Observer role"}
                        className={`p-1.5 rounded-md transition-colors ${
                          canReview
                            ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      id={`btn-edit-${f.id}`}
                      onClick={() => handleOpenEdit(f)}
                      title={canReview ? "Edit value and log rationale" : "Forbidden for Observer role"}
                      className={`p-1.5 rounded-md transition-colors ${
                        canReview
                          ? "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {f.status !== FieldStatus.REJECTED && (
                      <button
                        id={`btn-reject-${f.id}`}
                        onClick={() => handleActionClick(() => onRejectField(f.id))}
                        title={canReview ? "Reject metric" : "Forbidden for Observer role"}
                        className={`p-1.5 rounded-md transition-colors ${
                          canReview
                            ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {f.status !== FieldStatus.PROPOSED && (
                      <button
                        id={`btn-reset-${f.id}`}
                        onClick={() => handleActionClick(() => onResetField(f.id))}
                        title="Reset to proposed state"
                        className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Field Modal */}
      {editingField && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-5">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Edit Metric: {editingField.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Human edits require a documented rationale for immutable audit logging (FR-009).
            </p>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Corrected Numeric Value
                </label>
                <input
                  type="text"
                  required
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. 450000"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Audit Rationale / Reason for Edit <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="Explain why this figure was adjusted (e.g. 'Adjusted to reflect additional debt obligation disclosed on schedule B line 4')..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingField(null)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
                >
                  Save & Log to Audit Trail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
