/** Canonical domain adapters. Adapters provide domain intelligence; pipelines provide execution shape. */
export type AdapterId = "government" | "tax" | "insurance" | "healthcare" | "benefits" | "education" | "credit-debt" | "consumer-billing" | "immigration" | "housing" | "dmv-licensing" | "permits-regulatory" | "court-procedure" | "records" | "business" | "secured-transactions";
export type AdapterDefinition = {
    id: AdapterId;
    name: string;
    description: string;
    capabilities: readonly string[];
    composesWith: readonly AdapterId[];
};
export declare const ADAPTERS: Readonly<Record<AdapterId, AdapterDefinition>>;
export declare function getAdapter(id: AdapterId): AdapterDefinition;
export declare function isAdapterId(value: string): value is AdapterId;
export declare const adapterIds: AdapterId[];
//# sourceMappingURL=adapter-registry.d.ts.map