import { Link, Route, Routes, Navigate, useLocation } from "react-router-dom";
import TeamsPage from "./pages/TeamsPage";
import SchedulePage from "./pages/SchedulePage";
import MatchPage from "./pages/MatchPage";
import TablePage from "./pages/TablePage";

function NavLink({ to, label }: { to: string; label: string }) {
  const { pathname } = useLocation();
  const active = pathname === to;

  return (
    <Link
      to={to}
      style={{
        textDecoration: "none",
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid #ddd",
        fontWeight: 700,
        fontSize: 14,
        background: active ? "#111" : "#fff",
        color: active ? "#fff" : "#111",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </Link>
  );
}

export default function App() {
  return (
    <div>
      {/* Sticky top bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          background: "#fff",
          borderBottom: "1px solid #eee",
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            padding: "10px 12px",
            display: "flex",
            gap: 8,
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <NavLink to="/teams" label="Drużyny" />
          <NavLink to="/schedule" label="Terminarz" />
          <NavLink to="/table" label="Tabela" />
        </div>
      </header>

      {/* Content */}
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "14px 12px" }}>
        <Routes>
          <Route path="/" element={<Navigate to="/teams" replace />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/match/:matchId" element={<MatchPage />} />
          <Route path="/table" element={<TablePage />} />
        </Routes>
      </main>
    </div>
  );
}
