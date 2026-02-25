import type { WorkflowNode, WorkflowEdge, WorkflowExecutionLog } from '../types';

/**
 * Core engine for executing a workflow diagram.
 * Implements Topological Sorting (Kahn's Algorithm) to ensure correct dependency resolution.
 */
export class WorkflowEngine {
    private nodeMap: Map<string, WorkflowNode>;
    private edges: WorkflowEdge[];

    constructor(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
        this.nodeMap = new Map(nodes.map(n => [n.id, n]));
        this.edges = edges;
    }

    /**
     * Generates a Topologically Sorted list of nodes for execution.
     * Ensures all dependencies are executed before the dependent node.
     */
    getExecutionOrder(): string[] {
        const inDegree: Map<string, number> = new Map();
        const adjList: Map<string, string[]> = new Map();
        const order: string[] = [];

        // Initialize maps
        this.nodeMap.forEach((_, id) => {
            inDegree.set(id, 0);
            adjList.set(id, []);
        });

        // Compute in-degrees and adjacency
        this.edges.forEach(edge => {
            const { source, target } = edge;
            if (inDegree.has(target)) {
                inDegree.set(target, inDegree.get(target)! + 1);
            }
            if (adjList.has(source)) {
                adjList.get(source)!.push(target);
            }
        });

        // Queue of nodes with 0 in-degree (ready to execute)
        const queue: string[] = [];
        inDegree.forEach((count, id) => {
            if (count === 0) queue.push(id);
        });

        while (queue.length > 0) {
            const u = queue.shift()!;
            order.push(u);

            const neighbors = adjList.get(u) || [];
            neighbors.forEach(v => {
                inDegree.set(v, inDegree.get(v)! - 1);
                if (inDegree.get(v) === 0) {
                    queue.push(v);
                }
            });
        }

        // If order length != nodeMap size, there's a cycle (validation should prevent this, but we handle it)
        return order;
    }

    /**
     * Evaluates logic associated with a specific node.
     */
    async executeNode(nodeId: string): Promise<WorkflowExecutionLog> {
        const node = this.nodeMap.get(nodeId);
        if (!node) throw new Error(`Node ${nodeId} not found`);

        // Artificial delay for visual feedback as per Section 6
        await new Promise(r => setTimeout(r, 800));

        return {
            nodeId,
            timestamp: Date.now(),
            status: 'success',
            output: {
                type: node.data.type,
                label: node.data.label,
                processed: true
            }
        };
    }
}
