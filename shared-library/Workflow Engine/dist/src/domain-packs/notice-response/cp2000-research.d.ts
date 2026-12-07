export interface Cp2000ResearchSource {
    id: string;
    title: string;
    url: string;
    publisher: string;
    sourceType: "official_agency" | "official_publication";
    topics: readonly string[];
}
export interface Cp2000ResearchCitation {
    id: string;
    sourceId: string;
    fact: string;
    interpretation: string;
    isSourceStatement: true;
}
export interface Cp2000ResearchPack {
    sources: readonly Cp2000ResearchSource[];
    citations: readonly Cp2000ResearchCitation[];
}
export declare const CP2000_RESEARCH_SOURCES: readonly Cp2000ResearchSource[];
export declare const CP2000_RESEARCH_CITATIONS: readonly Cp2000ResearchCitation[];
export declare function getCp2000ResearchPack(): Cp2000ResearchPack;
export declare function findCp2000ResearchSource(sourceId: string): Cp2000ResearchSource | undefined;
//# sourceMappingURL=cp2000-research.d.ts.map