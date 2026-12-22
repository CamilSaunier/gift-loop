import type { GiftEvent } from "../events.types";
import { formatBudget, formatEventDate } from "../format";
import styles from "./EventCard.module.css";

interface EventCardProps {
  event: GiftEvent;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className={styles.card}>
      <h3 className={styles.name}>{event.name}</h3>

      {event.description && <p className={styles.description}>{event.description}</p>}

      <dl className={styles.details}>
        <div className={styles.detail}>
          <dt>Date</dt>
          <dd>{event.eventDate ? formatEventDate(event.eventDate) : "À définir"}</dd>
        </div>
        <div className={styles.detail}>
          <dt>Budget</dt>
          <dd>{event.budgetCents !== null ? formatBudget(event.budgetCents) : "Libre"}</dd>
        </div>
      </dl>
    </article>
  );
}
