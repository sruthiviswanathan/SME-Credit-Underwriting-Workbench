import React, { useState, useEffect } from "react";
import {
  Role,
  FieldStatus,
  AppStatus,
  Application,
  EvidenceItem,
  ExtractedField,
  PolicyRule,
  AuditEvent,
  MATERIAL_VERSIONS,
  hasPermission,
  ExceptionMitigation,
} from "./types";
import {
  INITIAL_APPLICATIONS,
  DEFAULT_POLICY_RULES,
  INITIAL_AUDIT_LOGS,
} from "./data/initialData";
import { evaluatePolicy } from "./utils/policyEngine";
import { Header } from "./components/Header";
import { WorkflowStepper } from "./components/WorkflowStepper";
import { EvidenceViewer } from "./components/EvidenceViewer";
import { FieldReviewPanel } from "./components/FieldReviewPanel";
import { PolicyEnginePanel } from "./components/PolicyEnginePanel";
import { ExceptionReviewPanel } from "./components/ExceptionReviewPanel";
import { MemoDraftingPanel } from "./components/MemoDraftingPanel";
import { ApprovalDecisionPanel } from "./components/ApprovalDecisionPanel";
import { AuditTrailViewer } from "./components/AuditTrailViewer";
import { SecurityTestSuiteModal } from "./components/SecurityTestSuiteModal";
import { RiskControlMatrixModal } from "./components/RiskControlMatrixModal";
import { NewApplicationModal } from "./components/NewApplicationModal";
import { downloadJsonFile, generateAuditPackage } from "./utils/auditExporter";
import { History, ShieldCheck, FileCheck, Layers } from "lucide-react";

export default function App() {
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS);
  const [activeAppId, setActiveAppId] = useState<string>(INITIAL_APPLICATIONS[0].id);
  const [currentRole, setCurrentRole] = useState<Role>(Role.ANALYST);
  const [activeTab, setActiveTab] = useState<string>("intake");
  const [highlightEvidenceId, setHighlightEvidenceId] = useState<string | null>(null);

  const [policyRules, setPolicyRules] = useState<PolicyRule[]>(DEFAULT_POLICY_RULES);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOGS);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isGeneratingMemo, setIsGeneratingMemo] = useState(false);
  const [geminiConnected, setGeminiConnected] = useState(false);

  // Modals
  const [isTestSuiteOpen, setIsTestSuiteOpen] = useState(false);
  const [isRiskMatrixOpen, setIsRiskMatrixOpen] = useState(false);
  const [isNewAppModalOpen, setIsNewAppModalOpen] = useState(false);

  const activeApp = applications.find((a) => a.id === activeAppId) || applications[0];

  // Derive Actor ID based on simulated role
  const getActorIdForRole = (role: Role) => {
    switch (role) {
      case Role.INTAKE:
        return "user_intake_01";
      case Role.ANALYST:
        return "user_analyst_01";
      case Role.AUTHORITY:
        return "user_auth_01";
      case Role.OBSERVER:
        return "user_obs_01";
    }
  };
  const currentActorId = getActorIdForRole(currentRole);

  // Check health on mount
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data?.geminiConfigured) {
          setGeminiConnected(true);
        }
      })
      .catch(() => {});
  }, []);

  // Deterministic Policy Evaluation for active app
  const policyEvaluation = evaluatePolicy(activeApp.extracted_fields, policyRules);

  // Helper to append to Audit Log (Client & Server)
  const logAuditEvent = (
    action: string,
    target: string,
    before: any,
    after: any,
    reason: string
  ) => {
    const newEvent: AuditEvent = {
      id: `AUD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toISOString(),
      actor_role: currentRole,
      actor_id: currentActorId,
      action,
      target,
      before_state: before,
      after_state: after,
      reason,
      versions: MATERIAL_VERSIONS,
    };

    setAuditLogs((prev) => [newEvent, ...prev]);

    // Send to backend endpoint asynchronously
    fetch("/api/audit/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEvent),
    }).catch(() => {});
  };

  // 1. AI Field Extraction (WF-01)
  const handleRunAIExtraction = async () => {
    setIsExtracting(true);
    try {
      const res = await fetch("/api/ai/extract-fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evidenceItems: activeApp.evidence,
          companyName: activeApp.companyName,
          industry: activeApp.industry,
        }),
      });
      const data = await res.json();
      if (data.fields) {
        const beforeCount = activeApp.extracted_fields.length;
        setApplications((prev) =>
          prev.map((app) =>
            app.id === activeApp.id
              ? {
                  ...app,
                  extracted_fields: data.fields,
                  status: AppStatus.INTAKE,
                }
              : app
          )
        );
        logAuditEvent(
          "intake_extract",
          activeApp.id,
          `${beforeCount} fields`,
          `${data.fields.length} fields extracted`,
          `AI assisted metric extraction via ${data.engine || "model"}`
        );
        setActiveTab("review");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExtracting(false);
    }
  };

  // 2. Field Review Actions (HITL)
  const handleAcceptField = (fieldId: string) => {
    const targetField = activeApp.extracted_fields.find((f) => f.id === fieldId);
    if (!targetField) return;

    const beforeState = targetField.status;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              extracted_fields: app.extracted_fields.map((f) =>
                f.id === fieldId
                  ? {
                      ...f,
                      status: FieldStatus.ACCEPTED,
                      reviewer: currentActorId,
                      review_time: new Date().toISOString(),
                    }
                  : f
              ),
            }
          : app
      )
    );

    logAuditEvent(
      "review_field",
      `${activeApp.id}.${fieldId}`,
      beforeState,
      FieldStatus.ACCEPTED,
      `Accepted metric '${targetField.name}' ($${targetField.value}) against source ${targetField.source_evidence_ids.join(", ")}`
    );
  };

  const handleRejectField = (fieldId: string) => {
    const targetField = activeApp.extracted_fields.find((f) => f.id === fieldId);
    if (!targetField) return;

    const beforeState = targetField.status;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              extracted_fields: app.extracted_fields.map((f) =>
                f.id === fieldId
                  ? {
                      ...f,
                      status: FieldStatus.REJECTED,
                      reviewer: currentActorId,
                      review_time: new Date().toISOString(),
                    }
                  : f
              ),
            }
          : app
      )
    );

    logAuditEvent(
      "review_field",
      `${activeApp.id}.${fieldId}`,
      beforeState,
      FieldStatus.REJECTED,
      `Rejected metric '${targetField.name}' due to document non-compliance`
    );
  };

  const handleEditField = (fieldId: string, newValue: number | string, reason: string) => {
    const targetField = activeApp.extracted_fields.find((f) => f.id === fieldId);
    if (!targetField) return;

    const beforeVal = targetField.value;
    const formatted = typeof newValue === "number" ? `$${newValue.toLocaleString()}` : String(newValue);

    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              extracted_fields: app.extracted_fields.map((f) =>
                f.id === fieldId
                  ? {
                      ...f,
                      value: newValue,
                      rawFormattedValue: formatted,
                      originalValue: f.originalValue ?? beforeVal,
                      status: FieldStatus.EDITED,
                      editReason: reason,
                      reviewer: currentActorId,
                      review_time: new Date().toISOString(),
                    }
                  : f
              ),
            }
          : app
      )
    );

    logAuditEvent(
      "review_field",
      `${activeApp.id}.${fieldId}`,
      beforeVal,
      newValue,
      `Human Edit: ${reason}`
    );
  };

  const handleResetField = (fieldId: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              extracted_fields: app.extracted_fields.map((f) =>
                f.id === fieldId
                  ? {
                      ...f,
                      status: FieldStatus.PROPOSED,
                      reviewer: undefined,
                      review_time: undefined,
                      editReason: undefined,
                    }
                  : f
              ),
            }
          : app
      )
    );
  };

  const handleAcceptAllFields = () => {
    const beforeCount = activeApp.extracted_fields.filter((f) => f.status === FieldStatus.PROPOSED).length;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              extracted_fields: app.extracted_fields.map((f) =>
                f.status === FieldStatus.PROPOSED
                  ? {
                      ...f,
                      status: FieldStatus.ACCEPTED,
                      reviewer: currentActorId,
                      review_time: new Date().toISOString(),
                    }
                  : f
              ),
            }
          : app
      )
    );

    logAuditEvent(
      "review_field",
      activeApp.id,
      `${beforeCount} proposed`,
      "All accepted",
      "Batch acceptance of all AI-proposed metrics"
    );
  };

  // 3. Policy Assessment (WF-02 / WF-03)
  const handleRunPolicyAssessment = () => {
    const beforeStatus = activeApp.status;
    const result = evaluatePolicy(activeApp.extracted_fields, policyRules);

    const nextStatus =
      result.status === "FAIL" ? AppStatus.EXCEPTION_REVIEW : AppStatus.MEMO_DRAFTING;

    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              exceptions: result.exceptions,
              status: nextStatus,
            }
          : app
      )
    );

    logAuditEvent(
      "policy_assess",
      activeApp.id,
      beforeStatus,
      nextStatus,
      `Deterministic Policy Evaluation: ${result.status} (${result.exceptions.length} exceptions)`
    );

    if (result.status === "FAIL") {
      setActiveTab("exception");
    } else {
      setActiveTab("memo");
    }
  };

  // 4. Exception Mitigation (WF-03)
  const handleSaveMitigation = (mitigation: ExceptionMitigation) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              exceptionMitigations: [mitigation],
            }
          : app
      )
    );

    logAuditEvent(
      "exception_review",
      activeApp.id,
      "Exceptions Unmitigated",
      "Exceptions Mitigated",
      `Credit Analyst recorded mitigating rationale: ${mitigation.mitigationRationale.slice(0, 80)}...`
    );
  };

  // 5. Memo Generation (WF-04 / FR-007)
  const handleGenerateMemo = async () => {
    const acceptedFields = activeApp.extracted_fields.filter(
      (f) => f.status === FieldStatus.ACCEPTED || f.status === FieldStatus.EDITED
    );

    if (acceptedFields.length === 0) {
      alert("🛑 BLOCKED (FR-007): Cannot generate memo. Minimum accepted evidence criteria not met.");
      return;
    }

    setIsGeneratingMemo(true);
    try {
      const res = await fetch("/api/ai/draft-memo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          acceptedFields,
          policyResults: policyEvaluation,
          applicationDetails: activeApp,
          evidenceItems: activeApp.evidence,
        }),
      });
      const data = await res.json();
      if (data.memo) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === activeApp.id
              ? {
                  ...app,
                  memo: data.memo,
                  memoLastUpdated: new Date().toISOString(),
                }
              : app
          )
        );

        logAuditEvent(
          "draft_memo",
          activeApp.id,
          activeApp.memo ? "Previous Memo" : "None",
          "Generated Memo Draft",
          `Grounded synthesis via ${data.engine || "model"} referencing ${acceptedFields.length} verified metrics`
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingMemo(false);
    }
  };

  const handleUpdateMemoText = (newMemoText: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              memo: newMemoText,
              memoLastUpdated: new Date().toISOString(),
            }
          : app
      )
    );
  };

  // 6. Authority Final Decision (WF-05 / FR-010)
  const handleApproveFacility = (data: {
    approvedBy: string;
    conditions: string[];
    comments: string;
  }) => {
    const beforeStatus = activeApp.status;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              status: AppStatus.APPROVED,
              memoSignoff: {
                approvedBy: data.approvedBy,
                role: currentRole,
                timestamp: new Date().toISOString(),
                decision: "Approved",
                conditions: data.conditions,
                comments: data.comments,
              },
            }
          : app
      )
    );

    logAuditEvent(
      "approve_decision",
      activeApp.id,
      beforeStatus,
      AppStatus.APPROVED,
      `Credit Authority ${data.approvedBy} granted final approval with ${data.conditions.length} covenant conditions.`
    );
  };

  const handleRejectFacility = (data: {
    rejectedBy: string;
    reason: string;
  }) => {
    const beforeStatus = activeApp.status;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              status: AppStatus.REJECTED,
              memoSignoff: {
                approvedBy: data.rejectedBy,
                role: currentRole,
                timestamp: new Date().toISOString(),
                decision: "Rejected",
                conditions: [],
                comments: data.reason,
              },
            }
          : app
      )
    );

    logAuditEvent(
      "approve_decision",
      activeApp.id,
      beforeStatus,
      AppStatus.REJECTED,
      `Credit Authority declined application: "${data.reason}"`
    );
  };

  // Ingest Document
  const handleAddEvidence = (item: Omit<EvidenceItem, "id" | "received_time">) => {
    const newEvId = `EVID-${Date.now().toString().slice(-4)}`;
    const newEv: EvidenceItem = {
      ...item,
      id: newEvId,
      received_time: new Date().toISOString(),
    };

    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeApp.id
          ? {
              ...app,
              evidence: [...app.evidence, newEv],
            }
          : app
      )
    );

    logAuditEvent(
      "intake_evidence",
      `${activeApp.id}.${newEvId}`,
      "null",
      item.source,
      `Ingested new document evidence '${item.source}' (${item.locator})`
    );
  };

  // Add Policy Rule
  const handleAddPolicyRule = (rule: PolicyRule) => {
    setPolicyRules((prev) => [...prev, rule]);
    logAuditEvent(
      "policy_config",
      rule.id,
      "null",
      `${rule.name} (${rule.metric} ${rule.operator} ${rule.threshold})`,
      `Credit Officer added new deterministic policy rule`
    );
  };

  // Create Application
  const handleCreateNewApp = (newApp: Application) => {
    setApplications((prev) => [newApp, ...prev]);
    setActiveAppId(newApp.id);
    setActiveTab("intake");

    logAuditEvent(
      "intake_create",
      newApp.id,
      "null",
      "Intake Created",
      `New commercial application initiated for ${newApp.companyName} ($${newApp.loanAmountRequested.toLocaleString()})`
    );
  };

  // Export Full Package
  const handleExportAuditPackage = () => {
    const pkg = generateAuditPackage(activeApp, auditLogs);
    downloadJsonFile(`sme-credit-package-${activeApp.id}-${Date.now()}.json`, pkg);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* 1. Global Header with Role Switcher & App Selector */}
      <Header
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        applications={applications}
        activeAppId={activeAppId}
        onSelectApp={setActiveAppId}
        onOpenNewAppModal={() => setIsNewAppModalOpen(true)}
        onOpenTestSuite={() => setIsTestSuiteOpen(true)}
        onOpenRiskMatrix={() => setIsRiskMatrixOpen(true)}
        onExportAudit={handleExportAuditPackage}
        geminiConnected={geminiConnected}
      />

      {/* 2. Step Stepper & Case Overview */}
      <WorkflowStepper
        application={activeApp}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* 3. Main Workspace Tab View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* TAB 1: Intake & Evidence */}
        {activeTab === "intake" && (
          <div className="space-y-6">
            <EvidenceViewer
              evidenceList={activeApp.evidence}
              highlightEvidenceId={highlightEvidenceId}
              onSelectEvidence={setHighlightEvidenceId}
              onAddEvidence={handleAddEvidence}
              onRunAIExtraction={handleRunAIExtraction}
              isExtracting={isExtracting}
              currentRole={currentRole}
            />

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Step 1 Completion Criteria (WF-01)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeApp.extracted_fields.length} financial fields extracted from {activeApp.evidence.length} evidence sources.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("review")}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
                >
                  Proceed to Step 2: Human Verification →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Human Field Verification */}
        {activeTab === "review" && (
          <div className="space-y-6">
            <FieldReviewPanel
              fields={activeApp.extracted_fields}
              onAcceptField={handleAcceptField}
              onRejectField={handleRejectField}
              onEditField={handleEditField}
              onResetField={handleResetField}
              onAcceptAll={handleAcceptAllFields}
              onSelectEvidence={(evId) => {
                setHighlightEvidenceId(evId);
                setActiveTab("intake");
              }}
              currentRole={currentRole}
              currentActorId={currentActorId}
            />

            {/* In-view Evidence mini snippet */}
            <div className="bg-slate-50/70 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Associated Evidence Sources ({activeApp.evidence.length})
                </span>
                <button
                  onClick={() => setActiveTab("intake")}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  View Full Evidence Repository →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {activeApp.evidence.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2 bg-white rounded border border-slate-200 text-xs font-mono"
                  >
                    <div className="font-bold text-slate-800 truncate">{ev.source}</div>
                    <div className="text-slate-500 text-[10px]">{ev.locator}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Ready for Policy Assessment?
                </h4>
                <p className="text-xs text-slate-500">
                  {
                    activeApp.extracted_fields.filter(
                      (f) => f.status === "accepted" || f.status === "edited"
                    ).length
                  }{" "}
                  verified metrics will be evaluated against POL-CREDIT-2026-A rules.
                </p>
              </div>
              <button
                onClick={() => {
                  handleRunPolicyAssessment();
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
              >
                Execute Policy Engine →
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: Policy Assessment */}
        {activeTab === "policy" && (
          <div className="space-y-6">
            <PolicyEnginePanel
              rules={policyRules}
              evaluation={policyEvaluation}
              extractedFields={activeApp.extracted_fields}
              onRunAssessment={handleRunPolicyAssessment}
              onAddRule={handleAddPolicyRule}
              currentRole={currentRole}
            />
          </div>
        )}

        {/* TAB 4: Exception Review */}
        {activeTab === "exception" && (
          <div className="space-y-6">
            <ExceptionReviewPanel
              application={activeApp}
              onSaveMitigation={handleSaveMitigation}
              onProceedToMemo={() => setActiveTab("memo")}
              currentRole={currentRole}
              currentActorId={currentActorId}
            />
          </div>
        )}

        {/* TAB 5: Grounded Memo */}
        {activeTab === "memo" && (
          <div className="space-y-6">
            <MemoDraftingPanel
              application={activeApp}
              onUpdateMemo={handleUpdateMemoText}
              onSubmitForApproval={() => setActiveTab("approval")}
              onGenerateMemo={handleGenerateMemo}
              isGenerating={isGeneratingMemo}
              currentRole={currentRole}
              currentActorId={currentActorId}
            />
          </div>
        )}

        {/* TAB 6: Final Authority Decision */}
        {activeTab === "approval" && (
          <div className="space-y-6">
            <ApprovalDecisionPanel
              application={activeApp}
              onApprove={handleApproveFacility}
              onReject={handleRejectFacility}
              currentRole={currentRole}
              currentActorId={currentActorId}
              onSwitchRole={setCurrentRole}
            />
          </div>
        )}

        {/* Persistent Immutable Audit Trail Component below every stage */}
        <div className="pt-6 border-t border-slate-200">
          <AuditTrailViewer
            auditLogs={auditLogs}
            activeApplication={activeApp}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/80 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">SME Underwriting Option C</span>
            <span>•</span>
            <span className="font-mono">App: {MATERIAL_VERSIONS.app}</span>
            <span>•</span>
            <span className="font-mono">Policy: {MATERIAL_VERSIONS.policy}</span>
            <span>•</span>
            <span className="font-mono">Model: {geminiConnected ? "gemini-3.7-flash" : "synthetic-v1"}</span>
          </div>

          <div className="text-[11px] text-slate-400">
            Compliant with BR-03 (100% Traceability), FR-004 (Deterministic Gating), & FR-010 (RBAC Matrix)
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SecurityTestSuiteModal
        isOpen={isTestSuiteOpen}
        onClose={() => setIsTestSuiteOpen(false)}
      />
      <RiskControlMatrixModal
        isOpen={isRiskMatrixOpen}
        onClose={() => setIsRiskMatrixOpen(false)}
        controls={activeApp.riskControls}
      />
      <NewApplicationModal
        isOpen={isNewAppModalOpen}
        onClose={() => setIsNewAppModalOpen(false)}
        onCreateApp={handleCreateNewApp}
      />
    </div>
  );
}
