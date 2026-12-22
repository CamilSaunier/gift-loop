import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";

import { EventForm, type EventFormValues } from "../components/EventForm";
import type { GiftEvent, UpdateEventData } from "../events.types";
import { centsToEuros, eurosToCents, toDateInputValue } from "../format";
import { useEvent } from "../hooks/useEvent";
import { useUpdateEvent } from "../hooks/useUpdateEvent";
import styles from "./EventFormPage.module.css";

const routeApi = getRouteApi("/auth/events/$eventId/edit");

/** API → form: null becomes "" (an empty field). */
function toFormValues(event: GiftEvent): EventFormValues {
  return {
    name: event.name,
    description: event.description ?? "",
    eventDate: event.eventDate ? toDateInputValue(event.eventDate) : "",
    budget: event.budgetCents !== null ? centsToEuros(event.budgetCents) : "",
  };
}

/** Form → API: an emptied field is sent as null, so the API clears it. */
function toUpdateEventData(values: EventFormValues): UpdateEventData {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    eventDate: values.eventDate || null,
    budgetCents: values.budget ? eurosToCents(values.budget) : null,
  };
}

export function EditEventPage() {
  const { eventId } = routeApi.useParams();
  const { data: event, isPending, isError } = useEvent(eventId);
  const updateEvent = useUpdateEvent(eventId);
  const navigate = useNavigate();

  function handleSubmit(values: EventFormValues) {
    updateEvent.submit(toUpdateEventData(values), {
      onSuccess: () => navigate({ to: "/events/$eventId", params: { eventId } }),
    });
  }

  return (
    <div className={styles.page}>
      <Link to="/events/$eventId" params={{ eventId }} className={styles.back}>
        ← Retour à l'événement
      </Link>

      <header className={styles.header}>
        <h1 className={styles.title}>Modifier l'événement</h1>
      </header>

      {isPending && <p className={styles.subtitle}>Chargement de l'événement…</p>}

      {isError && (
        <p className={styles.subtitle} role="alert">
          Impossible de charger cet événement.
        </p>
      )}

      {/* Rendered only once the event is loaded: EventForm reads initialValues on its first render only */}
      {event && (
        <div className={styles.card}>
          <EventForm
            initialValues={toFormValues(event)}
            submitLabel="Enregistrer"
            isPending={updateEvent.isPending}
            errorMessage={updateEvent.errorMessage}
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </div>
  );
}
