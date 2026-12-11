import { Link } from "@tanstack/react-router";

import { AuthLayout } from "../components/AuthLayout";

export function RegisterPage() {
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
      {null}
    </AuthLayout>
  );
}
