import { Link } from "@tanstack/react-router";

import emptyEventsUrl from "../../../assets/img/empty-events.svg";
import { useCurrentUser } from "../../auth/hooks/useCurrentUser";
import { EventCard } from "../components/EventCard";
import { useMyEvents } from "../hooks/useMyEvents";
import styles from "./MyEventsPage.module.css";

export function MyEventsPage() {
  const { data: user } = useCurrentUser();
  const { data: events, isPending, isError } = useMyEvents();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Bonjour, {user?.firstName}</h1>
          <p className={styles.subtitle}>Voici les échanges de cadeaux que vous organisez.</p>
        </div>
        <Link to="/events/new" className={styles.newButton}>
          + Nouvel événement
        </Link>
      </header>

      {isPending && <p className={styles.status}>Chargement de vos événements…</p>}

      {isError && (
        <p className={styles.error} role="alert">
          Impossible de charger vos événements. Réessayez plus tard.
        </p>
      )}

      {events && events.length === 0 && (
        <section className={styles.emptyState}>
          <img src={emptyEventsUrl} alt="" width={120} height={120} />
          <h2 className={styles.emptyTitle}>Aucun échange pour le moment</h2>
          <p className={styles.emptyText}>Les événements que vous créerez apparaîtront ici.</p>
        </section>
      )}

      {events && events.length > 0 && (
        <ul className={styles.list}>
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
