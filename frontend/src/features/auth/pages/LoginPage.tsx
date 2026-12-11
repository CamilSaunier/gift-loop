import { Link } from "@tanstack/react-router";

export function LoginPage() {
  return (
    <main>
      <h1>Connexion</h1>
      <p>
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </main>
  );
}
