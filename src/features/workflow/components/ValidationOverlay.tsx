import React, { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useWorkflowStore } from '../store';

/**
 * Overlay component to display workflow validation errors and warnings.
 */
export const ValidationOverlay: React.FC = () => {
    const { validationErrors } = useWorkflowStore(
        useShallow((state) => ({
            validationErrors: state.validationErrors,
        }))
    );

    const [isExpanded, setIsExpanded] = useState(false);

    const errorCount = validationErrors.filter(e => e.severity === 'error').length;
    const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

    return (
        <div className="absolute top-6 right-6 z-[100] flex flex-col items-end gap-3 pointer-events-none">
            {/* Summary Badge */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`pointer-events-auto flex items-center gap-3 px-5 py-2.5 rounded-full shadow-2xl border transition-all active:scale-95 ${validationErrors.length === 0
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : errorCount > 0
                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                            : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}
            >
                <div className={`w-2.5 h-2.5 rounded-full ${validationErrors.length === 0
                        ? 'bg-emerald-500'
                        : errorCount > 0
                            ? 'bg-rose-500 animate-pulse'
                            : 'bg-amber-500'
                    }`} />
                <span className="text-xs font-black uppercase tracking-[0.1em]">
                    {validationErrors.length === 0
                        ? 'System Valid'
                        : errorCount > 0
                            ? `${errorCount} Critical Errors`
                            : `${warningCount} Warnings`
                    }
                </span>
                {validationErrors.length > 0 && (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 opacity-50 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                )}
            </button>

            {/* Error List */}
            {isExpanded && (
                <div className="pointer-events-auto w-80 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Validation Report</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto p-2 flex flex-col gap-1">
                        {validationErrors.map((error, idx) => (
                            <div
                                key={idx}
                                className={`p-3 rounded-xl border text-xs flex gap-3 ${error.severity === 'error'
                                    ? 'bg-rose-50/50 border-rose-100 text-rose-800'
                                    : 'bg-amber-50/50 border-amber-100 text-amber-800'
                                    }`}
                            >
                                <div className="mt-0.5">
                                    {error.severity === 'error' ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-rose-500" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="font-semibold leading-relaxed">{error.message}</p>
                                    {error.nodeId && (
                                        <span className="text-[9px] font-bold uppercase opacity-60">Node: {error.nodeId}</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
