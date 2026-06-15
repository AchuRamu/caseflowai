// src/pages/LoginPage.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const C = {
  navy: "#0F1E35", navyMid: "#1A2F4E", gold: "#C9A84C",
  cream: "#F5F0E8", slate: "#8A9BB0", white: "#FFFFFF",
  red: "#C0392B", redLight: "#F9EBEA",
};

export default function LoginPage({ mode = "login" }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(mode === "register");
  const [form, setForm] = useState({ email: "", password: "", firmName: "", role: "attorney" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%", padding: "12px 14px", border: `1px solid #D5CEBE`,
    background: C.white, fontSize: "14px", fontFamily: "Arial, sans-serif",
    color: C.navy, outline: "none", boxSizing: "border-box", marginBottom: "12px",
  };

  return (
    <div style={{ minHeight: "100vh", background: C.navy, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia, serif" }}>
      <div style={{ width: "100%", maxWidth: "420px", padding: "0 24px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{ width: "48px", height: "48px", background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", margin: "0 auto 12px" }}>⚖</div>
          <div style={{ color: C.white, fontSize: "22px", letterSpacing: "0.04em" }}>CaseFlow AI</div>
          <div style={{ color: C.slate, fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", marginTop: "4px" }}>Legal Document Intelligence</div>
        </div>

        {/* Card */}
        <div style={{ background: C.cream, padding: "32px" }}>
          <div style={{ fontSize: "16px", color: C.navy, marginBottom: "24px", textAlign: "center" }}>
            {isRegister ? "Create your account" : "Sign in to your account"}
          </div>

          {error && (
            <div style={{ background: C.redLight, border: `1px solid ${C.red}`, color: C.red, padding: "10px 14px", fontSize: "13px", fontFamily: "Arial, sans-serif", marginBottom: "16px" }}>
              {error}
            </div>
          )}

          <input style={inputStyle} type="email" placeholder="Email address" value={form.email} onChange={set("email")} />
          <input style={inputStyle} type="password" placeholder="Password (min. 8 characters)" value={form.password} onChange={set("password")} />

          {isRegister && (
            <>
              <input style={inputStyle} type="text" placeholder="Law firm name (optional)" value={form.firmName} onChange={set("firmName")} />
              <select style={{ ...inputStyle, marginBottom: "16px" }} value={form.role} onChange={set("role")}>
                <option value="attorney">Attorney</option>
                <option value="paralegal">Paralegal</option>
                <option value="admin">Admin</option>
              </select>
            </>
          )}

          <button
            onClick={submit}
            disabled={loading}
            style={{
              width: "100%", padding: "13px", background: loading ? C.slate : C.navy,
              color: C.white, border: `1px solid ${C.gold}`, fontSize: "12px",
              letterSpacing: "0.12em", textTransform: "uppercase", cursor: loading ? "not-allowed" : "pointer",
              fontFamily: "Arial, sans-serif", marginBottom: "16px",
            }}
          >
            {loading ? "Please wait…" : isRegister ? "Create Account" : "Sign In"}
          </button>

          <div style={{ textAlign: "center", fontSize: "13px", fontFamily: "Arial, sans-serif", color: C.slate }}>
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <span
              onClick={() => { setIsRegister(!isRegister); setError(""); }}
              style={{ color: C.gold, cursor: "pointer", textDecoration: "underline" }}
            >
              {isRegister ? "Sign in" : "Register"}
            </span>
          </div>
        </div>

        <div style={{ color: C.slate, fontSize: "11px", textAlign: "center", marginTop: "20px", fontFamily: "Arial, sans-serif", lineHeight: "1.6" }}>
          For attorney use only. All documents are processed securely<br />and not stored beyond session unless saved by user.
        </div>
      </div>
    </div>
  );
}
