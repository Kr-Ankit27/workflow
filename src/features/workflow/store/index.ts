import { create } from 'zustand';
import type {
    NodeChange,
    EdgeChange,
    Connection,
} from 'reactflow';
import {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges
} from 'reactflow';
import type {
    WorkflowState,
    WorkflowNode,
    WorkflowNodeData
} from '../types';
import { NodeType } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { workflowRepository } from '../persistence';
import { validateWorkflow } from '../validation';
import { WorkflowEngine } from '../execution';

interface WorkflowActions {
    onNodesChange: (changes: NodeChange[]) => void;
    onEdgesChange: (changes: EdgeChange[]) => void;
    onConnect: (connection: Connection) => void;
    addNode: (type: NodeType, position: { x: number; y: number }) => void;
    updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
    setSelectedNodeId: (id: string | null) => void;
    deleteNode: (id: string) => void;
    validate: () => void;
    undo: () => void;
    redo: () => void;
    saveSnapshot: () => void;
    // Execution
    runWorkflow: () => Promise<void>;
    setNodeStatus: (id: string, status: WorkflowNodeData['status']) => void;
    resetExecution: () => void;
    // Persistence & IO
    initialize: () => Promise<void>;
    exportWorkflow: () => void;
    importWorkflow: (json: string) => void;
    autoSave: () => void;
    loadDemoWorkflow: () => void;
    toggleTheme: () => void;
    resetWorkflow: () => void;
}

/**
 * Core Zustand store for managing the Visual Workflow Builder state.
 */
export const useWorkflowStore = create<WorkflowState & WorkflowActions>((set, get) => ({
    // Graph State
    nodes: [],
    edges: [],

    // Selection
    selectedNodeId: null,

    // History & Undo/Redo
    past: [],
    future: [],

    // Execution & Validation State
    executionLogs: [],
    validationErrors: [],

    // UI / Meta state
    isDirty: false,
    isValidating: false,
    isExecuting: false,
    isLoading: true,
    theme: 'light',

    // Actions
    onNodesChange: (changes) => {
        // Save snapshot before deletions or when a drag finishes (to keep undo history clean)
        const isMeaningfulMutation = changes.some(
            (c) => c.type === 'remove' || (c.type === 'position' && c.dragging === false)
        );

        if (isMeaningfulMutation) {
            get().saveSnapshot();
        }

        set({
            nodes: applyNodeChanges(changes, get().nodes),
            isDirty: isMeaningfulMutation ? true : get().isDirty,
        });

        if (isMeaningfulMutation) {
            get().validate();
            get().autoSave();
        }
    },

    onEdgesChange: (changes) => {
        const isMeaningfulMutation = changes.some((c) => c.type === 'remove');
        if (isMeaningfulMutation) {
            get().saveSnapshot();
        }

        set({
            edges: applyEdgeChanges(changes, get().edges),
            isDirty: isMeaningfulMutation ? true : get().isDirty,
        });

        if (isMeaningfulMutation) {
            get().validate();
            get().autoSave();
        }
    },

    onConnect: (connection) => {
        // 1. Prevent self-connections
        if (connection.source === connection.target) return;

        const { edges } = get();

        // 2. Prevent duplicate edges
        const isDuplicate = edges.some(
            (e) => e.source === connection.source && e.target === connection.target
        );
        if (isDuplicate) return;

        // 3. Prevent output-to-output or input-to-input (naive check based on usual React Flow connections, 
        // though React Flow implicitly enforces source->target direction in its Connection object).
        // A strict connection must have source and target.
        if (!connection.source || !connection.target) return;

        get().saveSnapshot();
        set({
            edges: addEdge(connection, edges),
            isDirty: true,
        });
        get().validate();
        get().autoSave();
    },

    setSelectedNodeId: (id) => {
        set({ selectedNodeId: id });
    },

    deleteNode: (id) => {
        get().saveSnapshot();
        set({
            nodes: get().nodes.filter((node) => node.id !== id),
            edges: get().edges.filter((edge) => edge.source !== id && edge.target !== id),
            selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
            isDirty: true,
        });
        get().validate();
        get().autoSave();
    },

    addNode: (type, position) => {
        const newNode: WorkflowNode = {
            id: uuidv4(),
            type, // Use the actual type (TRIGGER, ACTION, etc)
            data: {
                label: `New ${type.toLowerCase()}`,
                type,
                status: 'idle',
            },
            position,
        };

        get().saveSnapshot();
        set({
            nodes: [...get().nodes, newNode],
            isDirty: true,
        });
        get().validate();
        get().autoSave();
    },

    updateNodeData: (id, data) => {
        get().saveSnapshot();
        set({
            nodes: get().nodes.map((node) => {
                if (node.id === id) {
                    return {
                        ...node,
                        data: { ...node.data, ...data },
                    };
                }
                return node;
            }),
            isDirty: true,
        });
        get().validate();
        get().autoSave();
    },

    saveSnapshot: () => {
        const { nodes, edges, past } = get();
        const snapshot = workflowRepository.createSnapshot(nodes, edges);

        set({
            past: [...past.slice(-20), snapshot], // Keep last 20 snapshots
            future: [],
        });
    },

    validate: () => {
        const { nodes, edges } = get();
        const validationErrors = validateWorkflow(nodes, edges);
        set({ validationErrors });
    },

    undo: () => {
        const { past, nodes, edges, future } = get();
        if (past.length === 0) return;

        const previous = past[past.length - 1];
        const newPast = past.slice(0, past.length - 1);

        set({
            nodes: previous.nodes,
            edges: previous.edges,
            past: newPast,
            future: [{ nodes, edges, timestamp: Date.now() }, ...future],
        });
        get().validate();
        get().autoSave();
    },

    redo: () => {
        const { past, nodes, edges, future } = get();
        if (future.length === 0) return;

        const next = future[0];
        const newFuture = future.slice(1);

        set({
            nodes: next.nodes,
            edges: next.edges,
            past: [...past, { nodes, edges, timestamp: Date.now() }],
            future: newFuture,
        });
        get().validate();
        get().autoSave();
    },

    setNodeStatus: (id, status) => {
        set({
            nodes: get().nodes.map(n => n.id === id ? { ...n, data: { ...n.data, status } } : n)
        });
    },

    resetExecution: () => {
        set({
            isExecuting: false,
            executionLogs: [],
            nodes: get().nodes.map(n => ({ ...n, data: { ...n.data, status: 'idle' } }))
        });
    },

    runWorkflow: async () => {
        const { nodes, edges, validationErrors, isExecuting } = get();

        // 1. Pre-checks
        if (isExecuting) return;
        if (validationErrors.some(e => e.severity === 'error')) {
            alert('Cannot run: Please fix validation errors first.');
            return;
        }

        const triggerNode = nodes.find(n => n.data.type === NodeType.TRIGGER);
        if (!triggerNode) return;

        set({ isExecuting: true, executionLogs: [] });
        const engine = new WorkflowEngine(nodes, edges);

        // Use Topological Sort as per Section 6 Requirements
        const executionOrder = engine.getExecutionOrder();

        for (const nodeId of executionOrder) {
            // Only execute nodes that are part of the active graph (starting from a trigger)
            // Or simple full-graph simulation as requested

            // Mark as running
            get().setNodeStatus(nodeId, 'running');

            try {
                const log = await engine.executeNode(nodeId);
                set(state => ({
                    executionLogs: [...state.executionLogs, log]
                }));
                get().setNodeStatus(nodeId, 'success');
            } catch (error) {
                get().setNodeStatus(nodeId, 'error');
                set(state => ({
                    executionLogs: [...state.executionLogs, {
                        nodeId,
                        timestamp: Date.now(),
                        status: 'error',
                        message: String(error)
                    }]
                }));
                break; // Stop execution on error
            }
        }

        set({ isExecuting: false });
    },

    initialize: async () => {
        const data = await workflowRepository.loadWorkflow();
        if (data) {
            set({
                nodes: data.nodes,
                edges: data.edges,
                isLoading: false,
                isDirty: false
            });
            get().validate();
        } else {
            set({ isLoading: false });
        }
    },

    autoSave: () => {
        const { nodes, edges } = get();
        workflowRepository.saveWorkflow(nodes, edges);
    },

    exportWorkflow: () => {
        const { nodes, edges } = get();
        workflowRepository.exportAsJson(nodes, edges);
    },

    importWorkflow: (json) => {
        const data = workflowRepository.importFromJson(json);
        if (data) {
            get().saveSnapshot();
            set({
                nodes: data.nodes,
                edges: data.edges,
                isDirty: true
            });
            get().validate();
            get().autoSave();
        }
    },

    loadDemoWorkflow: () => {
        const triggerId = uuidv4();
        const action1Id = uuidv4();
        const conditionId = uuidv4();
        const action2Id = uuidv4();
        const outputId = uuidv4();

        const demoNodes = [
            {
                id: triggerId,
                type: NodeType.TRIGGER,
                position: { x: 50, y: 150 },
                data: { label: 'Manual Trigger', type: NodeType.TRIGGER, status: 'idle', config: { triggerType: 'manual' } }
            },
            {
                id: action1Id,
                type: NodeType.ACTION,
                position: { x: 350, y: 50 },
                data: { label: 'Change Color', type: NodeType.ACTION, status: 'idle', config: { color: '#6366f1' } }
            },
            {
                id: conditionId,
                type: NodeType.CONDITION,
                position: { x: 350, y: 250 },
                data: { label: 'Check Shape', type: NodeType.CONDITION, status: 'idle', config: { shapeType: 'Cube' } }
            },
            {
                id: action2Id,
                type: NodeType.ACTION,
                position: { x: 300, y: 500 },
                data: { label: 'Apply Zoom', type: NodeType.ACTION, status: 'idle', config: { level: 75 } }
            },
            {
                id: outputId,
                type: NodeType.OUTPUT,
                position: { x: 750, y: 150 },
                data: { label: 'Live Visualizer', type: NodeType.OUTPUT, status: 'idle', config: {} }
            }
        ];

        const demoEdges = [
            { id: `e-${triggerId}-${conditionId}`, source: triggerId, target: conditionId, targetHandle: 'target-left' },
            { id: `e-${action1Id}-${outputId}`, source: action1Id, target: outputId },
            { id: `e-${conditionId}-${action2Id}`, source: conditionId, target: action2Id, sourceHandle: 'true' },
            { id: `e-${action2Id}-${outputId}`, source: action2Id, target: outputId }
        ];

        get().saveSnapshot();
        set({
            nodes: demoNodes as any,
            edges: demoEdges as any,
            isDirty: true
        });
        get().validate();
        get().autoSave();
    },

    toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: newTheme });
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    },

    resetWorkflow: () => {
        if (!window.confirm('Are you sure you want to clear the entire canvas? This cannot be undone.')) return;

        get().saveSnapshot();
        set({
            nodes: [],
            edges: [],
            selectedNodeId: null,
            executionLogs: [],
            isDirty: true
        });
        get().validate();
        get().autoSave();
    }
}));

// Run initial validation and initialization
useWorkflowStore.getState().validate();
useWorkflowStore.getState().initialize();
