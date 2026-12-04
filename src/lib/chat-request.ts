import type { ChatMessage } from "./chat-llm";

/**
 * Reads and bounds a chat request body, for both the customer and the admin
 * chat routes. The browser sends the whole conversation each turn, so this is
 * untrusted input: only the two known roles get through, each message is cut
 * to a sane length, and only the latest turns are kept, so nobody can stuff a
 * huge history into the prompt.
 */

const MAX_TURNS = 20;
const MAX_MESSAGE_CHARS = 1500;

export type ChatRequest = { messages: ChatMessage[] } | { error: string };

export async function readChatRequest(req: Request): Promise<ChatRequest> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: "Invalid request." };
  }

  const raw = (body as { messages?: unknown })?.messages;
  const messages = (Array.isArray(raw) ? raw : [])
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        (m.role === "user" || m.role === "model") &&
        typeof m.text === "string" &&
        m.text.trim() !== "",
    )
    .map((m) => ({ role: m.role, text: m.text.slice(0, MAX_MESSAGE_CHARS) }))
    .slice(-MAX_TURNS);

  // Gemini rejects a history that opens on the model's turn, which trimming
  // to the latest turns can leave behind.
  while (messages[0]?.role === "model") messages.shift();

  // Both providers expect the conversation to end on the person's turn.
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return { error: "Say something first." };
  }
  return { messages };
}
