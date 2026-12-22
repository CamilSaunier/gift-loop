import type { ReactNode } from "react";

import authHeroUrl from "../../../assets/img/auth-hero.svg";
import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className={styles.layout}>
      <aside className={styles.brand}>
        <div className={styles.brandLogo}>
          <img src="/favicon.svg" alt="" width={40} height={40} />
          <span>Gift Loop</span>
        </div>

        <div className={styles.brandContent}>
          <img className={styles.brandIllustration} src={authHeroUrl} alt="" width={288} height={360} />
          <p className={styles.brandTitle}>Offrir, c'est encore mieux à plusieurs.</p>
          <p className={styles.brandText}>
            Organisez vos échanges de cadeaux entre amis, en famille ou entre collègues. Tirage
            au sort, listes de souhaits, budget : tout est au même endroit.
          </p>
        </div>

        <p className={styles.brandTags}>Secret Santa · Anniversaires · Entre collègues</p>
      </aside>

      <main className={styles.main}>
        <div className={styles.panel}>
          <header className={styles.header}>
            <img className={styles.mobileLogo} src="/favicon.svg" alt="" width={48} height={48} />
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </header>

          {children}

          <p className={styles.footer}>{footer}</p>
        </div>
      </main>
    </div>
  );
}
