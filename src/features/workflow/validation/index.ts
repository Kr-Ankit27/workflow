import type { WorkflowNode, WorkflowEdge, ValidationError } from '../types';
import { NodeType } from '../types';

/**
 * Validates a single workflow node.
 */
export const validateNode = (node: WorkflowNode): ValidationError[] => {
    const errors: ValidationError[] = [];

    // 1. Basic type validation
    if (!node.data?.type) {
        errors.push({
            nodeId: node.id,
            message: `Node "${node.id}" is missing a type definition.`,
            severity: 'error',
        });
    }

    // 2. Configuration validation
    // Example: Action nodes might require some specific config
    if (node.data?.type === NodeType.ACTION && (!node.data.config || Object.keys(node.data.config).length === 0)) {
        errors.push({
            nodeId: node.id,
            message: `Action node "${node.data.label}" requires configuration settings.`,
            severity: 'warning',
        });
    }

    return errors;
};

/**
 * Detects cycles in the workflow graph using Depth First Search (DFS).
 * A cycle prevents a deterministic execution flow.
 */
export const detectCycles = (nodes: WorkflowNode[], edges: WorkflowEdge[]): ValidationError[] => {
    const errors: ValidationError[] = [];
    const adjacencyList: Record<string, string[]> = {};

    // Initialize adjacency list
    nodes.forEach(node => {
        adjacencyList[node.id] = [];
    });

    // Populate adjacency list from edges
    edges.forEach(edge => {
        if (adjacencyList[edge.source]) {
            adjacencyList[edge.source].push(edge.target);
        }
    });

    const visited: Record<string, boolean> = {};
    const recStack: Record<string, boolean> = {};

    const isCyclicUtil = (nodeId: string): boolean => {
        if (!visited[nodeId]) {
            visited[nodeId] = true;
            recStack[nodeId] = true;

            const neighbors = adjacencyList[nodeId] || [];
            for (const neighborId of neighbors) {
                if (!visited[neighborId] && isCyclicUtil(neighborId)) {
                    return true;
                } else if (recStack[neighborId]) {
                    return true;
                }
            }
        }
        recStack[nodeId] = false;
        return false;
    };

    for (const node of nodes) {
        if (isCyclicUtil(node.id)) {
            errors.push({
                message: 'The workflow contains a cyclic dependency. Circular loops are not allowed.',
                severity: 'error',
            });
            break; // One cycle error is enough to block execution
        }
    }

    return errors;
};

/**
 * Validates the entire workflow graph for structural integrity.
 */
export const validateWorkflow = (nodes: WorkflowNode[], edges: WorkflowEdge[]): ValidationError[] => {
    const errors: ValidationError[] = [];

    // 1. Structural Checklist: At least one Trigger node must exist to start the flow
    const hasTrigger = nodes.some(n => n.data?.type === NodeType.TRIGGER);
    if (!hasTrigger) {
        errors.push({
            message: 'A valid workflow must contain at least one Trigger node to initiate execution.',
            severity: 'error',
        });
    }

    // 2. Structural Checklist: Every node should ideally be connected (warning only)
    nodes.forEach(node => {
        const isConnected = edges.some(e => e.source === node.id || e.target === node.id);
        if (!isConnected) {
            errors.push({
                nodeId: node.id,
                message: `Node "${node.data.label}" is disconnected from the workflow.`,
                severity: 'warning',
            });
        }
    });

    // 3. Cycle Detection
    const cycleErrors = detectCycles(nodes, edges);
    errors.push(...cycleErrors);

    // 4. Individual Node Validation
    nodes.forEach(node => {
        errors.push(...validateNode(node));
    });

    return errors;
};
