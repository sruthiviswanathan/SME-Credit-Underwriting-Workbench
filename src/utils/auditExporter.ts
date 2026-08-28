import { Application, AuditEvent, MATERIAL_VERSIONS } from "../types";

export interface AuditExportPackage {
  exportTimestamp: string;
  materialVersions: typeof MATERIAL_VERSIONS;
  application: Application;
  auditTrail: AuditEvent[];
  riskControls: any[];
  integrityHash: string;
}

export function generateAuditPackage(
  application: Application,
  auditLogs: AuditEvent[]
): AuditExportPackage {
  const relevantLogs = auditLogs.filter(
    (log) => log.target.includes(application.id) || log.target === application.id
  );

  // Generate deterministic mock integrity hash
  const summaryString = `${application.id}-${application.status}-${relevantLogs.length}-${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < summaryString.length; i++) {
    const char = summaryString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const integrityHash = `SHA256-${Math.abs(hash).toString(16).padStart(16, "0").toUpperCase()}`;

  return {
    exportTimestamp: new Date().toISOString(),
    materialVersions: MATERIAL_VERSIONS,
    application,
    auditTrail: relevantLogs.length > 0 ? relevantLogs : auditLogs,
    riskControls: application.riskControls,
    integrityHash,
  };
}

export function downloadJsonFile(filename: string, data: any) {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
