export type AgentName = "retriever" | "reasoner" | "critic";
export type AgentStatus = "idle" | "running" | "done" | "failed";

export interface AgentEvent {
  agent: AgentName;
  status: "running" | "done" | "failed";
  message: string;
}

export interface AgentState {
  status: AgentStatus;
  messages: string[];
}

export interface Run {
  id: number;
  query: string;
  status: "pending" | "running" | "done" | "failed";
  created_at: string;
  confidence: number | null;
}

export interface RunEvent {
  agent: string;
  status: string;
  message: string;
  ts: string;
}
