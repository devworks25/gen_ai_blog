// All requests of the chat window. The backend's agent does the work, and it reads and
// changes the blog only through the MCP gateway.

import type { AgentAnswerInterface } from '../types/chatAgent.types';
import { sendApiRequest } from './apiClient';

const OPEN_CHAT_KEY = 'blog-open-chat';

/** Signing in leaves the website. This remembers to open the chat again afterwards. */
export function rememberOpenChat(): void {
  sessionStorage.setItem(OPEN_CHAT_KEY, 'true');
}

export function shouldOpenChat(): boolean {
  return sessionStorage.getItem(OPEN_CHAT_KEY) !== null;
}

export function forgetOpenChat(): void {
  sessionStorage.removeItem(OPEN_CHAT_KEY);
}

export function sendAgentMessage(
  text: string,
  sessionId: string | null,
  accessToken: string,
): Promise<AgentAnswerInterface> {
  return sendApiRequest('/chat-agent/messages', {
    method: 'POST',
    body: { text, session_id: sessionId },
    accessToken,
  });
}

/** Approve or cancel the change that the agent proposed. */
export function decideAgentProposal(
  sessionId: string,
  proposalId: string,
  isApproved: boolean,
  accessToken: string,
): Promise<AgentAnswerInterface> {
  return sendApiRequest('/chat-agent/decision', {
    method: 'POST',
    body: { session_id: sessionId, proposal_id: proposalId, is_approved: isApproved },
    accessToken,
  });
}
