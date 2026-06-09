import styles from './RecentMatchSummaryCard.module.css';
import { getUserMatchOutcome, sportEmoji } from '@/lib/users';
import { sportLabel, type CompletedMatch } from '@/lib/types';
import { useRouter } from 'next/navigation';

type Props = {
  match: CompletedMatch;
  uid?: string;
};

export default function RecentMatchSummaryCard({ match, uid }: Props) {
  const router = useRouter();
  const result = getUserMatchOutcome(match, uid);
  const badgeColor =
    result === 'WIN'
      ? styles.winBadge
      : result === 'LOSS'
      ? styles.lossBadge
      : styles.drawBadge;
  const badgeLabel = result === 'WIN' ? 'Win' : result === 'LOSS' ? 'Loss' : 'Draw';

  return (
    <li
      className={styles.card}
      onClick={() => router.push(`/summary/${match.code}`)}
    >
      <div className={styles.topRow}>
        <div className={styles.sportInfo}>
          <p className={styles.sportLabel}>
            <span>{sportEmoji(match.sport)}</span>{' '}
            <span>{sportLabel(match.sport)}</span>
          </p>
          <p className={styles.court}>
            📍 {match.courtName || 'Court not specified'}
          </p>
        </div>
        <div className={styles.resultBadge}>
          <span className={badgeColor}>{badgeLabel}</span>
          <p className={styles.date}>
            {new Date(match.endedAt).toLocaleDateString('en-IN', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>
      <div className={styles.scoreRow}>
        <span className={styles.teamName}>{match.teamAName}</span>
        <span className={styles.score}>
          {match.scoreA} — {match.scoreB}
        </span>
        <span className={styles.teamName}>{match.teamBName}</span>
      </div>
      <p className={styles.viewSummary}>View summary →</p>
    </li>
  );
}
