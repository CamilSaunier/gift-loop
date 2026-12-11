import { Link, useNavigate } from "@tanstack/react-router";

import { AuthLayout } from "../components/AuthLayout";
import { LoginForm } from "../components/LoginForm";

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      title="Bon retour !"
      subtitle="Connectez-vous pour retrouver vos échanges."
      footer={
        <>
          Pas encore de compte ? <Link to="/register">Créer un compte</Link>
        </>
      }
    >
      <LoginForm onSuccess={() => navigate({ to: "/" })} />
    </AuthLayout>
  );
}
