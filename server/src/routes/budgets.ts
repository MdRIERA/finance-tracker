import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest, authMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

// Obtener todos los presupuestos
router.get("/", async (req: AuthRequest, res: Response) => {
  const budgets = await prisma.budget.findMany({
    where: { userId: req.userId! },
  });
  res.json(budgets);
});

// Crear o actualizar presupuesto por categoría
router.post("/", async (req: AuthRequest, res: Response) => {
  const { category, limit } = req.body;

  const existing = await prisma.budget.findFirst({
    where: { userId: req.userId!, category },
  });

  if (existing) {
    const updated = await prisma.budget.update({
      where: { id: existing.id },
      data: { limit },
    });
    res.json(updated);
  } else {
    const budget = await prisma.budget.create({
      data: { category, limit, userId: req.userId! },
    });
    res.status(201).json(budget);
  }
});

// Eliminar presupuesto
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const id = String(req.params["id"]);
  await prisma.budget.delete({ where: { id, userId: req.userId! } });
  res.json({ message: "Presupuesto eliminado" });
});

export default router;