---
name: changing-chat-window
description: Changes the look and behavior of the chat window in genai_blog_ui, including the cards that ask a person to approve a change. Use when the user asks about the chat button, its texts, buttons or layout, or when the agents get a new action that needs approval. For what the AI says or does, use changing-chat-agents instead.
---

# Change the chat window

Follow the rules in the `following-website-rules` skill. The code is in `src/components/ChatWindow/`:

| File | Task |
|---|---|
| `ChatWindow.tsx` | The conversation and the message field |
| `ProposalCard.tsx` | Shows a change with buttons to approve or cancel it |
| `ChatSignIn.tsx` | The login button for visitors who want to change something |
| `SafeMarkdown.tsx` | Shows the AI's text without loading pictures |

Requests are in `src/services/chatAgentService.ts`. They go only to `/agents`, never to the blog API.

## Support a new action of the agents

The agents need it first, see the `changing-chat-agents` skill in `genai_blog_mcp`. Then:

1. Add the action to `src/types/chatAgent.types.ts`.
2. Add its question and button text to `PROPOSAL_TEXTS` in `ProposalCard.tsx`.
3. Make sure that the card shows everything that will be sent, so that people know what they approve.

## Keep these as they are

- Nothing changes before the person presses the button.
- The success or error message comes from `outcome`, which the program writes, not from the AI's text.
- Another login starts a new chat, so nobody sees an old conversation.

Try it signed out, as a user and as a post moderator.
