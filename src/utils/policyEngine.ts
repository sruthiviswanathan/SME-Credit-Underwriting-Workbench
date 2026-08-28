import { ExtractedField, FieldStatus, PolicyRule, PolicyEvaluationResult, PolicyRuleResult } from "../types";

/**
 * Deterministic Policy Engine (FR-004, FR-005)
 * 
 * Rules:
 * 1. Evaluates rules over ACCEPTED and EDITED evidence ONLY.
 * 2. Proposed and rejected evidence is strictly ignored.
 * 3. AI cannot override policy results.
 */
export function evaluatePolicy(
  fields: ExtractedField[],
  rules: PolicyRule[]
): PolicyEvaluationResult {
  // Filter valid fields (Human-in-the-loop verified)
  const validFieldMap = new Map<string, number>();
  
  fields.forEach((f) => {
    if (f.status === FieldStatus.ACCEPTED || f.status === FieldStatus.EDITED) {
      const numVal = typeof f.value === "number" ? f.value : parseFloat(String(f.value).replace(/[^0-9.-]+/g, ""));
      if (!isNaN(numVal)) {
        validFieldMap.set(f.name, numVal);
      }
    }
  });

  const exceptions: string[] = [];
  const ruleResults: PolicyRuleResult[] = [];
  let passes = true;

  for (const rule of rules) {
    if (!validFieldMap.has(rule.metric)) {
      const reason = `Missing human-verified (Accepted/Edited) evidence for required metric '${rule.metric}'`;
      exceptions.push(reason);
      passes = false;
      ruleResults.push({
        ruleId: rule.id,
        ruleName: rule.name,
        metric: rule.metric,
        operator: rule.operator,
        threshold: rule.threshold,
        passed: false,
        reason: "Evidence Missing / Not Accepted",
      });
      continue;
    }

    const val = validFieldMap.get(rule.metric)!;
    let rulePassed = true;
    let failReason = "";

    if (rule.operator === ">=" && val < rule.threshold) {
      rulePassed = false;
      failReason = `Failed '${rule.name}': Actual ${formatMetricValue(val, rule.unit)} is below threshold ${formatMetricValue(rule.threshold, rule.unit)}`;
    } else if (rule.operator === "<=" && val > rule.threshold) {
      rulePassed = false;
      failReason = `Failed '${rule.name}': Actual ${formatMetricValue(val, rule.unit)} exceeds maximum limit ${formatMetricValue(rule.threshold, rule.unit)}`;
    } else if (rule.operator === ">" && val <= rule.threshold) {
      rulePassed = false;
      failReason = `Failed '${rule.name}': Actual ${formatMetricValue(val, rule.unit)} <= ${formatMetricValue(rule.threshold, rule.unit)}`;
    } else if (rule.operator === "<" && val >= rule.threshold) {
      rulePassed = false;
      failReason = `Failed '${rule.name}': Actual ${formatMetricValue(val, rule.unit)} >= ${formatMetricValue(rule.threshold, rule.unit)}`;
    } else if (rule.operator === "==" && val !== rule.threshold) {
      rulePassed = false;
      failReason = `Failed '${rule.name}': Actual ${formatMetricValue(val, rule.unit)} != ${formatMetricValue(rule.threshold, rule.unit)}`;
    }

    if (!rulePassed) {
      exceptions.push(failReason);
      passes = false;
    }

    ruleResults.push({
      ruleId: rule.id,
      ruleName: rule.name,
      metric: rule.metric,
      operator: rule.operator,
      threshold: rule.threshold,
      actualValue: val,
      passed: rulePassed,
      reason: rulePassed ? "Satisfies Policy Threshold" : failReason,
    });
  }

  return {
    status: passes ? "PASS" : "FAIL",
    exceptions,
    evaluated_fields: Array.from(validFieldMap.keys()),
    ruleResults,
  };
}

function formatMetricValue(val: number, unit?: string): string {
  if (unit === "$") {
    return `$${val.toLocaleString()}`;
  }
  if (unit) {
    return `${val} ${unit}`;
  }
  return val.toLocaleString();
}
