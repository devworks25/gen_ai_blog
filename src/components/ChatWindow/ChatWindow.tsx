import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { getErrorMessage } from '../../services/apiClient';
import {
  decideAgentProposal,
  forgetOpenChat,
  sendAgentMessage,
  shouldOpenChat,
} from '../../services/chatAgentService';
import type { AgentAnswerInterface, AgentProposalInterface } from '../../types/chatAgent.types';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import { ChatSignIn } from './ChatSignIn';
import { ProposalCard } from './ProposalCard';
import { SafeMarkdown } from './SafeMarkdown';
import styles from './ChatWindow.module.scss';

const MESSAGE_MAX_LENGTH = 4000;

interface ChatEntryInterface {
  type: 'person' | 'agent' | 'success' | 'error';
  text: string;
}

interface ChatWindowProps {
  /** Null for a visitor, who can ask questions but not change anything. */
  accessToken: string | null;
  /** Called after the agent changed something, so that the page can show it. */
  onBlogChange: () => void;
}

/** The chat with the agent, in the corner of every page. It stays open between pages. */
export function ChatWindow({ accessToken, onBlogChange }: ChatWindowProps) {
  const [isOpen, setIsOpen] = useState(shouldOpenChat);
  const [entries, setEntries] = useState<ChatEntryInterface[]>([]);
  const [messageText, setMessageText] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [proposal, setProposal] = useState<AgentProposalInterface | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const messageField = useRef<HTMLTextAreaElement>(null);
  const endOfChat = useRef<HTMLDivElement>(null);

  // Only the first page after the sign-in opens the chat by itself.
  useEffect(forgetOpenChat, []);

  useEffect(() => {
    if (isOpen) {
      messageField.current?.focus();
    }
  }, [isOpen]);

  // Keep the newest message in view.
  useEffect(() => {
    endOfChat.current?.scrollIntoView({ block: 'nearest' });
  }, [entries, proposal, needsSignIn, isBusy, isOpen]);

  function addEntry(type: ChatEntryInterface['type'], text: string) {
    setEntries((current) => [...current, { type, text }]);
  }

  function showAnswer(answer: AgentAnswerInterface) {
    const { session_id, reply, proposal, outcome } = answer;
    setSessionId(session_id);
    setNeedsSignIn(answer.needs_sign_in);
    setProposal(proposal);
    if (outcome) {
      addEntry(outcome.is_successful ? 'success' : 'error', outcome.message);
      onBlogChange();
    }
    if (reply) {
      addEntry('agent', reply);
    }
  }

  /** Send one request, and show its answer or its error. Tells whether it worked. */
  async function waitForAnswer(request: Promise<AgentAnswerInterface>): Promise<boolean> {
    setIsBusy(true);
    try {
      showAnswer(await request);
      return true;
    } catch (error) {
      addEntry('error', getErrorMessage(error));
      return false;
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const text = messageText.trim();
    if (text === '' || isBusy) {
      return;
    }
    addEntry('person', text);
    setMessageText('');
    const isAnswered = await waitForAnswer(sendAgentMessage(text, sessionId, accessToken));
    if (!isAnswered) {
      // Give the text back, so that nobody has to type it again.
      setMessageText(text);
    }
  }

  async function handleDecision(isApproved: boolean) {
    if (!proposal || !sessionId || !accessToken) {
      return;
    }
    await waitForAnswer(decideAgentProposal(sessionId, proposal.id, isApproved, accessToken));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter starts a new line. While a Japanese or Chinese word is
    // being composed, Enter only finishes the word.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function startNewChat() {
    setEntries([]);
    setProposal(null);
    setNeedsSignIn(false);
    setSessionId(null);
    messageField.current?.focus();
  }

  if (!isOpen) {
    return (
      <button type="button" className={styles.openButton} onClick={() => setIsOpen(true)}>
        Ask the assistant
      </button>
    );
  }

  return (
    <section className={styles.window} aria-label="Assistant">
      <header className={styles.header}>
        <h2>Assistant</h2>
        <button type="button" disabled={isBusy} onClick={startNewChat}>
          New chat
        </button>
        <button type="button" onClick={() => setIsOpen(false)}>
          Close
        </button>
      </header>

      <div className={styles.entries} role="log">
        {entries.length === 0 && (
          <p className={styles.note}>
            {accessToken
              ? 'Ask me about our policies and posts. I can also write a post, add a comment or delete one of your own posts. I always ask before I change anything.'
              : 'Ask me about our policies and posts. You don’t need to sign in for that, only to write, comment or delete.'}
          </p>
        )}
        {entries.map((entry, index) =>
          entry.type === 'success' || entry.type === 'error' ? (
            <StatusMessage key={index} type={entry.type}>
              {entry.text}
            </StatusMessage>
          ) : (
            <div key={index} className={styles[entry.type]}>
              {entry.type === 'agent' ? <SafeMarkdown>{entry.text}</SafeMarkdown> : entry.text}
            </div>
          ),
        )}
        {proposal && (
          <ProposalCard proposal={proposal} isBusy={isBusy} onDecide={handleDecision} />
        )}
        {needsSignIn && !isBusy && <ChatSignIn />}
        {isBusy && <StatusMessage type="loading">Working on it…</StatusMessage>}
        <div ref={endOfChat} />
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label htmlFor="chat-message">Your message</label>
        <textarea
          id="chat-message"
          ref={messageField}
          rows={2}
          maxLength={MESSAGE_MAX_LENGTH}
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" disabled={isBusy}>
          Send
        </button>
      </form>
    </section>
  );
}
