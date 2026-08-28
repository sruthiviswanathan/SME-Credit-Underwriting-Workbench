import React, { useState } from "react";
import { Application, AppStatus, FieldStatus } from "../types";
import { DEFAULT_RISK_CONTROLS } from "../data/initialData";
import { Building2, Plus, FileText, DollarSign, Briefcase } from "lucide-react";

interface NewApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateApp: (app: Application) => void;
}

export const NewApplicationModal: React.FC<NewApplicationModalProps> = ({
  isOpen,
  onClose,
  onCreateApp,
}) => {
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("Commercial & Industrial");
  const [loanAmount, setLoanAmount] = useState("500000");
  const [purpose, setPurpose] = useState("Working Capital & Inventory Purchase");
  const [applicantType, setApplicantType] = useState("SME-Commercial");
  const [incorporationYear, setIncorporationYear] = useState("2021");

  // Initial Evidence snippet
  const [docSource, setDocSource] = useState("Audited P&L Statement (2025)");
  const [docText, setDocText] = useState(
    "Total Gross Revenue: $1,850,000.00. Total Debt Obligations: $320,000.00. Operating EBITDA: $290,000.00. 5 Years in active operations."
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    const newId = `FIN-APP-${Math.floor(100 + Math.random() * 900)}`;
    const evId = `EVID-${Date.now().toString().slice(-4)}`;

    const newApp: Application = {
      id: newId,
      companyName: companyName.trim(),
      applicant_type: applicantType,
      loanAmountRequested: parseFloat(loanAmount) || 500000,
      loanPurpose: purpose.trim(),
      industry: industry.trim(),
      incorporationYear: parseInt(incorporationYear) || 2021,
      status: AppStatus.INTAKE,
      evidence: [
        {
          id: evId,
          source: docSource.trim() || "Financial Statements (2025)",
          locator: "Page 1, Financial Summary",
          text: docText.trim(),
          received_time: new Date().toISOString(),
          docCategory: "financials",
        },
      ],
      extracted_fields: [
        {
          id: `FIN-F-${newId}-1`,
          name: "Annual Revenue",
          value: 1850000.0,
          rawFormattedValue: "$1,850,000",
          confidence: 0.94,
          source_evidence_ids: [evId],
          status: FieldStatus.PROPOSED,
        },
        {
          id: `FIN-F-${newId}-2`,
          name: "Total Debt",
          value: 320000.0,
          rawFormattedValue: "$320,000",
          confidence: 0.91,
          source_evidence_ids: [evId],
          status: FieldStatus.PROPOSED,
        },
      ],
      exceptions: [],
      riskControls: DEFAULT_RISK_CONTROLS,
    };

    onCreateApp(newApp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                New SME Credit Loan Intake
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Initiate underwriting workflow under SME-GS-1.0 standard
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xs font-semibold"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Company / Borrower Legal Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cascade Artisan Roasters LLC"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Industry Sector
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Applicant Type
              </label>
              <select
                value={applicantType}
                onChange={(e) => setApplicantType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="SME-Commercial">SME-Commercial</option>
                <option value="SME-Manufacturing">SME-Manufacturing</option>
                <option value="SME-Transportation">SME-Transportation</option>
                <option value="SME-Healthcare">SME-Healthcare</option>
                <option value="SME-Retail">SME-Retail</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Loan Amount Requested ($)
              </label>
              <input
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Incorporation Year
              </label>
              <input
                type="number"
                value={incorporationYear}
                onChange={(e) => setIncorporationYear(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Loan Facility Purpose
            </label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 mb-2">Initial Document Evidence</h4>
            <div className="space-y-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Source Document Title
                </label>
                <input
                  type="text"
                  value={docSource}
                  onChange={(e) => setDocSource(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Document Excerpt / Financial Data
                </label>
                <textarea
                  rows={3}
                  value={docText}
                  onChange={(e) => setDocText(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
            >
              Create Application & Start Intake
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
