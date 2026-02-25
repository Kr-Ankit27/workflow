import React from 'react';
import { useWorkflowStore } from '../store';

/**
 * Settings panel that appears when a node is selected.
 * Allows editing node properties like label.
 */
export const NodeSettingsPanel: React.FC = () => {
    const { nodes, selectedNodeId, updateNodeData, setSelectedNodeId, deleteNode } = useWorkflowStore();

    const selectedNode = nodes.find(n => n.id === selectedNodeId);

    if (!selectedNode) return null;

    return (
        <div className="absolute top-4 right-4 z-10 w-80 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-gray-200 overflow-hidden transform transition-all flex flex-col max-h-[calc(100vh-2rem)]">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    Node Settings
                </h3>
                <button
                    onClick={() => setSelectedNodeId(null)}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
                <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Node Type</label>
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 capitalize border border-gray-200">
                        {selectedNode.type}
                    </div>
                </div>

                <div className="mb-4">
                    <label htmlFor="nodeLabel" className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Label</label>
                    <input
                        id="nodeLabel"
                        type="text"
                        value={selectedNode.data.label}
                        onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm"
                        placeholder="Enter node label"
                    />
                </div>

                {/* --- CONTEXT SPECIFIC SETTINGS --- */}

                {selectedNode.type === 'TRIGGER' && (
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Trigger Type</label>
                        <select
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                            value={(selectedNode.data.config?.triggerType as string) || 'manual'}
                            onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, triggerType: e.target.value } })}
                        >
                            <option value="manual">Manual Execution</option>
                            <option value="schedule">Cron / Schedule</option>
                            <option value="webhook">Webhook Listener</option>
                        </select>
                    </div>
                )}

                {/* Action settings removed from side panel - handled on-canvas */}

                {selectedNode.type === 'CONDITION' && (
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Geometry Type</label>
                        <div className="grid grid-cols-2 gap-2">
                            {['Cube', 'Sphere', 'Cylinder', 'Pyramid'].map(shape => (
                                <button
                                    key={shape}
                                    onClick={() => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, shapeType: shape } })}
                                    className={`px-3 py-2 rounded-lg border text-xs font-bold transition-all ${(selectedNode.data.config?.shapeType as string || 'Cube') === shape
                                        ? 'bg-amber-500 text-white border-amber-600 shadow-md'
                                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    {shape}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {selectedNode.type === 'OUTPUT' && (
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Viewport Settings</label>
                        <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-indigo-700 font-medium">Show Grid</span>
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded text-indigo-600"
                                    checked={(selectedNode.data.config?.showGrid as boolean) ?? true}
                                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, showGrid: e.target.checked } })}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-indigo-700 font-medium">Auto-Rotate</span>
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded text-indigo-600"
                                    checked={(selectedNode.data.config?.autoRotate as boolean) ?? false}
                                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, autoRotate: e.target.checked } })}
                                />
                            </div>
                            <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-indigo-400 font-black uppercase">Perspective</span>
                                    <span className="text-[10px] font-mono text-indigo-600">{(selectedNode.data.config?.perspective as number) || 800}px</span>
                                </div>
                                <input
                                    type="range"
                                    min="200"
                                    max="2000"
                                    step="100"
                                    className="w-full h-1.5 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    value={(selectedNode.data.config?.perspective as number) || 800}
                                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, perspective: parseInt(e.target.value) } })}
                                />
                            </div>
                            <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-indigo-400 font-black uppercase">Camera Tilt</span>
                                    <span className="text-[10px] font-mono text-indigo-600">{(selectedNode.data.config?.tilt as number) || 45}°</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="90"
                                    className="w-full h-1.5 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    value={(selectedNode.data.config?.tilt as number) || 45}
                                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, tilt: parseInt(e.target.value) } })}
                                />
                            </div>
                        </div>
                    </div>
                )}

                <div className="mb-4">
                    <label htmlFor="nodeDescription" className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
                    <textarea
                        id="nodeDescription"
                        value={selectedNode.data.description || ''}
                        onChange={(e) => updateNodeData(selectedNode.id, { description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm"
                        placeholder="Optional description"
                    />
                </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-200">
                <button
                    onClick={() => deleteNode(selectedNode.id)}
                    className="w-full px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-black uppercase tracking-widest rounded-xl border border-rose-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Delete Node
                </button>
            </div>
        </div>
    );
};
