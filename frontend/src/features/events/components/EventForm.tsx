import { useState, type SubmitEvent } from "react";

import styles from "../../../components/Form.module.css";

/** Raw field values, as typed: every field is a string, "" means empty. */
export interface EventFormValues {
  name: string;
  description: string;
  /** "YYYY-MM-DD", the format of <input type="date"> */
  eventDate: string;
  /** In euros, e.g. "30" or "29.99" */
  budget: string;
}

const emptyValues: EventFormValues = { name: "", description: "", eventDate: "", budget: "" };

interface EventFormProps {
  initialValues?: EventFormValues;
  submitLabel: string;
  isPending: boolean;
  errorMessage: string | null;
  onSubmit: (values: EventFormValues) => void;
}

/** Used both to create and to edit an event: it only collects the values. */
export function EventForm({
  initialValues = emptyValues,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
}: EventFormProps) {
  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [eventDate, setEventDate] = useState(initialValues.eventDate);
  const [budget, setBudget] = useState(initialValues.budget);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ name, description, eventDate, budget });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="name" className={styles.label}>
          Nom de l'événement
        </label>
        <input
          id="name"
          required
          maxLength={100}
          placeholder="Noël en famille"
          className={styles.input}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="description" className={styles.label}>
          Description <span className={styles.hint}>(facultatif)</span>
        </label>
        <textarea
          id="description"
          maxLength={1000}
          placeholder="Le lieu, les règles du jeu, ce qu'il faut apporter…"
          className={`${styles.input} ${styles.textarea}`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="eventDate" className={styles.label}>
            Date <span className={styles.hint}>(facultatif)</span>
          </label>
          <input
            id="eventDate"
            type="date"
            className={styles.input}
            value={eventDate}
            onChange={(event) => setEventDate(event.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="budget" className={styles.label}>
            Budget en euros <span className={styles.hint}>(facultatif)</span>
          </label>
          <input
            id="budget"
            type="number"
            inputMode="decimal"
            min={0}
            max={10000}
            step={0.01}
            placeholder="30"
            className={styles.input}
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
          />
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}

      <button type="submit" disabled={isPending} className={styles.button}>
        {isPending ? "Enregistrement..." : submitLabel}
      </button>
    </form>
  );
}
