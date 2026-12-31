// These interfaces match the JSON of the FastAPI backend.

/** A change that happens only after the person approves it. */
export interface AgentProposalInterface {
  id: string;
  action: 'create_post' | 'add_comment' | 'delete_post';
  /** The title of the new post, or of the post to comment on or delete. */
  post_title: string;
  /** The new post in Markdown, or the comment. Empty when a post is deleted. */
  text: string;
  summary: string;
  tags: string[];
}

/** What really happened after an approval. It comes from the program, not from the AI. */
export interface AgentOutcomeInterface {
  is_successful: boolean;
  message: string;
}

export interface AgentAnswerInterface {
  /** Belongs to the conversation. We send it with the next message. */
  session_id: string;
  reply: string;
  proposal: AgentProposalInterface | null;
  outcome: AgentOutcomeInterface | null;
  /** A visitor asked for a change, which needs a sign-in. */
  needs_sign_in: boolean;
}
