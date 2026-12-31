import type { AgentProposalInterface } from '../../types/chatAgent.types';
import { SafeMarkdown } from './SafeMarkdown';
import styles from './ChatWindow.module.scss';

const PROPOSAL_TEXTS = {
  create_post: { question: 'Save this post?', approve: 'Save post' },
  add_comment: { question: 'Send this comment?', approve: 'Send comment' },
  delete_post: { question: 'Delete this post?', approve: 'Delete post' },
};

interface ProposalCardProps {
  proposal: AgentProposalInterface;
  isBusy: boolean;
  onDecide: (isApproved: boolean) => void;
}

/** Shows a complete change. Nothing happens until the person presses the button. */
export function ProposalCard({ proposal, isBusy, onDecide }: ProposalCardProps) {
  const { question, approve } = PROPOSAL_TEXTS[proposal.action];
  const isDeletion = proposal.action === 'delete_post';

  return (
    <section className={styles.proposal} aria-label={question}>
      <h3>{question}</h3>
      <p className={styles.postTitle}>
        {proposal.action === 'add_comment' && 'On: '}
        {proposal.post_title}
      </p>
      {proposal.summary && <p className={styles.note}>{proposal.summary}</p>}
      {isDeletion && <p>The post and its comments will be gone for good.</p>}
      {proposal.text && (
        <div className={styles.preview}>
          {proposal.action === 'create_post' ? (
            <SafeMarkdown>{proposal.text}</SafeMarkdown>
          ) : (
            proposal.text
          )}
        </div>
      )}
      {proposal.tags.length > 0 && <p className={styles.note}>Tags: {proposal.tags.join(', ')}</p>}
      <div className={styles.buttons}>
        <button type="button" disabled={isBusy} onClick={() => onDecide(false)}>
          Cancel
        </button>
        <button
          type="button"
          className={isDeletion ? styles.delete : styles.approve}
          disabled={isBusy}
          onClick={() => onDecide(true)}
        >
          {approve}
        </button>
      </div>
    </section>
  );
}
