import React, { useCallback } from 'react';
import ReactFlow, {
    Background,
    Controls,
} from 'reactflow';
import type {
    Connection,
    OnNodesChange,
    OnEdgesChange,
    OnConnect,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useShallow } from 'zustand/react/shallow';
import { ReactFlowProvider, useReactFlow } from 'reactflow';
import { useWorkflowStore } from '../store';
import { WorkflowToolbar } from './WorkflowToolbar';
import { NodeSettingsPanel } from './NodeSettingsPanel';
import { ValidationOverlay } from './ValidationOverlay';
import { ExecutionLogPanel } from './ExecutionLogPanel';
import { NodePalette } from './NodePalette';
import { TriggerNode, ActionNode, ConditionNode, OutputNode } from './CustomNodes';
import { NodeType } from '../types';

const nodeTypes = {
    TRIGGER: TriggerNode,
    ACTION: ActionNode,
    CONDITION: ConditionNode,
    OUTPUT: OutputNode,
};

const WorkflowCanvasInner: React.FC = () => {
    const { nodes, edges, onNodesChange, onEdgesChange, onConnect, setSelectedNodeId, addNode } = useWorkflowStore(
        useShallow((state) => ({
            nodes: state.nodes,
            edges: state.edges,
            onNodesChange: state.onNodesChange,
            onEdgesChange: state.onEdgesChange,
            onConnect: state.onConnect,
            setSelectedNodeId: state.setSelectedNodeId,
            addNode: state.addNode,
        }))
    );

    const { screenToFlowPosition } = useReactFlow();

    const handleNodesChange: OnNodesChange = useCallback(
        (changes) => {
            onNodesChange(changes);
            const selectionChange = changes.find(c => c.type === 'select');
            if (selectionChange && 'selected' in selectionChange) {
                setSelectedNodeId(selectionChange.selected ? selectionChange.id : null);
            }
        },
        [onNodesChange, setSelectedNodeId]
    );

    const handleEdgesChange: OnEdgesChange = useCallback(
        (changes) => {
            onEdgesChange(changes);
        },
        [onEdgesChange]
    );

    const handleConnect: OnConnect = useCallback(
        (params: Connection) => {
            onConnect(params);
        },
        [onConnect]
    );

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow') as NodeType;

            if (!type) return;

            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            addNode(type, position);
        },
        [screenToFlowPosition, addNode]
    );

    return (
        <div className="w-screen h-screen bg-gray-50 relative flex overflow-hidden">
            <NodePalette />
            <ValidationOverlay />
            <ExecutionLogPanel />
            <NodeSettingsPanel />
            <WorkflowToolbar />

            <div className="flex-1 h-full" onDragOver={onDragOver} onDrop={onDrop}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={handleNodesChange}
                    onEdgesChange={handleEdgesChange}
                    onConnect={handleConnect}
                    nodeTypes={nodeTypes}
                    onInit={(instance) => instance.fitView()}
                >
                    <Background color="#cbd5e1" gap={20} />
                    <Controls />
                </ReactFlow>
            </div>
        </div>
    );
};

/**
 * A React Flow canvas component for building workflows.
 */
export const WorkflowCanvas: React.FC = () => {
    return (
        <ReactFlowProvider>
            <WorkflowCanvasInner />
        </ReactFlowProvider>
    );
};
