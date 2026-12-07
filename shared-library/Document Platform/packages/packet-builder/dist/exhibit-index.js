export function buildExhibitIndex(items) {
    return items
        .filter((item) => item.include !== false)
        .map((item, index) => ({
        number: `Exhibit ${String.fromCharCode(65 + index)}`,
        evidenceId: item.evidenceId,
        label: item.label,
        ...(item.pageRef ? { pageRef: item.pageRef } : {}),
        ...(item.description ? { description: item.description } : {}),
    }));
}
export function renderExhibitIndex(index) {
    if (!index.length)
        return "";
    const lines = ["EXHIBIT INDEX", ""];
    for (const entry of index) {
        lines.push(`${entry.number}: ${entry.label}`);
        if (entry.pageRef)
            lines.push(`   Page(s): ${entry.pageRef}`);
        if (entry.description)
            lines.push(`   ${entry.description}`);
        lines.push("");
    }
    return lines.join("\n");
}
export function createCorrespondencePacketPlan(input) {
    if (!input.matterId.trim() || !input.workflowId.trim() || !input.letterDocumentId.trim()) {
        throw new Error("Packet plan requires matter, workflow, and letter document identity");
    }
    for (const field of ["name", "line1", "city", "state", "postal"]) {
        if (!String(input.recipient[field] ?? "").trim())
            throw new Error(`Packet recipient is missing ${field}`);
    }
    const attachments = input.attachments.map((attachment, index) => ({ ...attachment, position: index }));
    const duplicateIds = new Set();
    for (const attachment of attachments) {
        if (!attachment.documentId.trim())
            throw new Error("Packet attachment requires documentId");
        if (duplicateIds.has(attachment.documentId))
            throw new Error(`Duplicate packet attachment: ${attachment.documentId}`);
        duplicateIds.add(attachment.documentId);
    }
    return {
        matterId: input.matterId,
        workflowId: input.workflowId,
        letterDocumentId: input.letterDocumentId,
        recipient: { ...input.recipient },
        mailingClass: input.mailingClass,
        exhibits: buildExhibitIndex(input.exhibits),
        attachments,
    };
}
