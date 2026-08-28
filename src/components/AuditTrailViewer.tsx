import React, { useState } from "react";
import { AuditEvent, Application } from "../types";
import {
  History,
  Download,
  Search,
  Filter,
  Code,
  ShieldCheck,
  ArrowRight,
  Clock,
  Layers,
  FileSpreadsheet,
} from "lucide-react";
import { downloadJsonFile, generateAuditPackage } from "../utils/auditExporter";

interface AuditTrailViewerProps {
  auditLogs: AuditEvent[];
  activeApplication: Application;
}

export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({
  auditLogs,
  activeApplication,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedActionFilter, setSelectedActionFilter] = useState("all");
  const [inspectedEvent, setInspectedEvent] = useState<AuditEvent | null>(null);

  const filteredLogs = auditLogs.filter((event) => {
    const matchesSearch =
      event.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.actor_role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.actor_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.reason.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction =
      selectedActionFilter === "all" || event.action === selectedActionFilter;

    return matchesSearch && matchesAction;
  });

  const handleExport = () => {
    const pkg = generateAuditPackage(activeApplication, auditLogs);
    downloadJsonFile(`audit-trail-${activeApplication.id}-${Date.now()}.json`, pkg);
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case "intake_extract":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "review_field":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "policy_assess":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "draft_memo":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "approve_decision":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-sm">
              Immutable Governance Audit Trail (FR-009, NFR-002)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-200 text-slate-800">
              {auditLogs.length} Events Recorded
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically timestamped record of every human and AI decision with before/after state diffs.
          </p>
        </div>

        <button
          id="btn-export-audit-json"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-lg shadow-xs transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          Export JSON Audit Package (NFR-008)
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-4 py-3 border-b border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by actor, reason, target..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedActionFilter}
            onChange={(e) => setSelectedActionFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">All Action Types</option>
            <option value="intake_extract">intake_extract</option>
            <option value="review_field">review_field</option>
            <option value="policy_assess">policy_assess</option>
            <option value="draft_memo">draft_memo</option>
            <option value="approve_decision">approve_decision</option>
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider sticky top-0 z-10">
            <tr>
              <th className="py-2.5 px-4">Timestamp & ID</th>
              <th className="py-2.5 px-4">Actor Role & ID</th>
              <th className="py-2.5 px-4">Action</th>
              <th className="py-2.5 px-4">Target Entity</th>
              <th className="py-2.5 px-4">State Transition (Diff)</th>
              <th className="py-2.5 px-4">Documented Reason</th>
              <th className="py-2.5 px-4">Material Versions</th>
              <th className="py-2.5 px-4 text-right">Raw</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredLogs.map((log) => (
              <tr
                key={log.id}
                id={`audit-row-${log.id}`}
                className="hover:bg-slate-50/80 transition-colors font-mono text-[11px]"
              >
                <td className="py-3 px-4">
                  <div className="text-slate-900 font-bold">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">{log.id}</div>
                </td>

                <td className="py-3 px-4">
                  <div className="font-bold text-slate-800">{log.actor_role}</div>
                  <div className="text-[10px] text-indigo-600 font-mono">{log.actor_id}</div>
                </td>

                <td className="py-3 px-4">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getActionBadgeColor(
                      log.action
                    )}`}
                  >
                    {log.action}
                  </span>
                </td>

                <td className="py-3 px-4 text-slate-900 font-bold">{log.target}</td>

                <td className="py-3 px-4 max-w-[200px]">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-slate-500 truncate" title={String(log.before_state)}>
                      {typeof log.before_state === "object"
                        ? JSON.stringify(log.before_state)
                        : String(log.before_state || "null")}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="text-slate-900 font-bold truncate" title={String(log.after_state)}>
                      {typeof log.after_state === "object"
                        ? JSON.stringify(log.after_state)
                        : String(log.after_state)}
                    </span>
                  </div>
                </td>

                <td className="py-3 px-4 text-slate-600 max-w-[220px] truncate" title={log.reason}>
                  "{log.reason}"
                </td>

                <td className="py-3 px-4 text-[10px] text-slate-500">
                  <div>App: {log.versions?.app || "SME-GS-1.0"}</div>
                  <div>Policy: {log.versions?.policy || "POL-2026-A"}</div>
                </td>

                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => setInspectedEvent(log)}
                    className="p-1 text-slate-400 hover:text-slate-800 transition-colors"
                    title="View Raw Event JSON"
                  >
                    <Code className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Raw Event Modal */}
      {inspectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Code className="w-4 h-4 text-indigo-600" />
                Raw Audit Event Payload
              </h3>
              <button
                onClick={() => setInspectedEvent(null)}
                className="text-slate-400 hover:text-slate-700 text-xs"
              >
                Close
              </button>
            </div>

            <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg text-[11px] font-mono overflow-x-auto max-h-96">
              {JSON.stringify(inspectedEvent, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
