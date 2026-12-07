/** Private, side-effect-free reuse proposal. It does not infer case facts or publish templates. */
export declare function planWorkflowFromProblem(problem: string, availableTools: ReadonlySet<string> | readonly string[]): Readonly<{
    decision: "review-existing-workflow" | "needs-template-review";
    candidates: readonly Readonly<{
        id: `${string}/${string}`;
        label: string;
        publicHref: `/${string}`;
        chatExecutable: boolean;
        adoptable: boolean;
        matchedTerms: readonly string[];
        score: number;
    }>[];
    nextStep: "Review the suggested workflow with the user before creating an owned matter." | "A reviewer must assess the problem and supported capabilities before proposing a new workflow.";
}>;
//# sourceMappingURL=problem-workflow-plan.d.ts.map