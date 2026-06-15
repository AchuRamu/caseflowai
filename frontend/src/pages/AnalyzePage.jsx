// src/pages/AnalyzePage.jsx
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeAPI } from "../utils/api";

const C = {
  navy: "#0F1E35", navyMid: "#1A2F4E", navyLight: "#243B5E",
  gold: "#C9A84C", cream: "#F5F0E8", creamDark: "#EDE6D6",
  slate: "#8A9BB0", slateLight: "#B8C5D4", white: "#FFFFFF",
  red: "#C0392B", redLight: "#F9EBEA",
};

const steps = ["Reading documents…", "Extracting key information…", "Building timeline…", "Identifying flags…", "Finalizing report…"];

export default function AnalyzePage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [pastedText, setPastedText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [error, setError] = useState("");
  const fileRef = useRef();
  const stepTimer = useRef();

  const addFiles = (newFiles) => {
    const allowed = Array.from(newFiles).filter(
      (f) => f.type === "application/pdf" || f.name.endsWith(".txt")
    );
    setFiles((prev) => [...prev, ...allowed]);
  };

  const analyze = async () => {
    if (!pastedText.trim() && files.length === 0) return;
    setLoading(true);
    setError("");
    setStepIdx(0);

    // Cycle through loading steps
    let i = 0;
    stepTimer.current = setInterval(() => {
      i = Math.min(i + 1, steps.length - 1);
      setStepIdx(i);
    }, 3000);

    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f));
      if (pastedText.trim()) fd.append("pastedText", pastedText.trim());

      const res = await analyzeAPI.analyze(fd);
      clearInterval(stepTimer.current);
      navigate(`/cases/${res.data.caseId}`, { state: { result: res.data } });
    } catch (err) {
      clearInterval(stepTimer.current);
      setError(err.response?.data?.error || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "720px", margin: "0 auto", padding: "40px 24px", fontFamily: "Georgia, serif" }}>
      <div style={{ marginBottom: "32px" }}>
        <div style={{ fontSize: "11px", fontFamily: "Arial, sans-serif", letterSpacing: "0.16em", textTransform: "uppercase", color: C.slate, marginBottom: "6px" }}>
          New Analysis
        </div>
        <h1 style={{ fontSize: "24px", color: C.navy, fontWeight: "400", margin: 0 }}>Upload Case Documents</h1>
      </div>

      {/* Drop Zone */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        style={{
          border: `2px dashed ${dragging ? C.gold : C.slateLight}`,
          background: dragging ? C.creamDark : C.white,
          padding: "48px 32px", textAlign: "center", cursor: "pointer",
          marginBottom: "16px", transition: "all 0.2s",
        }}
      >
        <div style={{ fontSize: "36px", marginBottom: "10px", opacity: 0.4 }}>📁</div>
        <div style={{ fontSize: "15px", color: C.navy, marginBottom: "6px" }}>Drop documents here or click to browse</div>
        <div style={{ fontSize: "12px", color: C.slate, fontFamily: "Arial, sans-serif" }}>PDF and TXT files · Up to 10 files · 20MB each</div>
        <input ref={fileRef} type="file" multiple accept=".pdf,.txt" style={{ display: "none" }} onChange={(e) => addFiles(e.target.files)} />
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "6px" }}>
          {files.map((f, i) => (
            <div key={i} style={{ background: C.white, border: `1px solid ${C.creamDark}`, padding: "10px 14px", display: "flex", alignItems: "center", gap: "10px", fontFamily: "Arial, sans-serif", fontSize: "13px" }}>
              <span>{f.name.endsWith(".pdf") ? "📄" : "📃"}</span>
              <span style={{ flex: 1, color: C.navy }}>{f.name}</span>
              <span style={{ color: C.slate }}>{(f.size / 1024).toFixed(0)} KB</span>
              <button onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}
                style={{ background: "none", border: "none", cursor: "pointer", color: C.slate, fontSize: "16px" }}>×</button>
            </div>
          ))}
        </div>
      )}

      {/* Text area */}
      <div style={{ fontSize: "11px", color: C.slate, fontFamily: "Arial, sans-serif", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>
        Or paste text directly
      </div>
      <textarea
        value={pastedText}
        onChange={(e) => setPastedText(e.target.value)}
        placeholder="Paste medical records, case notes, or any document text here…"
        style={{
          width: "100%", minHeight: "140px", border: `1px solid ${C.creamDark}`,
          background: C.white, padding: "14px", fontSize: "14px",
          fontFamily: "Arial, sans-serif", color: C.navy, resize: "vertical",
          boxSizing: "border-box", outline: "none", marginBottom: "20px",
        }}
      />

      {error && (
        <div style={{ background: C.redLight, border: `1px solid ${C.red}`, color: C.red, padding: "12px 16px", fontFamily: "Arial, sans-serif", fontSize: "13px", marginBottom: "16px" }}>
          ⚠ {error}
        </div>
      )}

      <button
        onClick={analyze}
        disabled={loading || (!pastedText.trim() && files.length === 0)}
        style={{
          width: "100%", padding: "15px",
          background: (loading || (!pastedText.trim() && files.length === 0)) ? C.slate : C.navy,
          color: C.white, border: `1px solid ${C.gold}`,
          fontSize: "12px", letterSpacing: "0.14em", textTransform: "uppercase",
          cursor: (loading || (!pastedText.trim() && files.length === 0)) ? "not-allowed" : "pointer",
          fontFamily: "Arial, sans-serif",
        }}
      >
        {loading ? `${steps[stepIdx]}` : "Analyze Documents"}
      </button>

      {loading && (
        <div style={{ textAlign: "center", marginTop: "16px", fontFamily: "Arial, sans-serif", fontSize: "12px", color: C.slate }}>
          This typically takes 15–30 seconds depending on document length
        </div>
      )}
    </div>
  );
}
