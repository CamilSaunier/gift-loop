import { Link, useNavigate } from "@tanstack/react-router";

import { AuthLayout } from "../components/AuthLayout";
import { RegisterForm } from "../components/RegisterForm";

export function RegisterPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Quelques secondes suffisent pour lancer votre premier échange."
      footer={
        <>
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </>
      }
    >
      <RegisterForm onSuccess={() => navigate({ to: "/" })} />
    </AuthLayout>
  );
}
