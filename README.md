# 🚀 Professional Visual Workflow Builder

A high-performance, enterprise-grade visual workflow automation builder built with **React**, **TypeScript**, and **Zustand**. This application allows users to design, validate, and simulate complex graph-based workflows with a focus on UX and architecture.

## ✨ Key Features

-   **Interactive Canvas**: Drag-and-drop nodes, create directional edges, and manage complex graphs using [React Flow](https://reactflow.dev/).
-   **Execution Simulation**: real-time simulation engine using **Topological Sorting (Kahn's Algorithm)** to ensure mathematically correct execution order.
-   **Validation Engine**: Real-time detection of cyclic dependencies, missing triggers, and configuration errors.
-   **Advanced State Management**: Custom Zustand store implementing the **Memento Pattern** for unlimited Undo/Redo history.
-   **Smart Widgets**: Inline interactive controls (Color Pickers, Range Sliders, Radio Buttons) with real-time data binding.
-   **Persistence**: Auto-save to LocalStorage and full JSON Import/Export capabilities.
-   **Dark Mode**: Native system-aware dark theme with seamless transitions.
-   **Output Visualizer**: A 3D-styled preview node that demonstrates the real-world application of workflow parameters.

## 🛠 Tech Stack

-   **Frontend**: React 18, Vite
-   **State**: Zustand + Immer
-   **Styling**: Tailwind CSS
-   **Graph Utilities**: React Flow, UUID
-   **Type Safety**: TypeScript (Strict Mode)

## 📦 Getting Started

### Prerequisites
-   Node.js (v16 or higher)
-   npm or yarn

### Installation
1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/workflow-builder.git
    cd workflow-builder
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

## 📐 Project Structure

```text
src/
├── features/
│   └── workflow/           # Main workflow feature module
│       ├── components/     # UI Components (Canvas, Toolbar, Sidebar)
│       ├── execution/      # Topological Sorting & Execution Engine
│       ├── store/          # Zustand State Management
│       ├── types/          # TypeScript Interfaces
│       └── validation/     # Cycle Detection & Graph Validation logic
├── index.css               # Global styles & Theme tokens
└── main.tsx                # Application Entry Point
```

## 🧪 Testing
Unit tests focus on the core graph logic and validation engine.
```bash
npm test
```
