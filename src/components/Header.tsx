import React from "react";
import { Role, Application, hasPermission } from "../types";
import {
  Shield,
  UserCheck,
  Building2,
  FileCheck2,
  SlidersHorizontal,
  Download,
  AlertCircle,
  PlusCircle,
  FileText,
  Lock,
} from "lucide-react";

interface HeaderProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  applications: Application[];
  activeAppId: string;
  onSelectApp: (id: string) => void;
  onOpenNewAppModal: () => void;
  onOpenTestSuite: () => void;
  onOpenRiskMatrix: () => void;
  onExportAudit: () => void;
  geminiConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  applications,
  activeAppId,
  onSelectApp,
  onOpenNewAppModal,
  onOpenTestSuite,
  onOpenRiskMatrix,
  onExportAudit,
  geminiConnected,
}) => {
  const activeApp = applications.find((a) => a.id === activeAppId);

  const getRoleBadgeColor = (role: Role) => {
    switch (role) {
      case Role.AUTHORITY:
        return "bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800";
      case Role.ANALYST:
        return "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800";
      case Role.INTAKE:
        return "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800";
      case Role.OBSERVER:
        return "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800";
    }
  };

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        {/* Top Tier */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                  SME Credit Underwriting Workbench
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  Option C • SME-GS-1.0
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-2">
                <span>Deterministic Policy Engine (FR-004)</span>
                <span>•</span>
                <span>100% Traceable Evidence (BR-03)</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      geminiConnected ? "bg-emerald-500 animate-pulse" : "bg-blue-500"
                    }`}
                  />
                  {geminiConnected ? "Gemini 3.7 AI Active" : "Synthetic Extractor Active"}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Utility Actions */}
          <div className="flex items-center flex-wrap gap-2">
            <button
              id="btn-open-test-suite"
              onClick={onOpenTestSuite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors shadow-2xs"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              PRD Test Suite (Section 8)
            </button>
            <button
              id="btn-open-risk-matrix"
              onClick={onOpenRiskMatrix}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors shadow-2xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Risk Controls (RC-1..5)
            </button>
            <button
              id="btn-export-audit-pkg"
              onClick={onExportAudit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              Export Audit Package
            </button>
          </div>
        </div>

        {/* Bottom Control Bar: Application Selector & Role Switcher */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm">
          {/* Application Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              Active Case:
            </span>
            <select
              id="app-select-dropdown"
              value={activeAppId}
              onChange={(e) => onSelectApp(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
            >
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.id}: {app.companyName} (${(app.loanAmountRequested / 1000).toFixed(0)}k • {app.status})
                </option>
              ))}
            </select>
            <button
              id="btn-create-new-app"
              onClick={onOpenNewAppModal}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md border border-slate-200 transition-colors"
            >
              <PlusCircle className="w-3 h-3 text-slate-500" />
              New Case
            </button>
          </div>

          {/* Role Switcher (FR-010 RBAC Simulation) */}
          <div className="flex items-center gap-2 flex-wrap bg-slate-50 p-1 rounded-lg border border-slate-200">
            <span className="text-xs font-semibold text-slate-600 pl-1.5 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              Simulated Role (RBAC):
            </span>
            <div className="flex items-center gap-1">
              {Object.values(Role).map((role) => {
                const isActive = currentRole === role;
                return (
                  <button
                    key={role}
                    id={`role-btn-${role.toLowerCase().replace(/\s+/g, "-")}`}
                    onClick={() => onRoleChange(role)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-600 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Role Permissions Indicator Bar */}
        <div className="mt-2 flex items-center justify-between text-xs bg-slate-50/80 px-3 py-1.5 rounded-md border border-slate-200/70 text-slate-600">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-700">Permissions for {currentRole}:</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-mono ${
                hasPermission(currentRole, "review_field")
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800 line-through opacity-70"
              }`}
            >
              review_field
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-mono ${
                hasPermission(currentRole, "exception_review")
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800 line-through opacity-70"
              }`}
            >
              exception_review
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-mono ${
                hasPermission(currentRole, "edit_memo")
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800 line-through opacity-70"
              }`}
            >
              edit_memo
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-mono ${
                hasPermission(currentRole, "approve_decision")
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800 line-through opacity-70"
              }`}
            >
              approve_decision
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
            <Lock className="w-3 h-3 text-slate-400" />
            <span>FR-010 Server Authorization Enforcement</span>
          </div>
        </div>
      </div>
    </header>
  );
};
