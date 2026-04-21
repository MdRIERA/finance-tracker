import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ExpenseChart from "../components/ExpenseChart";
import BudgetTracker from "../components/BudgetTracker";

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Alimentación: "#f97316", Transporte: "#3b82f6", Ocio: "#a855f7",
  Deporte: "#10b981", Salud: "#ef4444", Ropa: "#ec4899", Otros: "#6b7280",
};

function getCategoryColor(cat: string) {
  return CATEGORY_COLORS[cat] ?? "#6366f1";
}

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<{ id: string; category: string; limit: number }[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");

  const fetchExpenses = async () => {
    const res = await api.get("/expenses");
    setExpenses(res.data);
  };

  const fetchBudgets = async () => {
    const res = await api.get("/budgets");
    setBudgets(res.data);
  };

  useEffect(() => {
    fetchExpenses();
    fetchBudgets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/expenses/${editingId}`, {
        title, amount: parseFloat(amount), category, date,
      });
      setEditingId(null);
    } else {
      await api.post("/expenses", {
        title, amount: parseFloat(amount), category, date,
      });
    }
    setTitle(""); setAmount(""); setCategory(""); setDate("");
    fetchExpenses();
  };

  const handleEdit = (e: Expense) => {
    setEditingId(e.id);
    setTitle(e.title);
    setAmount(String(e.amount));
    setCategory(e.category);
    setDate(e.date.split("T")[0]);
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setTitle(""); setAmount(""); setCategory(""); setDate("");
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/expenses/${id}`);
    fetchExpenses();
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Filtros
  const categories = [...new Set(expenses.map(e => e.category))];
  const months = [...new Set(expenses.map(e => {
    const d = new Date(e.date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }))].sort().reverse();

  const filteredExpenses = expenses.filter(e => {
    const monthKey = (() => {
      const d = new Date(e.date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    })();
    const matchCat = filterCategory === "all" || e.category === filterCategory;
    const matchMonth = filterMonth === "all" || monthKey === filterMonth;
    return matchCat && matchMonth;
  });

  const inputClass = `
    w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white
    placeholder-white/30 focus:outline-none focus:border-violet-500
    transition-all duration-200
  `;

  const selectStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10, padding: "8px 12px",
    fontSize: 13, color: "#fff", cursor: "pointer"
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f13" }}>
      {/* Navbar */}
      <nav style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "18px 32px", display: "flex",
        justifyContent: "space-between", alignItems: "center",
        backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10,
        background: "rgba(15,15,19,0.85)"
      }}>
        <span className="font-display" style={{ fontSize: 20, letterSpacing: "-0.5px", color: "#fff" }}>
          finance<span style={{ color: "#a78bfa" }}>.</span>
        </span>
        <button onClick={() => { logout(); navigate("/login"); }}
          style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", background: "none", border: "none", cursor: "pointer" }}
          onMouseEnter={e => (e.currentTarget.style.color = "#ef4444")}
          onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}
        >salir →</button>
      </nav>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>

        {/* 1. Hero total */}
        <div style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #0f0f13 60%)",
          border: "1px solid rgba(167,139,250,0.2)", borderRadius: 24,
          padding: "40px 48px", marginBottom: 40, position: "relative", overflow: "hidden"
        }}>
          <div style={{
            position: "absolute", top: -60, right: -60, width: 200, height: 200,
            background: "radial-gradient(circle, rgba(167,139,250,0.15) 0%, transparent 70%)",
            borderRadius: "50%"
          }} />
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
            Total gastado
          </p>
          <p className="font-display" style={{ fontSize: 56, fontWeight: 800, color: "#fff", lineHeight: 1, letterSpacing: "-2px" }}>
            {total.toFixed(2)}<span style={{ color: "#a78bfa", fontSize: 36 }}>€</span>
          </p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginTop: 12 }}>
            {expenses.length} transacciones registradas
          </p>
        </div>

        {/* 2. Gráficas */}
<div style={{
  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 20, padding: 32, marginBottom: 32
}}>
  <ExpenseChart expenses={filteredExpenses} />
</div>

        {/* 3. Presupuestos */}
        <BudgetTracker expenses={expenses} budgets={budgets} onUpdate={fetchBudgets} />

        {/* 4. Transacciones */}
        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 20, overflow: "hidden", marginBottom: 32
        }}>
          {/* Cabecera con filtros */}
          <div style={{
            padding: "24px 32px", borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12
          }}>
            <p className="font-display" style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
              Transacciones
              {filteredExpenses.length !== expenses.length && (
                <span style={{ fontSize: 13, fontWeight: 400, color: "rgba(255,255,255,0.35)", marginLeft: 10 }}>
                  {filteredExpenses.length} de {expenses.length}
                </span>
              )}
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={selectStyle}>
                <option value="all" style={{ background: "#1a1a2e" }}>Todas las categorías</option>
                {categories.map(c => (
                  <option key={c} value={c} style={{ background: "#1a1a2e" }}>{c}</option>
                ))}
              </select>
              <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)} style={selectStyle}>
                <option value="all" style={{ background: "#1a1a2e" }}>Todos los meses</option>
                {months.map(m => {
                  const [year, month] = m.split("-");
                  const label = new Date(parseInt(year), parseInt(month) - 1).toLocaleString("es-ES", { month: "long", year: "numeric" });
                  return <option key={m} value={m} style={{ background: "#1a1a2e" }}>{label}</option>;
                })}
              </select>
            </div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                {["Título", "Categoría", "Fecha", "Cantidad", ""].map(h => (
                  <th key={h} style={{
                    padding: "12px 24px", textAlign: h === "Cantidad" ? "right" : "left",
                    fontSize: 11, color: "rgba(255,255,255,0.3)",
                    textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 500
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "40px 24px", textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: 14 }}>
                    No hay transacciones con estos filtros
                  </td>
                </tr>
              ) : filteredExpenses.map((e) => (
                <tr key={e.id}
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    background: editingId === e.id ? "rgba(167,139,250,0.05)" : "transparent",
                    transition: "background 0.15s"
                  }}
                  onMouseEnter={el => { if (editingId !== e.id) el.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                  onMouseLeave={el => { if (editingId !== e.id) el.currentTarget.style.background = "transparent"; }}
                >
                  <td style={{ padding: "16px 24px", fontSize: 14, color: "#e8e6f0", fontWeight: 500 }}>{e.title}</td>
                  <td style={{ padding: "16px 24px" }}>
                    <span style={{
                      background: `${getCategoryColor(e.category)}20`,
                      color: getCategoryColor(e.category),
                      padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500
                    }}>{e.category}</span>
                  </td>
                  <td style={{ padding: "16px 24px", fontSize: 13, color: "rgba(255,255,255,0.35)" }}>
                    {new Date(e.date).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td style={{ padding: "16px 24px", textAlign: "right", fontSize: 15, fontWeight: 600, color: "#fff" }}>
                    {e.amount.toFixed(2)}€
                  </td>
                  <td style={{ padding: "16px 24px", textAlign: "right" }}>
                    <button onClick={() => handleEdit(e)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "rgba(255,255,255,0.2)", fontSize: 14, marginRight: 12, transition: "color 0.2s"
                    }}
                      onMouseEnter={el => (el.currentTarget.style.color = "#a78bfa")}
                      onMouseLeave={el => (el.currentTarget.style.color = "rgba(255,255,255,0.2)")}
                    >✎</button>
                    <button onClick={() => handleDelete(e.id)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "rgba(255,255,255,0.2)", fontSize: 14, transition: "color 0.2s"
                    }}
                      onMouseEnter={el => (el.currentTarget.style.color = "#ef4444")}
                      onMouseLeave={el => (el.currentTarget.style.color = "rgba(255,255,255,0.2)")}
                    >✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 5. Formulario nuevo/editar gasto */}
        <div style={{
          background: editingId ? "rgba(167,139,250,0.05)" : "rgba(255,255,255,0.03)",
          border: editingId ? "1px solid rgba(167,139,250,0.3)" : "1px solid rgba(255,255,255,0.07)",
          borderRadius: 20, padding: 32, transition: "all 0.3s"
        }}>
          <p className="font-display" style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: "#fff" }}>
            {editingId ? "✎ Editando gasto" : "Nuevo gasto"}
          </p>
          <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <input className={inputClass} placeholder="Título" value={title} onChange={e => setTitle(e.target.value)} />
            <input className={inputClass} placeholder="Cantidad €" type="number" value={amount} onChange={e => setAmount(e.target.value)} />
            <input className={inputClass} placeholder="Categoría" value={category} onChange={e => setCategory(e.target.value)} />
            <input className={inputClass} type="date" value={date} onChange={e => setDate(e.target.value)} />
            <button type="submit" style={{
              gridColumn: editingId ? "1 / 2" : "1 / -1",
              background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
              color: "#fff", border: "none", borderRadius: 12,
              padding: "14px", fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "opacity 0.2s"
            }}
              onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
            >
              {editingId ? "Guardar cambios" : "Añadir gasto"}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} style={{
                background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)",
                border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12,
                padding: "14px", fontSize: 14, fontWeight: 600, cursor: "pointer"
              }}>
                Cancelar
              </button>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}