import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { NodeType } from '../types';
import type { WorkflowNodeData } from '../types';
import { useWorkflowStore } from '../store';

/**
 * Clean, standard node wrapper with visible handles.
 */
const NodeWrapper: React.FC<{
    id: string;
    children: React.ReactNode;
    selected?: boolean;
    type: NodeType;
    label: string;
    status?: string;
}> = ({ id, children, selected, type, label, status }) => {
    const updateNodeData = useWorkflowStore((state) => state.updateNodeData);

    const getTypeStyles = () => {
        switch (type) {
            case NodeType.TRIGGER: return 'border-indigo-500 bg-indigo-50';
            case NodeType.ACTION: return 'border-emerald-500 bg-emerald-50';
            case NodeType.CONDITION: return 'border-amber-500 bg-amber-50';
            default: return 'border-gray-400 bg-gray-50';
        }
    };

    return (
        <div className={`min-w-[200px] bg-white border-2 rounded-lg shadow-lg transition-all ${selected ? 'ring-2 ring-blue-400 scale-[1.02]' : ''} ${getTypeStyles().split(' ')[0]}`}>
            <div className={`px-3 py-1.5 border-b-2 font-bold text-[10px] uppercase tracking-wider flex justify-between items-center ${getTypeStyles().split(' ')[1]} ${getTypeStyles().split(' ')[0]}`}>
                <span>{type}</span>
                {status && (
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black ${status === 'success' ? 'bg-emerald-500 text-white' :
                        status === 'running' ? 'bg-blue-500 text-white animate-pulse' :
                            status === 'error' ? 'bg-rose-500 text-white' : 'bg-gray-200 text-gray-600'
                        }`}>
                        {status.toUpperCase()}
                    </span>
                )}
            </div>
            <div className="p-3">
                <input
                    className="w-full bg-transparent text-sm font-bold text-gray-800 focus:outline-none mb-2 nodrag nopan"
                    value={label}
                    onChange={(e) => updateNodeData(id, { label: e.target.value })}
                    onPointerDown={(e) => e.stopPropagation()}
                />
                <div className="space-y-3">
                    {children}
                </div>
            </div>
        </div>
    );
};

// Larger, more visible handles
const CustomHandle = ({ type, position, id, style, className }: any) => (
    <Handle
        type={type}
        position={position}
        id={id}
        style={{
            width: 12,
            height: 12,
            background: '#fff',
            border: '3px solid currentColor',
            ...style
        }}
        className={`hover:scale-125 transition-transform !z-50 ${className}`}
    />
);

export const TriggerNode = memo(({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
    const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
    return (
        <NodeWrapper id={id} type={NodeType.TRIGGER} label={data.label} selected={selected} status={data.status}>
            <div className="nodrag nopan">
                <select
                    className="w-full p-1.5 bg-gray-50 border border-gray-200 rounded text-xs outline-none"
                    value={(data.config?.triggerType as string) || 'manual'}
                    onChange={(e) => updateNodeData(id, { config: { ...data.config, triggerType: e.target.value } })}
                    onPointerDown={(e) => e.stopPropagation()}
                >
                    <option value="manual">Manual</option>
                    <option value="schedule">Schedule</option>
                    <option value="webhook">Webhook</option>
                </select>
            </div>
            <CustomHandle type="source" position={Position.Bottom} className="text-indigo-500" />
        </NodeWrapper>
    );
});

export const ActionNode = memo(({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
    const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
    const lowerLabel = data.label.toLowerCase();

    return (
        <NodeWrapper id={id} type={NodeType.ACTION} label={data.label} selected={selected} status={data.status}>
            <CustomHandle type="target" position={Position.Top} className="text-emerald-500" />

            <div className="nodrag nopan">
                {lowerLabel.includes('color') ? (
                    <input
                        type="color"
                        className="w-full h-8 cursor-pointer rounded border-0 p-0"
                        value={(data.config?.color as string) || '#6366f1'}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, color: e.target.value } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : lowerLabel.includes('zoom') || lowerLabel.includes('level') || lowerLabel.includes('size') ? (
                    <input
                        type="range"
                        className="w-full accent-emerald-500"
                        value={(data.config?.level as number) || 50}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, level: parseInt(e.target.value) } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : lowerLabel.includes('rotate') || lowerLabel.includes('spin') ? (
                    <input
                        type="range"
                        min="0"
                        max="360"
                        className="w-full accent-amber-500"
                        value={(data.config?.rotation as number) || 0}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, rotation: parseInt(e.target.value) } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : lowerLabel.includes('opacity') || lowerLabel.includes('alpha') ? (
                    <input
                        type="range"
                        min="0"
                        max="100"
                        className="w-full accent-slate-400"
                        value={(data.config?.opacity as number) ?? 100}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, opacity: parseInt(e.target.value) } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : lowerLabel.includes('wireframe') || lowerLabel.includes('grid') ? (
                    <label className="flex items-center justify-between cursor-pointer py-1 px-2 bg-gray-100 rounded">
                        <span className="text-[10px] font-bold text-gray-600">WIREFRAME</span>
                        <input
                            type="checkbox"
                            className="w-4 h-4"
                            checked={(data.config?.wireframe as boolean) || false}
                            onChange={(e) => updateNodeData(id, { config: { ...data.config, wireframe: e.target.checked } })}
                            onPointerDown={(e) => e.stopPropagation()}
                        />
                    </label>
                ) : lowerLabel.includes('move') || lowerLabel.includes('height') || lowerLabel.includes('y') ? (
                    <input
                        type="range"
                        min="-50"
                        max="50"
                        className="w-full accent-sky-500"
                        value={(data.config?.yOffset as number) || 0}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, yOffset: parseInt(e.target.value) } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : lowerLabel.includes('glow') || lowerLabel.includes('neon') ? (
                    <input
                        type="range"
                        min="0"
                        max="100"
                        className="w-full accent-fuchsia-500"
                        value={(data.config?.glow as number) || 0}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, glow: parseInt(e.target.value) } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : lowerLabel.includes('blur') || lowerLabel.includes('glass') ? (
                    <input
                        type="range"
                        min="0"
                        max="20"
                        className="w-full accent-blue-300"
                        value={(data.config?.blur as number) || 0}
                        onChange={(e) => updateNodeData(id, { config: { ...data.config, blur: parseInt(e.target.value) } })}
                        onPointerDown={(e) => e.stopPropagation()}
                    />
                ) : (
                    <div className="text-[10px] text-gray-500 italic text-center">Standard Action</div>
                )}
            </div>

            <CustomHandle type="source" position={Position.Bottom} className="text-emerald-500" />
        </NodeWrapper>
    );
});

export const ConditionNode = memo(({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
    const updateNodeData = useWorkflowStore((state) => state.updateNodeData);

    return (
        <NodeWrapper id={id} type={NodeType.CONDITION} label={data.label} selected={selected} status={data.status}>
            <CustomHandle type="target" position={Position.Top} className="text-amber-500" />

            <div className="grid grid-cols-2 gap-1 nodrag nopan">
                {['Cube', 'Sphere', 'Cylinder', 'Pyramid'].map(opt => (
                    <button
                        key={opt}
                        onClick={(e) => {
                            e.stopPropagation();
                            updateNodeData(id, { config: { ...data.config, shapeType: opt } });
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        className={`py-1 rounded border text-[8px] font-bold transition-all ${(data.config?.shapeType as string || 'Cube') === opt
                            ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                            }`}
                    >
                        {opt}
                    </button>
                ))}
            </div>

            {/* Target Handles */}
            <CustomHandle type="target" position={Position.Top} className="text-amber-500" />
            <CustomHandle type="target" position={Position.Left} id="target-left" style={{ top: '60%' }} className="text-rose-500" />
            <CustomHandle type="target" position={Position.Right} id="target-right" style={{ top: '60%' }} className="text-emerald-500" />

            <div className="flex justify-between mt-4 px-1">
                <CustomHandle type="source" position={Position.Left} id="false" style={{ top: '85%' }} className="text-rose-500" />
                <CustomHandle type="source" position={Position.Right} id="true" style={{ top: '85%' }} className="text-emerald-500" />
            </div>

            {/* Bottom Output Handle */}
            <CustomHandle type="source" position={Position.Bottom} className="text-amber-500" />
        </NodeWrapper>
    );
});

export const OutputNode = memo(({ id, selected, data }: NodeProps<WorkflowNodeData>) => {
    const nodes = useWorkflowStore((state) => state.nodes);
    const edges = useWorkflowStore((state) => state.edges);

    // Find all nodes that are upstream of this node
    const getUpstreamNodes = (targetId: string, visited = new Set<string>()): any[] => {
        if (visited.has(targetId)) return [];
        visited.add(targetId);

        const parentEdges = edges.filter(e => e.target === targetId);
        const parentNodes = parentEdges.map(e => nodes.find(n => n.id === e.source)).filter(Boolean);

        let allUpstream = [...parentNodes];
        parentNodes.forEach(node => {
            allUpstream = [...allUpstream, ...getUpstreamNodes(node!.id, visited)];
        });

        return allUpstream;
    };

    const upstreamNodes = getUpstreamNodes(id);
    const isConnected = upstreamNodes.length > 0;

    // Extract configurations from CONNECTED upstream nodes only
    const colorNode = upstreamNodes.find(n => n.data.config?.color);
    const zoomNode = upstreamNodes.find(n => n.data.config?.level);
    const conditionNode = upstreamNodes.find(n => n.data.config?.shapeType);
    const rotationNode = upstreamNodes.find(n => n.data.config?.rotation !== undefined);
    const opacityNode = upstreamNodes.find(n => n.data.config?.opacity !== undefined);
    const wireframeNode = upstreamNodes.find(n => n.data.config?.wireframe !== undefined);
    const positionNode = upstreamNodes.find(n => n.data.config?.yOffset !== undefined);
    const glowNode = upstreamNodes.find(n => n.data.config?.glow !== undefined);
    const blurNode = upstreamNodes.find(n => n.data.config?.blur !== undefined);

    const activeColor = (colorNode?.data.config?.color as string) || '#6366f1';
    const activeZoom = ((zoomNode?.data.config?.level as number) || 50) / 100 + 0.5;
    const activeShape = (conditionNode?.data.config?.shapeType as string) || 'Cube';
    const activeRotation = (rotationNode?.data.config?.rotation as number) || 0;
    const activeOpacity = ((opacityNode?.data.config?.opacity as number) ?? 100) / 100;
    const isWireframe = (wireframeNode?.data.config?.wireframe as boolean) || false;
    const yOffset = (positionNode?.data.config?.yOffset as number) || 0;
    const activeGlow = (glowNode?.data.config?.glow as number) || 0;
    const activeBlur = (blurNode?.data.config?.blur as number) || 0;

    const showGrid = (data.config?.showGrid as boolean) ?? true;
    const autoRotate = (data.config?.autoRotate as boolean) ?? false;
    const perspective = (data.config?.perspective as number) || 800;
    const tilt = (data.config?.tilt as number) || 45;

    const renderShape = () => {
        if (!isConnected) {
            return (
                <div className="flex flex-col items-center opacity-30 animate-pulse">
                    <div className="w-16 h-16 border-4 border-dashed border-slate-500 rounded-xl mb-2" />
                    <span className="text-[10px] font-bold text-slate-500">AWAITING INPUT...</span>
                </div>
            );
        }

        const commonStyles: React.CSSProperties = {
            width: '80px',
            height: '80px',
            backgroundColor: isWireframe ? 'transparent' : activeColor,
            opacity: activeOpacity,
            transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transform: `scale(${activeZoom}) translateY(${yOffset}px) rotateX(${tilt}deg) rotateZ(${45 + activeRotation}deg) ${autoRotate ? 'rotateZ(calc(45deg + 1turn))' : ''}`,
            boxShadow: isWireframe ? 'none' : `0 ${20 + activeGlow / 2}px ${50 + activeGlow}px -10px ${activeColor}80`,
            border: isWireframe ? `3px dashed ${activeColor}` : '2px solid rgba(255,255,255,0.3)',
            filter: activeBlur > 0 ? `blur(${activeBlur}px)` : 'none',
        };

        if (activeShape === 'Sphere') {
            return <div style={{ ...commonStyles, borderRadius: '50%' }} />;
        }

        if (activeShape === 'Cylinder') {
            return (
                <div className="relative" style={{ ...commonStyles, height: '100px', borderRadius: '40px / 20px' }}>
                    <div className="absolute top-0 left-0 right-0 h-10 rounded-[50%] bg-white/20 border-b border-white/10" />
                </div>
            );
        }

        if (activeShape === 'Pyramid') {
            return (
                <div
                    style={{
                        ...commonStyles,
                        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                        background: `linear-gradient(45deg, ${activeColor}, #fff2)`,
                    }}
                />
            );
        }

        // Default Cube
        return <div style={{ ...commonStyles, borderRadius: '8px' }} />;
    };

    return (
        <div className={`min-w-[280px] bg-slate-900 border-2 rounded-2xl shadow-2xl overflow-hidden transition-all ${selected ? 'ring-4 ring-indigo-500/30 border-indigo-500' : 'border-slate-700'}`}>
            <div className="px-4 py-2 border-b border-slate-700 bg-slate-800 flex justify-between items-center">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">LIVE VIEWPORT</span>
                <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </div>
            </div>

            <div
                className="h-64 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 to-slate-950 flex items-center justify-center relative overflow-hidden group"
                style={{ perspective: `${perspective}px` } as React.CSSProperties}
            >
                {/* Visualizer Grid */}
                {showGrid && (
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#475569 1px, transparent 1px), linear-gradient(90deg, #475569 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                )}

                {/* The Object Rendering */}
                <div className={`${autoRotate ? 'animate-[spin_10s_linear_infinite]' : ''}`}>
                    {renderShape()}
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">RENDER DATA</span>
                        {isConnected ? (
                            <span className="text-[10px] font-mono text-indigo-300">{activeShape} @ {Math.round(activeZoom * 100)}%</span>
                        ) : (
                            <span className="text-[10px] font-mono text-rose-400/50 italic underline decoration-dotted">Disconnected</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="p-4 bg-slate-800/50 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        {isConnected ? 'System Online' : 'Signal Lost'}
                    </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">
                    {isConnected
                        ? 'Receiving upstream parameters. Rendering final 3D state.'
                        : 'Connect an action or condition node to begin visualization.'}
                </p>
            </div>

            <CustomHandle type="target" position={Position.Top} className="text-slate-500" />
        </div>
    );
});
