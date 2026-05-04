/**
 * Shared types for the voice mode · used by both the client (orchestrator,
 * action executor) and the server (/api/voice-intent route). Keep in sync
 * with the JSON schema the LLM is asked to produce.
 */

export type IntentAction =
  | {
      type: "scroll";
      direction: "up" | "down" | "top" | "bottom";
      amount?: "small" | "page" | "section";
    }
  | { type: "click"; targetText: string }
  | { type: "navigate"; path: string }
  | { type: "open_lead_popup" }
  | { type: "answer"; text: string }
  | { type: "ask_name" }
  | { type: "noop" };

export interface IntentResponse {
  action: IntentAction;
  /** Short reply to speak back to the user. Empty string = silent. */
  speak: string;
  /** Whether the LLM detected user interest in the services. Used to time
   *  the lead-capture popup. */
  interestDetected?: boolean;
  /** Optional · pre-rendered audio URL for `speak` (only n8n path). */
  audioUrl?: string;
}

export interface IntentRequestBody {
  transcript: string;
  history?: { role: "user" | "assistant"; text: string }[];
  pathname?: string;
  visibleTargets?: string[];
  user?: { name?: string; email?: string; phone?: string };
  turnCount?: number;
}
