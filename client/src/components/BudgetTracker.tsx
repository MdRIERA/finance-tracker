import { useState } from "react";
import api from "../api/axios";

interface Expense {
  id: string;
  amount: number;
  category: string;
}

interface Budget {
  id: string;
  category: string;
  limit: number;
}

interface Props {
  expenses: Expense[];
  budgets: Budget[];
  onUpdate: () => void;
}

export default function BudgetTracker({ expenses, budgets, onUpdate }: Props) {
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post("/budgets", { category, limit: parseFloat(limit) });
    setCategory(""); setLimit("");
    onUpdate();
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/budgets/${id}`);
    onUpdate();
  };

  const getSpent = (cat: string) =>
    expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);

  const inputClass = `
    w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white
    placeholder-white/30 focus:outline-none focus:border-violet-500 transition-all duration-200
  `;

  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 20, padding: 32, marginBottom: 32
    }}>
      <p className="font-display" style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 24 }}>
        Presupuestos
      </p>

      {/* Lista de presupuestos */}
      {budgets.length > 0 && (
        <div style={{ marginBottom: 28, display: "flex", flexDirection: "column", gap: 16 }}>
          {budgets.map((b) => {
            const spent = getSpent(b.category);
            const pct = Math.min((spent / b.limit) * 100, 100);
            const over = spent > b.limit;

            return (
              <div key={b.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 14, color: "#e8e6f0", fontWeight: 500 }}>{b.category}</span>
                    {over && (
                      <span style={{
                        background: "rgba(239,68,68,0.15)", color: "#f87171",
                        fontSize: 11, padding: "2px 8px", borderRadius: 20, fontWeight: 500
                      }}>
                        ¡Límite superado!
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 13, color: over ? "#f87171" : "rgba(255,255,255,0.4)" }}>
                      {spent.toFixed(2)}€ / {b.limit.toFixed(2)}€
                    </span>
                    <button onClick={() => handleDelete(b.id)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "rgba(255,255,255,0.2)", fontSize: 13, transition: "color 0.2s"
                    }}
                      onMouseEnter={el => (el.currentTarget.style.color = "#ef4444")}
                      onMouseLeave={el => (el.currentTarget.style.color = "rgba(255,255,255,0.2)")}
                    >✕</button>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div style={{
                  width: "100%", height: 6,
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: 99, overflow: "hidden"
                }}>
                  <div style={{
                    width: `${pct}%`, height: "100%", borderRadius: 99,
                    background: over
                      ? "linear-gradient(90deg, #ef4444, #f87171)"
                      : pct > 75
                        ? "linear-gradient(90deg, #f59e0b, #fcd34d)"
                        : "linear-gradient(90deg, #7c3aed, #a78bfa)",
                    transition: "width 0.5s ease"
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Formulario */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12, alignItems: "end" }}>
        <input
          className={inputClass}
          placeholder="Categoría"
          value={category}
          onChange={e => setCategory(e.target.value)}
        />
        <input
          className={inputClass}
          placeholder="Límite €"
          type="number"
          value={limit}
          onChange={e => setLimit(e.target.value)}
        />
        <button type="submit" style={{
          background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
          color: "#fff", border: "none", borderRadius: 12,
          padding: "12px 20px", fontSize: 14, fontWeight: 600,
          cursor: "pointer", whiteSpace: "nowrap"
        }}>
          Guardar
        </button>
      </form>
    </div>
  );
}