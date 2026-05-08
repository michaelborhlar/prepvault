import React from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import styles from './AdminLayout.module.css';
import clsx from 'clsx';

const NAV_ITEMS = [
  { to: '/admin',             label: 'Dashboard',       end: true },
  { to: '/admin/create',      label: 'Create Exam' },
  { to: '/admin/exams',       label: 'All Exams' },
  { to: '/admin/results',     label: 'Results Log' },
  { to: '/admin/proctoring',  label: 'Proctoring Rules' },
];

export default function AdminLayout() {
  return (
    <div className={styles.shell}>
      {/* Top bar */}
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <Link to="/" className={styles.logo}>PREP<span>VAULT</span></Link>
          <span className={styles.topLabel}>Admin Panel</span>
        </div>
        <Link to="/exam/exam-001/lobby" className={styles.takeExamBtn}>
          Take Exam →
        </Link>
      </header>

      <div className={styles.body}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>OVERVIEW</div>
            {NAV_ITEMS.slice(0,2).map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  clsx(styles.sideItem, isActive && styles.sideActive)
                }
              >
                <span className={styles.sideDot} />
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>MANAGE</div>
            {NAV_ITEMS.slice(2,4).map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(styles.sideItem, isActive && styles.sideActive)
                }
              >
                <span className={styles.sideDot} />
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>SETTINGS</div>
            {NAV_ITEMS.slice(4).map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(styles.sideItem, isActive && styles.sideActive)
                }
              >
                <span className={styles.sideDot} />
                {item.label}
              </NavLink>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
