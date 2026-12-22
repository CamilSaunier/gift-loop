import { useState, type SubmitEvent } from "react";

import { PasswordInput } from "../../../components/PasswordInput";
import type { RegisterData } from "../auth.types";
import { useRegister } from "../hooks/useRegister";
import styles from "../../../components/Form.module.css";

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
  const [confirmPassword, setConfirmPassword] = useState("");
  const registration = useRegister();

  const passwordsMismatch = confirmPassword !== "" && confirmPassword !== form.password;

  function updateField(field: keyof RegisterData, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordsMismatch) {
      return;
    }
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
        <PasswordInput
          id="password"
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

      <div className={styles.field}>
        <label htmlFor="confirmPassword" className={styles.label}>
          Confirmer le mot de passe
        </label>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          required
          aria-invalid={passwordsMismatch}
          aria-describedby={passwordsMismatch ? "confirm-password-error" : undefined}
          className={styles.input}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
        {passwordsMismatch && (
          <p id="confirm-password-error" className={styles.fieldError}>
            Les mots de passe ne correspondent pas.
          </p>
        )}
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
