import { Link, Outlet, useNavigate } from "@tanstack/react-router";

import { useCurrentUser } from "../features/auth/hooks/useCurrentUser";
import { useLogout } from "../features/auth/hooks/useLogout";
import styles from "./AppLayout.module.css";

/** Shell of every logged-in page. */
export function AppLayout() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const navigate = useNavigate();

  function handleLogout() {
    logout.submit({ onSettled: () => navigate({ to: "/login" }) });
  }

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          <img src="/favicon.svg" alt="" width={32} height={32} />
          <span>Gift Loop</span>
        </Link>

        <div className={styles.userMenu}>
          <span className={styles.userName}>
            {user?.firstName} {user?.lastName}
          </span>
          <button
            type="button"
            className={styles.logoutButton}
            disabled={logout.isPending}
            onClick={handleLogout}
          >
            Se déconnecter
          </button>
        </div>
      </header>

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
