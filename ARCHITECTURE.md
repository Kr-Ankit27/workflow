# System Architecture Documentation

This document outlines the architectural decisions and design patterns used in the Visual Workflow Builder.

## 1. Architectural Philosophy

The application follows a **Domain-Driven, Feature-Based** structure. By encapsulating all workflow logic within the `features/workflow` directory, we ensure high maintainability and prevent "spaghetti code."

### Separation of Concerns
1.  **UI Layer**: Custom React components using React Flow for visualization.
2.  **State Layer**: A centralized Zustand store managing graph data, selection, and history.
3.  **Persistence Layer**: LocalStorage repository for auto-saving drafts.
4.  **Logic Layer**: Execution engine and Validation engine (pure JS/TS functions).

## 2. Key Design Patterns

### Memento Pattern (Undo/Redo)
To manage state history, the store maintains `past` and `future` arrays. Every meaningful mutation creates a "snapshot" of the node/edge structure, allowing for unlimited step-by-step traversal.

### Kahn’s Algorithm (Topological Sort)
The simulation doesn't execute nodes randomly. It computes an `in-degree` map of the entire graph and determines the mathematically correct order of operations, ensuring that parent steps always complete before children.

### Observer Pattern
The `OutputVisualizer` node acts as a subscriber to the global state. Whenever a widget (like a slider or color picker) is updated in any other node, the visualizer instantly re-renders to reflect the new state.

## 3. Data Flow

1.  **User Input**: User drags a node or adjusts a slider.
2.  **Action**: The `updateNodeData` action is dispatched to Zimmer/Zustand.
3.  **Validation**: A validation pass is automatically triggered to check for cycles.
4.  **Persistence**: The state is serialized and saved to LocalStorage.
5.  **UI Sync**: React-Flow re-renders the edges and nodes with updated state.

## 4. Performance Optimization

-   **Memoization**: All custom nodes are wrapped in `React.memo` to prevent unnecessary re-renders when the canvas pans/zooms.
-   **Shallow Selectors**: The store uses `useShallow` to ensure components only re-render when their specific slice of state changes.
-   **CSS Variables**: Real-time theme switching is handled via CSS variables to avoid costly JavaScript-driven style recalculations.
