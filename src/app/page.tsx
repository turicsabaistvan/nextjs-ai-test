import { countItems, getDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

interface DatabaseStatus {
  state: "connected" | "unavailable";
  itemCount: number | null;
}

function readDatabaseStatus(): DatabaseStatus {
  try {
    return {
      state: "connected",
      itemCount: countItems(getDatabase()),
    };
  } catch {
    return {
      state: "unavailable",
      itemCount: null,
    };
  }
}

export default function HomePage() {
  const database = readDatabaseStatus();
  const databaseLabel =
    database.state === "connected"
      ? `${database.itemCount} item${database.itemCount === 1 ? "" : "s"}`
      : "Unavailable";

  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">Full-stack starter</p>
        <h1 data-testid="app-heading">Next.js Full-Stack Starter</h1>
        <p className="lede">
          App Router, strict TypeScript, SQLite persistence, unit and E2E tests,
          and a standalone Docker image — ready to build on.
        </p>
      </header>

      <section aria-labelledby="status-heading" className="status-section">
        <h2 id="status-heading">Status overview</h2>
        <ul className="status-grid">
          <li className="status-card">
            <span className="status-label">Application</span>
            <span className="status-value">
              <span aria-hidden="true" className="status-dot" />
              Operational
            </span>
          </li>
          <li className="status-card">
            <span className="status-label">Database</span>
            <span className="status-value" data-testid="db-status">
              {databaseLabel}
            </span>
          </li>
          <li className="status-card">
            <span className="status-label">Runtime</span>
            <span className="status-value">Node {process.version}</span>
          </li>
          <li className="status-card">
            <span className="status-label">Health endpoint</span>
            <span className="status-value">
              <code>/api/health</code>
            </span>
          </li>
        </ul>
      </section>
    </main>
  );
}
