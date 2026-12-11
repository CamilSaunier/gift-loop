import { useState, type FormEvent } from "react";

import type { RegisterData } from "../auth.types";
import { useRegister } from "../hooks/useRegister";
import styles from "./AuthForm.module.css";

interface RegisterFormProps {
  onSuccess: () => void;
}

const emptyForm: RegisterData = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [form, setForm] = useState<RegisterData>(emptyForm);
  const registration = useRegister();

  function updateField(field: keyof RegisterData, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    registration.submit(form, { onSuccess });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="firstName" className={styles.label}>
            Prénom
          </label>
          <input
            id="firstName"
            autoComplete="given-name"
            required
            maxLength={100}
            className={styles.input}
            value={form.firstName}
            onChange={(event) => updateField("firstName", event.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="lastName" className={styles.label}>
            Nom
          </label>
          <input
            id="lastName"
            autoComplete="family-name"
            required
            maxLength={100}
            className={styles.input}
            value={form.lastName}
            onChange={(event) => updateField("lastName", event.target.value)}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="email" className={styles.label}>
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          className={styles.input}
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="password" className={styles.label}>
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={128}
          aria-describedby="password-hint"
          className={styles.input}
          value={form.password}
          onChange={(event) => updateField("password", event.target.value)}
        />
        <p id="password-hint" className={styles.hint}>
          12 caractères minimum.
        </p>
      </div>

      {registration.errorMessage && (
        <p role="alert" className={styles.error}>
          {registration.errorMessage}
        </p>
      )}

      <button type="submit" disabled={registration.isPending} className={styles.button}>
        {registration.isPending ? "Création du compte..." : "Créer mon compte"}
      </button>
    </form>
  );
}
