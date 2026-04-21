import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest, authMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

// Obtener todos los gastos
router.get("/", async (req: AuthRequest, res: Response) => {
  const expenses = await prisma.expense.findMany({
    where: { userId: req.userId! },
    orderBy: { date: "desc" },
  });
  res.json(expenses);
});

// Crear gasto
router.post("/", async (req: AuthRequest, res: Response) => {
  const { title, amount, category, date } = req.body;

  const expense = await prisma.expense.create({
    data: {
      title,
      amount,
      category,
      ...(date && { date: new Date(date) }),
      userId: req.userId!,
    },
  });

  res.status(201).json(expense);
});

// Eliminar gasto
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const id = String(req.params["id"]);

  await prisma.expense.delete({
    where: { id, userId: req.userId! },
  });

  res.json({ message: "Gasto eliminado" });
});


// Editar gasto
router.put("/:id", async (req: AuthRequest, res: Response) => {
  const id = String(req.params["id"]);
  const { title, amount, category, date } = req.body;

  const expense = await prisma.expense.update({
    where: { id, userId: req.userId! },
    data: {
      title,
      amount,
      category,
      ...(date && { date: new Date(date) }),
    },
  });

  res.json(expense);
});


export default router;