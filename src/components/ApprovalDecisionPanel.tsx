import React, { useState } from "react";
import { Application, AppStatus, Role, hasPermission } from "../types";
import {
  Award,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Lock,
  FileCheck,
  Calendar,
  UserCheck,
  AlertTriangle,
} from "lucide-react";
import confetti from "canvas-confetti";

interface ApprovalDecisionPanelProps {
  application: Application;
  onApprove: (data: {
    approvedBy: string;
    conditions: string[];
    comments: string;
  }) => void;
  onReject: (data: {
    rejectedBy: string;
    reason: string;
  }) => void;
  currentRole: Role;
  currentActorId: string;
  onSwitchRole: (role: Role) => void;
}

export const ApprovalDecisionPanel: React.FC<ApprovalDecisionPanelProps> = ({
  application,
  onApprove,
  onReject,
  currentRole,
  currentActorId,
  onSwitchRole,
}) => {
  const [authorityName, setAuthorityName] = useState(currentActorId);
  const [comments, setComments] = useState(
    "Credit facility approved under standard SME commercial underwriting guidelines. All material policies satisfied or mitigated."
  );
  const [conditionsText, setConditionsText] = useState(
    "- Senior primary lien on business equipment\n- Unlimited personal guarantee of principal shareholders\n- Annual delivery of audited financial statements within 90 days of fiscal year end"
  );
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const canApprove = hasPermission(currentRole, "approve_decision");
  const isApproved = application.status === AppStatus.APPROVED;
  const isRejected = application.status === AppStatus.REJECTED;

  const handleExecuteApproval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canApprove) return;

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    const conditions = conditionsText
      .split("\n")
      .map((c) => c.replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean);

    onApprove({
      approvedBy: authorityName || "Credit Authority Officer",
      conditions,
      comments,
    });
  };

  const handleExecuteReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canApprove || !rejectReason.trim()) return;

    onReject({
      rejectedBy: authorityName || "Credit Authority Officer",
      reason: rejectReason.trim(),
    });
    setShowRejectModal(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">
              Credit Authority Final Decision (WF-05 / FR-010)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
              Authority Sign-Off Gated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Final credit authorization requires Credit Authority delegation privileges.
          </p>
        </div>

        <div>
          {!canApprove && (
            <button
              onClick={() => onSwitchRole(Role.AUTHORITY)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg shadow-2xs transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Switch Role to Credit Authority
            </button>
          )}
        </div>
      </div>

      {/* RBAC Barrier Banner if not authority */}
      {!canApprove && !isApproved && !isRejected && (
        <div className="p-4 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">
              🚫 FORBIDDEN (FR-010 & RC-3): Current Role '{currentRole}' Cannot Execute Final Approvals
            </div>
            <p className="mt-0.5 text-amber-800">
              Under enterprise credit governance, only a designated <strong>Credit Authority</strong> can sign off on commercial loan approvals or rejections. Please switch your simulated role using the header controls above.
            </p>
          </div>
        </div>
      )}

      {/* Approved Certificate View */}
      {isApproved && application.memoSignoff && (
        <div className="p-6 bg-emerald-50/40 border-b border-emerald-100">
          <div className="max-w-2xl mx-auto bg-white rounded-xl border-2 border-emerald-400 p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-28 h-28 bg-emerald-500/10 rounded-full pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-xs">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    CREDIT FACILITY APPROVED
                  </h4>
                  <span className="text-xs text-slate-500 font-mono">
                    Case Ref: {application.id} • POL-CREDIT-2026-A Certified
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                OFFICIALLY SIGNED
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs mb-4">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Approved Facility</span>
                <span className="font-bold text-slate-900 text-sm">
                  ${application.loanAmountRequested.toLocaleString()} USD
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Borrower Enterprise</span>
                <span className="font-bold text-slate-900">{application.companyName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Credit Authority Officer</span>
                <span className="font-bold text-slate-900">{application.memoSignoff.approvedBy}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Decision Timestamp</span>
                <span className="font-mono text-slate-700">
                  {new Date(application.memoSignoff.timestamp).toLocaleString()}
                </span>
              </div>
            </div>

            {application.memoSignoff.conditions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 text-xs">
                <span className="text-slate-600 font-bold block mb-1">Approved Covenants & Conditions:</span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 font-mono text-[11px]">
                  {application.memoSignoff.conditions.map((cond, i) => (
                    <li key={i}>{cond}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 font-mono border border-slate-200">
              <strong>Signoff Rationale:</strong> "{application.memoSignoff.comments}"
            </div>
          </div>
        </div>
      )}

      {/* Rejected Status Card */}
      {isRejected && (
        <div className="p-6 bg-rose-50/40 border-b border-rose-100">
          <div className="max-w-xl mx-auto bg-white rounded-xl border-2 border-rose-400 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-rose-600 text-white rounded-xl shadow-xs">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  APPLICATION DECLINED
                </h4>
                <span className="text-xs text-slate-500 font-mono">Case Ref: {application.id}</span>
              </div>
            </div>
            <p className="text-xs text-slate-700 mt-2">
              This application was formally declined by the Credit Authority. Decision logged to immutable audit trail.
            </p>
          </div>
        </div>
      )}

      {/* Authority Execution Form (if not already finalized) */}
      {!isApproved && !isRejected && (
        <div className="p-5 space-y-5">
          <form onSubmit={handleExecuteApproval} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Credit Authority Signer Name
                </label>
                <input
                  type="text"
                  required
                  disabled={!canApprove}
                  value={authorityName}
                  onChange={(e) => setAuthorityName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  placeholder="e.g. user_auth_01"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Facility Amount Under Authorization
                </label>
                <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-800">
                  ${application.loanAmountRequested.toLocaleString()} USD ({application.loanPurpose})
                </div>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Loan Covenants & Stated Conditions (One per line)
              </label>
              <textarea
                rows={3}
                disabled={!canApprove}
                value={conditionsText}
                onChange={(e) => setConditionsText(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Final Underwriting Authority Signoff Comments
              </label>
              <textarea
                rows={2}
                disabled={!canApprove}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            {/* Decision Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                id="btn-open-decline-modal"
                disabled={!canApprove}
                onClick={() => setShowRejectModal(true)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  canApprove
                    ? "text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                Decline Application
              </button>

              <button
                type="submit"
                id="btn-sign-and-approve"
                disabled={!canApprove}
                className={`inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white rounded-lg shadow-sm transition-all ${
                  canApprove
                    ? "bg-purple-600 hover:bg-purple-700 active:scale-98 shadow-purple-600/20"
                    : "bg-slate-300 text-slate-500 cursor-not-allowed"
                }`}
              >
                <Award className="w-4 h-4" />
                Sign & Authorize Credit Approval
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Decline Reason Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-5">
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600" />
              Decline Credit Facility
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter formal rejection rationale for regulatory record keeping.
            </p>

            <form onSubmit={handleExecuteReject} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rejection Rationale <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Unmitigated debt capacity risk; insufficient cash flow to support proposed debt service..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs transition-colors"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
