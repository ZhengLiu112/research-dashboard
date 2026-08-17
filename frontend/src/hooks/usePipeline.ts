import { useCallback, useRef, useState } from "react";
import type { AgentEvent, AgentName, AgentState } from "../types";

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:8000/api/ws/run";

const AGENT_ORDER: AgentName[] = ["retriever", "reasoner", "critic"];

function emptyAgents(): Record<AgentName, AgentState> {
  return {
    retriever: { status: "idle", messages: [] },
    reasoner:  { status: "idle", messages: [] },
    critic:    { status: "idle", messages: [] },
  };
}

export function usePipeline() {
  const [agents, setAgents] = useState(emptyAgents);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [runId, setRunId] = useState<number | null>(null);
  const ws = useRef<WebSocket | null>(null);

  const submit = useCallback((query: string) => {
    if (ws.current) ws.current.close();
    setAgents(emptyAgents());
    setResult(null);
    setRunning(true);

    const socket = new WebSocket(WS_URL);
    ws.current = socket;

    socket.onopen = () => socket.send(JSON.stringify({ query }));

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data);

      if (data.error) {
        setRunning(false);
        return;
      }
      if (data.run_id) {
        setRunId(data.run_id);
        return;
      }
      if (data.done) {
        setResult(data.result ?? null);
        setRunning(false);
        return;
      }

      const event = data as AgentEvent;
      if (!AGENT_ORDER.includes(event.agent as AgentName)) return;

      setAgents((prev) => ({
        ...prev,
        [event.agent]: {
          status: event.status,
          messages: [...prev[event.agent as AgentName].messages, event.message],
        },
      }));
    };

    socket.onerror = () => setRunning(false);
    socket.onclose = () => setRunning(false);
  }, []);

  return { agents, running, result, runId, submit, agentOrder: AGENT_ORDER };
}
