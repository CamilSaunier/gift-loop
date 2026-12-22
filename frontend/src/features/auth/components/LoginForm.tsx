import { useState, type SubmitEvent } from "react";

import { PasswordInput } from "../../../components/PasswordInput";
import { useLogin } from "../hooks/useLogin";
import styles from "../../../components/Form.module.css";

interface LoginFormProps {
  onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    login.submit({ email, password }, { onSuccess });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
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
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="password" className={styles.label}>
          Mot de passe
        </label>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          required
          maxLength={128}
          className={styles.input}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      {login.errorMessage && (
        <p role="alert" className={styles.error}>
          {login.errorMessage}
        </p>
      )}

      <button type="submit" disabled={login.isPending} className={styles.button}>
        {login.isPending ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
}
