export class ToolRegistry {
    tools = new Map();
    register(tool) {
        if (!tool.name.trim())
            throw new Error('Tool name is required');
        if (this.tools.has(tool.name))
            throw new Error(`Tool already registered: ${tool.name}`);
        this.tools.set(tool.name, tool);
    }
    get(name) {
        return this.tools.get(name);
    }
    list() {
        return [...this.tools.values()];
    }
    assertCanInvoke(name, approved) {
        const tool = this.tools.get(name);
        if (!tool)
            throw new Error(`Unknown tool: ${name}`);
        if (tool.requiresApproval && !approved) {
            throw new Error(`Human approval required before invoking tool: ${name}`);
        }
        return tool;
    }
}
//# sourceMappingURL=tools.js.map