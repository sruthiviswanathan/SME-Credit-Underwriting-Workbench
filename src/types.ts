export enum Role {
  INTAKE = "Intake Specialist",
  ANALYST = "Credit Analyst",
  AUTHORITY = "Credit Authority",
  OBSERVER = "Audit Observer",
}

export enum FieldStatus {
  PROPOSED = "proposed",
  ACCEPTED = "accepted",
  EDITED = "edited",
  REJECTED = "rejected",
}

export enum AppStatus {
  INTAKE = "Intake",
  POLICY_ASSESSMENT = "Policy Assessment",
  EXCEPTION_REVIEW = "Exception Review",
  MEMO_DRAFTING = "Memo Drafting",
  APPROVED = "Approved",
  REJECTED = "Rejected",
}

export interface MaterialVersions {
  [key: string]: string;
  app: string;
  model: string;
  prompt: string;
  policy: string;
}

export const MATERIAL_VERSIONS: MaterialVersions = {
  app: "SME-GS-1.0",
  model: "gemini-3.7-flash",
  prompt: "fin-extract-prompt-v2",
  policy: "POL-CREDIT-2026-A",
};

export interface EvidenceItem {
  id: string;
  source: string; // e.g., "Tax Return (Form 1120-S)", "Bank Statement", "P&L Statement"
  locator: string; // e.g., "Page 1, Line 1a", "Page 4, Table 2"
  text: string;
  received_time: string;
  docCategory?: 'tax' | 'bank' | 'financials' | 'legal';
}

export interface ExtractedField {
  id: string;
  name: string;
  value: number | string;
  rawFormattedValue?: string;
  confidence: number; // 0.0 to 1.0
  source_evidence_ids: string[]; // BR-03: 100% traceability
  status: FieldStatus;
  reviewer?: string;
  review_time?: string;
  editReason?: string;
  originalValue?: number | string;
}

export interface PolicyRule {
  id: string;
  name: string;
  metric: string;
  operator: ">=" | "<=" | "==" | ">" | "<";
  threshold: number;
  unit?: string;
  description?: string;
}

export interface PolicyRuleResult {
  ruleId: string;
  ruleName: string;
  metric: string;
  operator: string;
  threshold: number;
  actualValue?: number;
  passed: boolean;
  reason: string;
}

export interface PolicyEvaluationResult {
  status: "PASS" | "FAIL";
  exceptions: string[];
  evaluated_fields: string[];
  ruleResults: PolicyRuleResult[];
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor_role: string;
  actor_id: string;
  action: string;
  target: string;
  before_state: any;
  after_state: any;
  reason: string;
  versions: Record<string, string>;
}

export interface RiskControl {
  id: string;
  risk: string;
  control: string;
  owner: string;
  status: "Active" | "Verified" | "Monitoring";
  description?: string;
}

export interface ExceptionMitigation {
  exceptionText: string;
  mitigationRationale: string;
  analyst: string;
  timestamp: string;
  status: "mitigated" | "unmitigated";
}

export interface Application {
  id: string;
  companyName: string;
  applicant_type: string;
  loanAmountRequested: number;
  loanPurpose: string;
  industry: string;
  incorporationYear: number;
  status: AppStatus;
  evidence: EvidenceItem[];
  extracted_fields: ExtractedField[];
  memo?: string;
  memoLastUpdated?: string;
  memoSignoff?: {
    approvedBy: string;
    role: string;
    timestamp: string;
    decision: "Approved" | "Rejected";
    conditions: string[];
    comments: string;
  };
  exceptions: string[];
  exceptionMitigations?: ExceptionMitigation[];
  riskControls: RiskControl[];
}

export type PermissionAction =
  | "view_evidence"
  | "review_field"
  | "exception_review"
  | "edit_memo"
  | "approve_decision"
  | "export_audit";

export const AUTH_MATRIX: Record<Role, Record<PermissionAction, boolean>> = {
  [Role.INTAKE]: {
    view_evidence: true,
    review_field: true,
    exception_review: false,
    edit_memo: false,
    approve_decision: false,
    export_audit: true,
  },
  [Role.ANALYST]: {
    view_evidence: true,
    review_field: true,
    exception_review: true,
    edit_memo: true,
    approve_decision: false,
    export_audit: true,
  },
  [Role.AUTHORITY]: {
    view_evidence: true,
    review_field: true,
    exception_review: true,
    edit_memo: true,
    approve_decision: true,
    export_audit: true,
  },
  [Role.OBSERVER]: {
    view_evidence: true,
    review_field: false,
    exception_review: false,
    edit_memo: false,
    approve_decision: false,
    export_audit: true,
  },
};

export function hasPermission(role: Role, action: PermissionAction): boolean {
  return AUTH_MATRIX[role]?.[action] ?? false;
}
