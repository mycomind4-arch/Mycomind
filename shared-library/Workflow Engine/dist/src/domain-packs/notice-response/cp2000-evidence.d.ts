import type { Cp2000AnalysisResult, Cp2000NoticeFacts } from "./cp2000-analysis.js";
export type Cp2000EvidenceRequirement = "required" | "recommended" | "optional";
export type Cp2000EvidenceState = "missing" | "provided";
export interface Cp2000EvidenceChecklistItem {
    id: string;
    type: string;
    label: string;
    purpose: string;
    requirement: Cp2000EvidenceRequirement;
    state: Cp2000EvidenceState;
    supportsFindingIds: readonly string[];
    supportsDiscrepancyIds: readonly string[];
}
export interface Cp2000EvidenceChecklist {
    items: readonly Cp2000EvidenceChecklistItem[];
    requiredCount: number;
    providedCount: number;
    missingCount: number;
    complete: boolean;
    ready: boolean;
}
/**
 * Builds stable evidence requirements from CP2000 analysis facts.
 *
 * The checklist describes what should be collected; it does not claim that a
 * document exists. Actual uploaded-document state stays in the case runtime.
 */
export declare function buildCp2000EvidenceChecklist(notice: Cp2000NoticeFacts, analysis: Cp2000AnalysisResult): Cp2000EvidenceChecklist;
//# sourceMappingURL=cp2000-evidence.d.ts.map