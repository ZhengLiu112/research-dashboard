import type { AgentName, AgentState } from "../types";

const NODES: { id: AgentName; x: number; y: number; label: string }[] = [
  { id: "retriever", x: 80,  y: 60, label: "Retriever" },
  { id: "reasoner",  x: 240, y: 60, label: "Reasoner"  },
  { id: "critic",    x: 400, y: 60, label: "Critic"    },
];

const EDGES = [
  { from: "retriever", to: "reasoner" },
  { from: "reasoner",  to: "critic"   },
];

const FILL: Record<string, string> = {
  idle:    "#e5e7eb",
  running: "#93c5fd",
  done:    "#86efac",
  failed:  "#fca5a5",
};

const STROKE: Record<string, string> = {
  idle:    "#9ca3af",
  running: "#3b82f6",
  done:    "#22c55e",
  failed:  "#ef4444",
};

interface Props {
  agents: Record<AgentName, AgentState>;
}

export function PipelineDAG({ agents }: Props) {
  return (
    <svg viewBox="0 0 480 120" className="w-full" aria-label="Agent pipeline diagram">
      {EDGES.map(({ from, to }) => {
        const a = NODES.find((n) => n.id === from)!;
        const b = NODES.find((n) => n.id === to)!;
        const active = agents[from as AgentName].status === "done";
        return (
          <line
            key={`${from}-${to}`}
            x1={a.x + 40} y1={a.y}
            x2={b.x - 40} y2={b.y}
            stroke={active ? "#22c55e" : "#d1d5db"}
            strokeWidth={active ? 2.5 : 1.5}
            strokeDasharray={active ? undefined : "4 3"}
          />
        );
      })}
      {NODES.map(({ id, x, y, label }) => {
        const state = agents[id];
        return (
          <g key={id}>
            <circle
              cx={x} cy={y} r={38}
              fill={FILL[state.status]}
              stroke={STROKE[state.status]}
              strokeWidth={2}
            />
            <text x={x} y={y - 6} textAnchor="middle"
                  className="text-xs font-medium" fontSize={11} fill="#374151">
              {label}
            </text>
            <text x={x} y={y + 9} textAnchor="middle"
                  fontSize={9} fill="#6b7280">
              {state.status}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
