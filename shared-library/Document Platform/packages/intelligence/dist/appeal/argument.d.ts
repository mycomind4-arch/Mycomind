export type ArgumentStrength = "strong" | "moderate" | "weak";
export type AppealContradictionSeverity = "high" | "medium" | "low";
export interface AppealContradiction {
    id: string;
    description: string;
    sources: string[];
    severity: AppealContradictionSeverity;
    resolved: boolean;
    resolution?: string;
}
export type Contradiction = AppealContradiction;
export interface AppealArgument {
    id: string;
    groundId: string;
    heading: string;
    body: string;
    evidenceIds: string[];
    citations: string[];
    strength: ArgumentStrength;
    contradictions: AppealContradiction[];
}
export type Argument = AppealArgument;
export declare const contradictionSchema: {
    parse(input: unknown): AppealContradiction;
};
export declare const argumentSchema: {
    parse(input: unknown): AppealArgument;
};
export declare function createArgument(groundId: string, heading: string, body: string, partial?: Partial<AppealArgument>): AppealArgument;
export declare function detectContradictions(decisionReasons: string[], _userFacts: string[], draftText: string): AppealContradiction[];
//# sourceMappingURL=argument.d.ts.map