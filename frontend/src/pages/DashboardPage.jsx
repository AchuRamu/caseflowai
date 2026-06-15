// src/pages/DashboardPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { casesAPI } from "../utils/api";
import { useAuth } from "../hooks/useAuth";

const C = {
  navy: "#0F1E35", gold: "#C9A84C", cream: "#F5F0E8", creamDark: "#EDE6D6",
  slate: "#8A9BB0", slateLight: "#B8C5D4", white: "#FFFFFF",
  red: "#C0392B", redLight: "#F9EBEA", amber: "#D4790A",
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    casesAPI.list({ limit: 50 })
      .then((res) => setCases(res.data.cases))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const highFlagCount = (c) => {
    try {
      const flags = typeof c.flags === "string" ? JSON.parse(c.flags) : c.flags || [];
      return flags.filter((f) => f.severity === "high").length;
    } catch { return 0; }
  };

  const archiveCase = async (id, e) => {
    e.stopPropagation();
    await casesAPI.update(id, { status: "archived" });
    setCases((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div style={{ minHeight: "100vh", background: C.cream, fontFamily: "Georgia, serif" }}>
      {/* Top nav */}
      <header style={{ background: C.navy, borderBottom: `3px solid ${C.gold}`, padding: "0 32px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "28px", height: "28px", background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>⚖</div>
          <span style={{ color: C.white, fontSize: "16px", letterSpacing: "0.04em" }}>CaseFlow AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <span style={{ color: C.slateLight, fontSize: "13px", fontFamily: "Arial, sans-serif" }}>{user?.email}</span>
          <button onClick={logout} style={{ background: "none", border: `1px solid ${C.slate}`, color: C.slate, padding: "6px 14px", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer", fontFamily: "Arial, sans-serif" }}>
            Sign Out
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 24px" }}>
        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "32px" }}>
          <div>
            <div style={{ fontSize: "11px", fontFamily: "Arial, sans-serif", letterSpacing: "0.16em", textTransform: "uppercase", color: C.slate, marginBottom: "6px" }}>
              {user?.firmName || "Your Firm"}
            </div>
            <h1 style={{ fontSize: "24px", color: C.navy, fontWeight: "400", margin: 0 }}>Case Dashboard</h1>
          </div>
          <button
            onClick={() => navigate("/analyze")}
            style={{ background: C.navy, border: `1px solid ${C.gold}`, color: C.white, padding: "12px 24px", fontSize: "12px", letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", fontFamily: "Arial, sans-serif" }}
          >
            + New Analysis
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "32px" }}>
          {[
            { label: "Total Cases", value: cases.length },
            { label: "High Priority Flags", value: cases.reduce((a, c) => a + highFlagCount(c), 0) },
            { label: "This Month", value: cases.filter((c) => new Date(c.created_at) > new Date(Date.now() - 30 * 86400000)).length },
          ].map((s, i) => (
            <div key={i} style={{ background: C.white, border: `1px solid ${C.creamDark}`, borderTop: `3px solid ${C.gold}`, padding: "18px 20px" }}>
              <div style={{ fontSize: "28px", color: C.navy, marginBottom: "4px" }}>{s.value}</div>
              <div style={{ fontSize: "11px", fontFamily: "Arial, sans-serif", letterSpacing: "0.1em", textTransform: "uppercase", color: C.slate }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Cases list */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: C.slate, fontFamily: "Arial, sans-serif" }}>Loading cases…</div>
        ) : cases.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 32px", background: C.white, border: `1px solid ${C.creamDark}` }}>
            <div style={{ fontSize: "32px", marginBottom: "16px", opacity: 0.3 }}>📁</div>
            <div style={{ fontSize: "16px", color: C.navy, marginBottom: "8px" }}>No cases yet</div>
            <div style={{ fontSize: "13px", fontFamily: "Arial, sans-serif", color: C.slate, marginBottom: "20px" }}>Upload your first case documents to get started</div>
            <button onClick={() => navigate("/analyze")}
              style={{ background: C.navy, border: "none", color: C.white, padding: "12px 28px", fontSize: "12px", letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", fontFamily: "Arial, sans-serif" }}>
              Analyze First Case
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {cases.map((c) => {
              const hfc = highFlagCount(c);
              return (
                <div
                  key={c.id}
                  onClick={() => navigate(`/cases/${c.id}`)}
                  style={{ background: C.white, border: `1px solid ${C.creamDark}`, padding: "18px 20px", cursor: "pointer", display: "flex", gap: "16px", alignItems: "flex-start", transition: "border-color 0.15s" }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = C.gold}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = C.creamDark}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "15px", color: C.navy, marginBottom: "6px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                    <div style={{ fontSize: "13px", fontFamily: "Arial, sans-serif", color: C.slate, lineHeight: "1.5", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {c.summary}
                    </div>
                  </div>
                  <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
                    <div style={{ fontSize: "11px", fontFamily: "Arial, sans-serif", color: C.slate }}>
                      {new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </div>
                    {hfc > 0 && (
                      <div style={{ background: C.redLight, color: C.red, fontSize: "10px", padding: "2px 8px", fontFamily: "Arial, sans-serif", letterSpacing: "0.06em" }}>
                        ⚠ {hfc} HIGH
                      </div>
                    )}
                    <button
                      onClick={(e) => archiveCase(c.id, e)}
                      style={{ background: "none", border: "none", color: C.slateLight, cursor: "pointer", fontSize: "11px", fontFamily: "Arial, sans-serif", padding: 0 }}
                    >
                      Archive
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
