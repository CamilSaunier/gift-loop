import { useCurrentUser } from "../features/auth/hooks/useCurrentUser";
import styles from "./HomePage.module.css";

export function HomePage() {
  const { data: user } = useCurrentUser();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Bonjour, {user?.firstName}</h1>
        <p className={styles.subtitle}>Content de vous revoir sur Gift Loop.</p>
      </header>

      <section className={styles.emptyState}>
        <img src="/favicon.svg" alt="" width={64} height={64} />
        <h2 className={styles.emptyTitle}>Aucun échange pour le moment</h2>
        <p className={styles.emptyText}>Vos échanges de cadeaux apparaîtront ici.</p>
      </section>
    </div>
  );
}
