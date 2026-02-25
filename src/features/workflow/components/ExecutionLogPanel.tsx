import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useWorkflowStore } from '../store';

/**
 * Sidebar component to display the history of workflow execution.
 */
export const ExecutionLogPanel: React.FC = () => {
    const { executionLogs, isExecuting, resetExecution } = useWorkflowStore(
        useShallow((state) => ({
            executionLogs: state.executionLogs,
            isExecuting: state.isExecuting,
            resetExecution: state.resetExecution,
        }))
    );

    if (executionLogs.length === 0 && !isExecuting) return null;

    return (
        <div className="absolute bottom-24 left-6 z-10 w-72 bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[400px]">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Execution Logs</span>
                {executionLogs.length > 0 && !isExecuting && (
                    <button
                        onClick={resetExecution}
                        className="text-[10px] font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-widest"
                    >
                        Clear
                    </button>
                )}
            </div>

            <div className="p-2 overflow-y-auto flex flex-col-reverse gap-1">
                {isExecuting && (
                    <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center gap-3">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                        <span className="text-[11px] font-bold text-indigo-700">Workflow is running...</span>
                    </div>
                )}

                {executionLogs.map((log, idx) => (
                    <div
                        key={idx}
                        className={`p-3 rounded-xl border text-[11px] leading-relaxed transition-all animate-in slide-in-from-bottom-1 duration-300 ${log.status === 'success'
                            ? 'bg-emerald-50/30 border-emerald-100 text-emerald-800'
                            : 'bg-rose-50/30 border-rose-100 text-rose-800'
                            }`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className="font-black uppercase tracking-tighter opacity-50">Node: {log.nodeId.slice(0, 8)}</span>
                            <span className="text-[9px] opacity-40">{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                        </div>
                        <p className="font-medium">
                            {log.status === 'success' ? '✓ Execution complete' : `✕ Error: ${log.message}`}
                        </p>
                        {!!log.output && (
                            <div className="mt-1.5 p-1.5 bg-white/50 rounded-lg border border-gray-100 font-mono text-[9px] overflow-x-auto">
                                {JSON.stringify(log.output)}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
