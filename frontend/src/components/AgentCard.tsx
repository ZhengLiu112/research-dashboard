import type { AgentName, AgentState } from "../types";

const LABELS: Record<AgentName, string> = {
  retriever: "Retriever",
  reasoner:  "Reasoner",
  critic:    "Critic",
};

const ICONS: Record<AgentName, string> = {
  retriever: "🔍",
  reasoner:  "🧠",
  critic:    "✅",
};

const STATUS_RING: Record<string, string> = {
  idle:    "ring-gray-200",
  running: "ring-blue-400 animate-pulse",
  done:    "ring-green-400",
  failed:  "ring-red-400",
};

const STATUS_DOT: Record<string, string> = {
  idle:    "bg-gray-300",
  running: "bg-blue-400",
  done:    "bg-green-400",
  failed:  "bg-red-400",
};

interface Props {
  name: AgentName;
  state: AgentState;
}

export function AgentCard({ name, state }: Props) {
  return (
    <div className={`rounded-xl border bg-white p-4 ring-2 transition-all ${STATUS_RING[state.status]}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{ICONS[name]}</span>
        <span className="font-semibold text-gray-700">{LABELS[name]}</span>
        <span className={`ml-auto h-2.5 w-2.5 rounded-full ${STATUS_DOT[state.status]}`} />
      </div>
      <div className="space-y-1 min-h-[2.5rem]">
        {state.messages.map((msg, i) => (
          <p key={i} className="text-sm text-gray-600 leading-snug">{msg}</p>
        ))}
        {state.status === "idle" && (
          <p className="text-sm text-gray-300 italic">Waiting…</p>
        )}
      </div>
    </div>
  );
}
