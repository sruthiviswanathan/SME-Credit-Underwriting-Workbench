import React, { useState } from "react";
import { EvidenceItem, Role, hasPermission } from "../types";
import {
  FileText,
  Upload,
  Clock,
  Sparkles,
  Link,
  Plus,
  Search,
  CheckCircle2,
  FileSpreadsheet,
  Building,
  Scale,
} from "lucide-react";

interface EvidenceViewerProps {
  evidenceList: EvidenceItem[];
  highlightEvidenceId: string | null;
  onSelectEvidence: (id: string) => void;
  onAddEvidence: (item: Omit<EvidenceItem, "id" | "received_time">) => void;
  onRunAIExtraction: () => void;
  isExtracting: boolean;
  currentRole: Role;
}

export const EvidenceViewer: React.FC<EvidenceViewerProps> = ({
  evidenceList,
  highlightEvidenceId,
  onSelectEvidence,
  onAddEvidence,
  onRunAIExtraction,
  isExtracting,
  currentRole,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSource, setNewSource] = useState("");
  const [newLocator, setNewLocator] = useState("");
  const [newText, setNewText] = useState("");
  const [newCategory, setNewCategory] = useState<"tax" | "bank" | "financials" | "legal">("financials");
  const [searchTerm, setSearchTerm] = useState("");

  const canReview = hasPermission(currentRole, "review_field");

  const filteredEvidence = evidenceList.filter(
    (ev) =>
      ev.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.locator.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDocIcon = (category?: string) => {
    switch (category) {
      case "tax":
        return <FileSpreadsheet className="w-4 h-4 text-emerald-600" />;
      case "bank":
        return <Building className="w-4 h-4 text-blue-600" />;
      case "legal":
        return <Scale className="w-4 h-4 text-purple-600" />;
      default:
        return <FileText className="w-4 h-4 text-indigo-600" />;
    }
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSource.trim() || !newText.trim()) return;
    onAddEvidence({
      source: newSource.trim(),
      locator: newLocator.trim() || "Page 1, Section 1",
      text: newText.trim(),
      docCategory: newCategory,
    });
    setNewSource("");
    setNewLocator("");
    setNewText("");
    setShowAddModal(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">
              Source Evidence Repository (BR-03)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
              100% Traceability
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable document snippets and certified filings grounding all extracted metrics.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-add-evidence-doc"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Document Evidence
          </button>
          <button
            id="btn-run-ai-extraction"
            onClick={onRunAIExtraction}
            disabled={isExtracting}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-lg shadow-xs transition-all ${
              isExtracting
                ? "bg-indigo-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 active:scale-98"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isExtracting ? "animate-spin" : ""}`} />
            {isExtracting ? "Extracting with Gemini..." : "Extract Financial Metrics (AI Assist)"}
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="px-4 py-2.5 border-b border-slate-100 bg-white flex items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search evidence by text, source, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
        <div className="text-slate-500 text-xs">
          Showing <span className="font-bold text-slate-800">{filteredEvidence.length}</span> of{" "}
          {evidenceList.length} evidence items
        </div>
      </div>

      {/* Evidence Cards List */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto">
        {filteredEvidence.map((ev) => {
          const isHighlighted = highlightEvidenceId === ev.id;

          return (
            <div
              key={ev.id}
              id={`evidence-card-${ev.id}`}
              onClick={() => onSelectEvidence(ev.id)}
              className={`p-3.5 rounded-lg border transition-all cursor-pointer relative ${
                isHighlighted
                  ? "bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-400/40 shadow-sm"
                  : "bg-white hover:bg-slate-50 border-slate-200"
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-slate-100 border border-slate-200">
                    {getDocIcon(ev.docCategory)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 leading-tight">
                      {ev.source}
                    </h4>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {ev.locator}
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  {ev.id}
                </span>
              </div>

              {/* Text Snippet / Content */}
              <div className="bg-slate-50/90 rounded p-2.5 text-xs text-slate-800 border border-slate-200/80 font-mono leading-relaxed select-text">
                "{ev.text}"
              </div>

              {/* Footer info */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  Received: {new Date(ev.received_time).toLocaleDateString()}
                </span>

                {isHighlighted && (
                  <span className="text-indigo-600 font-semibold flex items-center gap-1 animate-pulse">
                    <Link className="w-3 h-3" />
                    Target Evidence Linked
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {filteredEvidence.length === 0 && (
          <div className="col-span-2 text-center py-8 text-slate-400 text-xs">
            No matching evidence found.
          </div>
        )}
      </div>

      {/* Ingest Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-5">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Ingest New Evidence Document
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a certified document snippet to the application's audit repository.
            </p>

            <form onSubmit={handleSubmitAdd} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Document Source Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. IRS Form 1120-S (2025), Commercial Bank Statement"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Document Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="financials">Audited Financials</option>
                    <option value="tax">Tax Returns / IRS</option>
                    <option value="bank">Bank Statement</option>
                    <option value="legal">Legal & Corporate Filings</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Locator / Page / Span
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Page 2, Line 14"
                    value={newLocator}
                    onChange={(e) => setNewLocator(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Document Text Excerpt / Financial Content
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Enter the exact text, tables, or numbers found in the document (e.g. 'Operating Revenue for FY2025: $2,400,000.00. Total liabilities: $350,000.00')..."
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
                >
                  Ingest Evidence Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
