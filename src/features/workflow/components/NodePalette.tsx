import React from 'react';
import { NodeType } from '../types';

/**
 * Palette of available node types that can be dragged onto the canvas.
 */
export const NodePalette: React.FC = () => {
    const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    const nodeItems = [
        { type: NodeType.TRIGGER, label: 'Trigger', color: 'bg-indigo-600', shadow: 'shadow-indigo-200' },
        { type: NodeType.ACTION, label: 'Action', color: 'bg-emerald-600', shadow: 'shadow-emerald-200' },
        { type: NodeType.CONDITION, label: 'Condition', color: 'bg-amber-500', shadow: 'shadow-amber-200' },
        { type: NodeType.OUTPUT, label: 'Visualizer', color: 'bg-slate-800', shadow: 'shadow-slate-200' },
    ];

    return (
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-3 p-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 w-48">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Components</div>
            <div className="flex flex-col gap-2">
                {nodeItems.map((item) => (
                    <div
                        key={item.type}
                        className={`flex items-center gap-3 p-3 ${item.color} text-white rounded-xl cursor-grab active:cursor-grabbing transition-all hover:scale-[1.02] hover:brightness-110 shadow-lg ${item.shadow} group`}
                        onDragStart={(event) => onDragStart(event, item.type as NodeType)}
                        draggable
                    >
                        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center border border-white/20">
                            {item.label[0]}
                        </div>
                        <span className="text-sm font-bold tracking-tight">{item.label}</span>
                    </div>
                ))}
            </div>

            <div className="h-px bg-gray-100 my-1" />

            <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic text-center">
                Drag and drop items onto the canvas
            </p>
        </div>
    );
};
