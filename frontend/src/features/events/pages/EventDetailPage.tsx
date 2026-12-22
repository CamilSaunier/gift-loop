import { getRouteApi, Link } from "@tanstack/react-router";

import notFoundUrl from "../../../assets/img/not-found.svg";
import { ApiError } from "../../../lib/api-client";
import { formatBudget, formatEventDate } from "../format";
import { useDeleteEvent } from "../hooks/useDeleteEvent";
import { useEvent } from "../hooks/useEvent";
import styles from "./EventDetailPage.module.css";

const routeApi = getRouteApi("/auth/events/$eventId");

export function EventDetailPage() {
  const { eventId } = routeApi.useParams();
  const { data: event, isPending, error } = useEvent(eventId);

  const deleteEvent = useDeleteEvent(eventId);

  const isNotFound = error instanceof ApiError && error.status === 404;

  function handleDelete() {
    if (window.confirm("Supprimer cet événement ? Cette action est définitive.")) {
      deleteEvent.submit();
    }
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>
        ← Mes événements
      </Link>

      {isPending && <p className={styles.status}>Chargement de l'événement…</p>}

      {isNotFound && (
        <section className={styles.notFound}>
          <img src={notFoundUrl} alt="" width={120} height={120} />
          <h1 className={styles.notFoundTitle}>Événement introuvable</h1>
          <p className={styles.muted}>Il a peut-être été supprimé, ou le lien est incorrect.</p>
        </section>
      )}

      {error && !isNotFound && (
        <p className={styles.error} role="alert">
          Impossible de charger l'événement. Réessayez plus tard.
        </p>
      )}

      {event && (
        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <h1 className={styles.title}>{event.name}</h1>
            <Link
              to="/events/$eventId/edit"
              params={{ eventId }}
              className={styles.secondaryButton}
            >
              Modifier
            </Link>
          </div>

          {event.description && <p className={styles.description}>{event.description}</p>}

          <dl className={styles.details}>
            <div>
              <dt>Date</dt>
              <dd>{event.eventDate ? formatEventDate(event.eventDate) : "À définir"}</dd>
            </div>
            <div>
              <dt>Budget</dt>
              <dd>{event.budgetCents !== null ? formatBudget(event.budgetCents) : "Libre"}</dd>
            </div>
          </dl>

          <footer className={styles.cardFooter}>
            {deleteEvent.isError && (
              <p className={styles.error} role="alert">
                La suppression a échoué. Réessayez plus tard.
              </p>
            )}
            <button
              type="button"
              className={styles.dangerButton}
              disabled={deleteEvent.isPending}
              onClick={handleDelete}
            >
              {deleteEvent.isPending ? "Suppression…" : "Supprimer l'événement"}
            </button>
          </footer>
        </article>
      )}
    </div>
  );
}
