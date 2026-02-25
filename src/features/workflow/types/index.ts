import type { Node, Edge } from 'reactflow';

export const NodeType = {
    TRIGGER: 'TRIGGER',
    ACTION: 'ACTION',
    CONDITION: 'CONDITION',
    DELAY: 'DELAY',
    END: 'END',
    OUTPUT: 'OUTPUT',
} as const;

export type NodeType = typeof NodeType[keyof typeof NodeType];

export interface WorkflowNodeData {
    label: string;
    type: NodeType;
    description?: string;
    status?: 'idle' | 'running' | 'success' | 'error';
    // Context-specific node payload
    config?: Record<string, unknown>;
}

/**
 * Represents a discrete step or action in the workflow graph.
 */
export type WorkflowNode = Node<WorkflowNodeData>;

export interface WorkflowEdgeData {
    condition?: string;
    label?: string;
}

/**
 * Represents a connection or transition between two WorkflowNodes.
 */
export type WorkflowEdge = Edge<WorkflowEdgeData>;

/**
 * Represents a point-in-time state of the workflow graph for undo/redo and persistence.
 */
export interface WorkflowSnapshot {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
    timestamp: number;
}

export interface WorkflowExecutionLog {
    nodeId: string;
    timestamp: number;
    status: 'start' | 'success' | 'error';
    message?: string;
    output?: unknown;
}

export interface ValidationError {
    nodeId?: string; // If associated with a specific node
    edgeId?: string; // If associated with a specific edge
    message: string;
    severity: 'warning' | 'error';
}

/**
 * Core state interface for the Workflow feature.
 * Will be implemented by a Zustand store.
 */
export interface WorkflowState {
    // Graph Data
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];

    // Selection
    selectedNodeId: string | null;

    // History (Undo/Redo Pattern)
    past: WorkflowSnapshot[];
    future: WorkflowSnapshot[];

    // Execution & Validation State
    executionLogs: WorkflowExecutionLog[];
    validationErrors: ValidationError[];

    // UI / Meta state
    isDirty: boolean;
    isValidating: boolean;
    isExecuting: boolean;
    isLoading: boolean;
    theme: 'light' | 'dark';
}
