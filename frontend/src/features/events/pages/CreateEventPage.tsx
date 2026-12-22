import { Link, useNavigate } from "@tanstack/react-router";

import { EventForm, type EventFormValues } from "../components/EventForm";
import type { CreateEventData } from "../events.types";
import { eurosToCents } from "../format";
import { useCreateEvent } from "../hooks/useCreateEvent";
import styles from "./EventFormPage.module.css";

/** Empty fields are left out: the API then stores no value. */
function toCreateEventData(values: EventFormValues): CreateEventData {
  return {
    name: values.name.trim(),
    description: values.description.trim() || undefined,
    eventDate: values.eventDate || undefined,
    budgetCents: values.budget ? eurosToCents(values.budget) : undefined,
  };
}

export function CreateEventPage() {
  const createEvent = useCreateEvent();
  const navigate = useNavigate();

  function handleSubmit(values: EventFormValues) {
    createEvent.submit(toCreateEventData(values), {
      onSuccess: () => navigate({ to: "/" }),
    });
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>
        ← Mes événements
      </Link>

      <header className={styles.header}>
        <h1 className={styles.title}>Nouvel événement</h1>
        <p className={styles.subtitle}>
          Donnez-lui un nom : vous pourrez compléter le reste plus tard.
        </p>
      </header>

      <div className={styles.card}>
        <EventForm
          submitLabel="Créer l'événement"
          isPending={createEvent.isPending}
          errorMessage={createEvent.errorMessage}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
