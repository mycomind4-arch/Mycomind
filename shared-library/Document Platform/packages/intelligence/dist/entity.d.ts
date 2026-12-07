/**
 * @mailmypdf/intelligence — Entity model.
 *
 * An Entity is a named thing mentioned in documents: an agency,
 * a person, a case number, an address, a statute, etc.
 *
 * Entities are NOT legal-specific. The `type` field is open-ended
 * so any vertical can define its own entity types.
 */
import { type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
export type EntityStatus = "active" | "merged" | "deprecated";
export interface Entity extends IntelligenceObject {
    readonly type: string;
    readonly name: string;
    readonly aliases: readonly string[];
    readonly status: EntityStatus;
    readonly metadata: Readonly<Record<string, unknown>>;
}
export declare const MAX_ENTITY_NAME_LENGTH = 200;
export declare const MAX_ENTITY_TYPE_LENGTH = 100;
export declare const MAX_ALIASES = 20;
export interface CreateEntityInput {
    id?: string;
    type: string;
    name: string;
    aliases?: readonly string[];
    metadata?: Record<string, unknown>;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createEntity(input: CreateEntityInput): Entity;
export declare function verifyEntity(entity: Entity, verifiedBy: string): Entity;
export declare function mergeEntity(source: Entity, target: Entity): Entity;
export declare function deprecateEntity(entity: Entity): Entity;
export declare function validateEntity(entity: Entity): Result<void, ValidationError>;
export declare function addAlias(entity: Entity, alias: string): Entity;
export declare function matchesName(entity: Entity, query: string): boolean;
export declare function findByType(entities: readonly Entity[], type: string): Entity[];
//# sourceMappingURL=entity.d.ts.map