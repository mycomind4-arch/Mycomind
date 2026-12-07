import type { Decision } from "./decision.js";
import type { Evidence } from "./evidence.js";
import type { GroundType } from "./ground.js";
export interface SourceRef {
    documentId: string;
    documentName: string;
    page?: number;
    excerpt?: string;
    offset?: number;
}
export type FindingType = "date_conflict" | "unaddressed_evidence" | "unsupported_conclusion" | "contradiction" | "procedural_issue" | "factual_discrepancy" | "missing_reference" | "strength";
export declare const FINDING_TYPE_LABELS: Record<FindingType, string>;
export declare const FINDING_TYPE_ICONS: Record<FindingType, string>;
export type Confidence = "high" | "medium" | "low";
export type FindingStatus = "confirmed" | "needs_review" | "dismissed" | "used_in_appeal";
export interface XRayFinding {
    id: string;
    type: FindingType;
    title: string;
    description: string;
    whyItMatters: string;
    sources: SourceRef[];
    claims: Array<{
        source: SourceRef;
        text: string;
    }>;
    confidence: Confidence;
    status: FindingStatus;
    suggestedGroundType?: GroundType;
    suggestedClaim?: string;
    createdAt: string;
}
export interface EvidenceGap {
    id: string;
    title: string;
    description: string;
    relatedFindingId?: string;
    suggestedEvidence: string[];
    severity: "critical" | "important" | "helpful";
    status: "open" | "addressed" | "dismissed";
    createdAt: string;
}
export interface AppealMapNode {
    id: string;
    type: "decision" | "reason" | "weakness" | "fact" | "evidence" | "ground" | "outcome";
    label: string;
    description?: string;
    children: string[];
    sources?: SourceRef[];
    findingId?: string;
}
export interface AppealMap {
    nodes: AppealMapNode[];
    rootId: string;
}
export interface DocumentSummary {
    id: string;
    name: string;
    pageCount: number;
    wordCount: number;
    datesFound: string[];
    entities: string[];
    role: "decision" | "evidence" | "supporting" | "correspondence" | "unknown";
}
export interface XRayResult {
    id: string;
    totalDocuments: number;
    totalPages: number;
    totalFindings: number;
    strongFindings: number;
    needsEvidence: number;
    contradictions: number;
    totalGaps: number;
    findings: XRayFinding[];
    gaps: EvidenceGap[];
    map: AppealMap;
    documents: DocumentSummary[];
    analyzedAt: string;
    overallConfidence: Confidence;
}
export interface AnalyzedDocument {
    id: string;
    name: string;
    text: string;
    pageCount: number;
    isDecision: boolean;
}
export declare function runXRayAnalysis(docs: AnalyzedDocument[], decision: Decision, evidence?: Evidence[]): XRayResult;
export interface BuiltGround {
    findingId: string;
    groundType: GroundType;
    claim: string;
    source: string;
    evidenceIds: string[];
}
export declare function buildAppealFromXRay(findings: XRayFinding[]): BuiltGround[];
export declare function updateFindingStatus(result: XRayResult, findingId: string, status: FindingStatus): XRayResult;
export declare function updateGapStatus(result: XRayResult, gapId: string, status: EvidenceGap["status"]): XRayResult;
//# sourceMappingURL=xray.d.ts.map