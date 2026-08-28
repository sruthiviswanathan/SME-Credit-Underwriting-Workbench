import React from "react";
import { AppStatus, Application } from "../types";
import {
  FileSearch,
  CheckCircle2,
  Scale,
  AlertTriangle,
  FileEdit,
  Award,
  XCircle,
} from "lucide-react";

interface WorkflowStepperProps {
  application: Application;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const WorkflowStepper: React.FC<WorkflowStepperProps> = ({
  application,
  activeTab,
  onTabChange,
}) => {
  const steps = [
    {
      id: "intake",
      label: "1. Intake & Evidence",
      desc: "Document Ingestion",
      icon: FileSearch,
      highlight: application.status === AppStatus.INTAKE,
    },
    {
      id: "review",
      label: "2. Human Verification",
      desc: "HITL Field Review",
      icon: CheckCircle2,
      highlight: application.extracted_fields.some((f) => f.status === "proposed"),
    },
    {
      id: "policy",
      label: "3. Policy Engine",
      desc: "Deterministic Rules",
      icon: Scale,
      highlight: application.status === AppStatus.POLICY_ASSESSMENT,
    },
    {
      id: "exception",
      label: "4. Exception Review",
      desc: "Risk Mitigation",
      icon: AlertTriangle,
      highlight: application.status === AppStatus.EXCEPTION_REVIEW,
      hasExceptions: application.exceptions.length > 0,
    },
    {
      id: "memo",
      label: "5. Grounded Memo",
      desc: "FR-007 Draft",
      icon: FileEdit,
      highlight: application.status === AppStatus.MEMO_DRAFTING,
    },
    {
      id: "approval",
      label: "6. Authority Decision",
      desc: "Final Sign-off",
      icon: application.status === AppStatus.REJECTED ? XCircle : Award,
      highlight:
        application.status === AppStatus.APPROVED ||
        application.status === AppStatus.REJECTED,
      isFinal: true,
    },
  ];

  const getStatusBadge = (status: AppStatus) => {
    switch (status) {
      case AppStatus.APPROVED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case AppStatus.REJECTED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case AppStatus.EXCEPTION_REVIEW:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-3.5 h-3.5" /> Exception Review
          </span>
        );
      case AppStatus.MEMO_DRAFTING:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <FileEdit className="w-3.5 h-3.5" /> Memo Drafting
          </span>
        );
      case AppStatus.POLICY_ASSESSMENT:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
            <Scale className="w-3.5 h-3.5" /> Policy Assessment
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300">
            <FileSearch className="w-3.5 h-3.5" /> Intake Phase
          </span>
        );
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        {/* Active Application Summary Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {application.id}
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {application.companyName}
              </h2>
              {getStatusBadge(application.status)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              <span className="font-semibold text-slate-700">Industry:</span> {application.industry} •{" "}
              <span className="font-semibold text-slate-700">Type:</span> {application.applicant_type} •{" "}
              <span className="font-semibold text-slate-700">Facility Requested:</span> $
              {application.loanAmountRequested.toLocaleString()} ({application.loanPurpose})
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Evidence Items</span>
              <span className="font-bold text-slate-800">{application.evidence.length} docs</span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Verified Fields</span>
              <span className="font-bold text-emerald-700">
                {
                  application.extracted_fields.filter(
                    (f) => f.status === "accepted" || f.status === "edited"
                  ).length
                }
                /{application.extracted_fields.length}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Exceptions</span>
              <span
                className={`font-bold ${
                  application.exceptions.length > 0 ? "text-amber-600" : "text-slate-700"
                }`}
              >
                {application.exceptions.length}
              </span>
            </div>
          </div>
        </div>

        {/* Step Navigation Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCurrent = activeTab === step.id;

            return (
              <button
                key={step.id}
                id={`tab-nav-${step.id}`}
                onClick={() => onTabChange(step.id)}
                className={`flex items-center gap-2 p-2.5 rounded-lg text-left transition-all border ${
                  isCurrent
                    ? "bg-indigo-50/90 border-indigo-300 text-indigo-950 shadow-2xs ring-1 ring-indigo-400/30"
                    : "bg-slate-50/70 hover:bg-slate-100/90 border-slate-200 text-slate-700"
                }`}
              >
                <div
                  className={`p-1.5 rounded-md ${
                    isCurrent
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold truncate leading-tight flex items-center gap-1">
                    {step.label}
                    {step.hasExceptions && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate leading-tight">
                    {step.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
