import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

interface Props {
  expenses: Expense[];
}

export default function ExpenseChart({ expenses }: Props) {
  // Gastos por categoría
  const categories = [...new Set(expenses.map((e) => e.category))];
  const byCategory = categories.map((cat) =>
    expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + e.amount, 0)
  );

  // Gastos por mes
  const byMonth: Record<string, number> = {};
  expenses.forEach((e) => {
    const month = new Date(e.date).toLocaleString("es-ES", { month: "short", year: "numeric" });
    byMonth[month] = (byMonth[month] ?? 0) + e.amount;
  });

  const doughnutData = {
    labels: categories,
    datasets: [
      {
        data: byCategory,
        backgroundColor: [
          "#6366f1", "#f59e0b", "#10b981", "#ef4444",
          "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6",
        ],
      },
    ],
  };
const chartOptions = {
  plugins: {
    legend: {
      labels: {
        color: "rgba(255,255,255,0.5)",
        font: { size: 12 },
      },
    },
  },
};

const barOptions = {
  plugins: {
    legend: {
      labels: {
        color: "rgba(255,255,255,0.5)",
        font: { size: 12 },
      },
    },
  },
  scales: {
    x: {
      ticks: { color: "rgba(255,255,255,0.35)" },
      grid: { color: "rgba(255,255,255,0.05)" },
    },
    y: {
      ticks: { color: "rgba(255,255,255,0.35)" },
      grid: { color: "rgba(255,255,255,0.05)" },
    },
  },
};
  const barData = {
    labels: Object.keys(byMonth),
    datasets: [
      {
        label: "Gastos por mes (€)",
        data: Object.values(byMonth),
        backgroundColor: "#6366f1",
        borderRadius: 6,
      },
    ],
  };

  if (expenses.length === 0) return null;

  return (
    <div style={{ display: "flex", gap: 40, marginBottom: 32, flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 250, maxWidth: 300 }}>
        <h4>Por categoría</h4>
        <Doughnut data={doughnutData} options={chartOptions} />
      </div>
      <div style={{ flex: 2, minWidth: 300 }}>
        <h4>Por mes</h4>
        <Bar data={barData} options={barOptions} />
      </div>
    </div>
  );
}