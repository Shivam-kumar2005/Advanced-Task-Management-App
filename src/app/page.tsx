import { CheckSquare } from 'lucide-react';
import { Board } from '../components/Board';
import styles from '../components/components.module.css';

export default function Home() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      {/* Premium Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logoContainer}>
            <CheckSquare size={24} className={styles.logoIcon} />
            <h1 className={styles.logoText}>TaskFlow</h1>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.gitLink}
            aria-label="GitHub Repository"
          >
            <span>GitHub</span>
          </a>
        </div>
      </header>

      {/* Main Taskboard Board */}
      <Board />
    </div>
  );
}
