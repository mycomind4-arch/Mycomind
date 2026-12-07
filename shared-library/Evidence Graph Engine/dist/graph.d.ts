/**
 * Evidence Graph Construction and Query
 *
 * Build and traverse traceability graphs for workflow lineage.
 * Every finding is traceable to its source evidence.
 */
import type { EvidenceNode, EvidenceEdge, EvidenceGraph, EvidenceNodeType, FactCategory, TraceResult, GraphStatistics } from './types.js';
/**
 * Create an evidence graph
 */
export declare function createGraph(domain: string): EvidenceGraph;
/**
 * Add a node to the graph
 */
export declare function addNode(graph: EvidenceGraph, type: EvidenceNodeType, label: string, description: string, options?: {
    factCategory?: FactCategory;
    source?: string;
    confidence?: number;
    metadata?: Record<string, unknown>;
    timestamp?: string;
}): EvidenceNode;
/**
 * Add an edge between two nodes
 */
export declare function addEdge(graph: EvidenceGraph, fromNodeId: string, toNodeId: string, relationship: string, options?: {
    description?: string;
    evidence?: string[];
}): EvidenceEdge;
/**
 * Trace evidence back to source or forward to targets
 */
export declare function traceEvidence(graph: EvidenceGraph, nodeId: string): TraceResult | undefined;
/**
 * Trace all the way up to source nodes
 */
export declare function traceToSource(graph: EvidenceGraph, nodeId: string, visited?: Set<string>): EvidenceNode[];
/**
 * Trace all the way down to leaf nodes
 */
export declare function traceToLeaves(graph: EvidenceGraph, nodeId: string, visited?: Set<string>): EvidenceNode[];
/**
 * Find all paths from source to a given node
 */
export declare function findPaths(graph: EvidenceGraph, fromNodeId: string, toNodeId: string, maxDepth?: number): EvidenceNode[][];
/**
 * Get graph statistics
 */
export declare function getStatistics(graph: EvidenceGraph): GraphStatistics;
/**
 * Validate graph integrity
 */
export declare function validateGraph(graph: EvidenceGraph): {
    valid: boolean;
    errors: string[];
};
/**
 * Export graph as JSON
 */
export declare function exportGraph(graph: EvidenceGraph): string;
/**
 * Generate human-readable summary
 */
export declare function generateSummary(graph: EvidenceGraph): string;
//# sourceMappingURL=graph.d.ts.map