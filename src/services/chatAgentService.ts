// All requests of the chat window. They go to the AI agents in the fast_api_blog_mcp project,
// which read and change the blog only through its MCP tools. The web server passes them on.

import type { AgentAnswerInterface } from '../types/chatAgent.types';
import { sendJsonRequest } from './apiClient';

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
  accessToken: string | null,
): Promise<AgentAnswerInterface> {
  return sendJsonRequest('/agents/messages', {
    method: 'POST',
    body: { text, session_id: sessionId },
    accessToken: accessToken ?? undefined,
  });
}

/** Approve or cancel the change that the agent proposed. */
export function decideAgentProposal(
  sessionId: string,
  proposalId: string,
  isApproved: boolean,
  accessToken: string,
): Promise<AgentAnswerInterface> {
  return sendJsonRequest('/agents/decision', {
    method: 'POST',
    body: { session_id: sessionId, proposal_id: proposalId, is_approved: isApproved },
    accessToken,
  });
}
