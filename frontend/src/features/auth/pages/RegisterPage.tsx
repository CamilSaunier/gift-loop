import { Link } from "@tanstack/react-router";

export function RegisterPage() {
  return (
    <main>
      <h1>Créer un compte</h1>
      <p>
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </main>
  );
}
