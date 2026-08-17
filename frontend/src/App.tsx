import { useState } from "react";
import { AgentCard } from "./components/AgentCard";
import { PipelineDAG } from "./components/PipelineDAG";
import { RunHistory } from "./components/RunHistory";
import { usePipeline } from "./hooks/usePipeline";

export default function App() {
  const { agents, running, result, submit, agentOrder } = usePipeline();
  const [query, setQuery] = useState("");
  const [historyKey, setHistoryKey] = useState(0);

  const handleSubmit = () => {
    const q = query.trim();
    if (!q || running) return;
    submit(q);
  };

  const handleDone = () => setHistoryKey((k) => k + 1);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Research Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Multi-agent pipeline: Retriever → Reasoner → Critic
          </p>
        </div>

        {/* Query input */}
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Enter a research question…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            disabled={running}
          />
          <button
            onClick={handleSubmit}
            disabled={running || !query.trim()}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white
                       hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {running ? "Running…" : "Run"}
          </button>
        </div>

        {/* Pipeline DAG */}
        <div className="rounded-xl border bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">
            Pipeline
          </h2>
          <PipelineDAG agents={agents} />
        </div>

        {/* Agent cards */}
        <div className="grid grid-cols-3 gap-3">
          {agentOrder.map((name) => (
            <AgentCard key={name} name={name} state={agents[name]} />
          ))}
        </div>

        {/* Result */}
        {result && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4" onLoad={handleDone}>
            <h2 className="text-sm font-semibold text-green-700 mb-1">Result</h2>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{result}</p>
          </div>
        )}

        {/* Run history */}
        <div className="rounded-xl border bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">
            History
          </h2>
          <RunHistory refreshKey={historyKey} />
        </div>

      </div>
    </div>
  );
}
