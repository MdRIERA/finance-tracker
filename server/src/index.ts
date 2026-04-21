import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth";
import expensesRouter from "./routes/expenses";
import budgetsRouter from "./routes/budgets";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});


app.use("/api/auth", authRouter);


app.use("/api/expenses", expensesRouter);

app.use("/api/budgets", budgetsRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});