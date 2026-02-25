import type { WorkflowNode, WorkflowEdge, WorkflowSnapshot } from '../types';

const STORAGE_KEY = 'workflow_builder_snapshot';

/**
 * Manages loading and saving workflows using Local Storage.
 */
export const workflowRepository = {
    /**
     * Retrieves the workflow definition from Local Storage.
     */
    async loadWorkflow(): Promise<{ nodes: WorkflowNode[]; edges: WorkflowEdge[] } | null> {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return null;
            return JSON.parse(data);
        } catch (error) {
            console.error('Failed to load workflow from storage:', error);
            return null;
        }
    },

    /**
     * Serializes the workflow graph state to Local Storage.
     */
    async saveWorkflow(nodes: WorkflowNode[], edges: WorkflowEdge[]): Promise<boolean> {
        try {
            const payload = { nodes, edges, timestamp: Date.now() };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
            return true;
        } catch (error) {
            console.error('Failed to save workflow to storage:', error);
            return false;
        }
    },

    /**
     * Creates a snapshot of the current state for Undo/Redo or manual saving.
     */
    createSnapshot(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowSnapshot {
        return {
            nodes: JSON.parse(JSON.stringify(nodes)), // Deep copy nodes
            edges: JSON.parse(JSON.stringify(edges)), // Deep copy edges
            timestamp: Date.now(),
        };
    },

    /**
     * Exports the workflow as a JSON file.
     */
    exportAsJson(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
        const payload = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            data: { nodes, edges }
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `workflow-${new Date().getTime()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    /**
     * Imports a workflow from a JSON string.
     */
    importFromJson(jsonString: string): { nodes: WorkflowNode[]; edges: WorkflowEdge[] } | null {
        try {
            const parsed = JSON.parse(jsonString);
            if (parsed.data && Array.isArray(parsed.data.nodes) && Array.isArray(parsed.data.edges)) {
                return parsed.data;
            }
            // Basic format support
            if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
                return parsed;
            }
            return null;
        } catch (error) {
            console.error('Failed to parse import JSON:', error);
            return null;
        }
    }
};
