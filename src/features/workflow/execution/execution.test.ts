import { describe, it, expect } from 'vitest';
import { WorkflowEngine } from '../execution';
import { NodeType } from '../types';

describe('WorkflowEngine - Topological Sort', () => {
    it('should determine the correct execution order for a sequential graph', () => {
        const nodes: any[] = [
            { id: '1', data: { type: NodeType.TRIGGER } },
            { id: '2', data: { type: NodeType.ACTION } },
            { id: '3', data: { type: NodeType.END } },
        ];
        const edges: any[] = [
            { source: '1', target: '2' },
            { source: '2', target: '3' },
        ];

        const engine = new WorkflowEngine(nodes, edges);
        const order = engine.getExecutionOrder();

        expect(order).toEqual(['1', '2', '3']);
    });

    it('should handle parallel branches correctly', () => {
        const nodes: any[] = [
            { id: 'trigger', data: { type: NodeType.TRIGGER } },
            { id: 'branch1', data: { type: NodeType.ACTION } },
            { id: 'branch2', data: { type: NodeType.ACTION } },
            { id: 'merge', data: { type: NodeType.END } },
        ];
        // trigger -> branch1 -> merge
        // trigger -> branch2 -> merge
        const edges: any[] = [
            { source: 'trigger', target: 'branch1' },
            { source: 'trigger', target: 'branch2' },
            { source: 'branch1', target: 'merge' },
            { source: 'branch2', target: 'merge' },
        ];

        const engine = new WorkflowEngine(nodes, edges);
        const order = engine.getExecutionOrder();

        // Trigger must be first, Merge must be last
        expect(order[0]).toBe('trigger');
        expect(order[3]).toBe('merge');
        // branch1 and branch2 can be in any order in the middle
        expect(order).toContain('branch1');
        expect(order).toContain('branch2');
    });
});
