import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", { name, email, password });
      navigate("/login");
    } catch {
      setError("Error al registrarse, prueba con otro email");
    }
  };

  const inputClass = `
    w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white
    placeholder-white/30 focus:outline-none focus:border-violet-500
    transition-all duration-200
  `;

  return (
    <div style={{
      minHeight: "100vh", background: "#0f0f13",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24
    }}>
      <div style={{
        position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: 400, height: 400,
        background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />

      <div style={{
        width: "100%", maxWidth: 400,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 24, padding: 40,
        position: "relative"
      }}>
        <p className="font-display" style={{
          fontSize: 28, fontWeight: 800, color: "#fff",
          letterSpacing: "-1px", marginBottom: 6
        }}>
          finance<span style={{ color: "#a78bfa" }}>.</span>
        </p>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.35)", marginBottom: 32 }}>
          Crea tu cuenta gratis
        </p>

        {error && (
          <div style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 12, padding: "12px 16px", marginBottom: 20,
            fontSize: 13, color: "#f87171"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            className={inputClass}
            type="text"
            placeholder="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className={inputClass}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={inputClass}
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="submit"
            style={{
              marginTop: 8,
              background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
              color: "#fff", border: "none", borderRadius: 12,
              padding: "14px", fontSize: 14, fontWeight: 600,
              cursor: "pointer", transition: "opacity 0.2s"
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
          >
            Crear cuenta
          </button>
        </form>

        <p style={{ marginTop: 24, fontSize: 13, color: "rgba(255,255,255,0.3)", textAlign: "center" }}>
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 500 }}>
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}