const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("BudgetBrain AI backend is running");
});

app.get("/api/bills", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM bills ORDER BY due_date ASC");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching bills:", error);
    res.status(500).json({ error: "Failed to fetch bills" });
  }
});

app.get("/api/income", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM daily_income ORDER BY work_date DESC");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching income:", error);
    res.status(500).json({ error: "Failed to fetch income" });
  }
});

app.get("/api/dashboard", async (req, res) => {
  try {
    const [[billData]] = await db.query(`
      SELECT COALESCE(SUM(amount), 0) AS totalUnpaidBills
      FROM bills
      WHERE is_paid = FALSE
    `);

    const [[incomeData]] = await db.query(`
      SELECT COALESCE(AVG(net_income), 0) AS averageDailyNetIncome
      FROM daily_income
    `);

    const totalUnpaidBills = Number(billData.totalUnpaidBills);
    const averageDailyNetIncome = Number(incomeData.averageDailyNetIncome);

    const estimatedDaysNeeded =
      averageDailyNetIncome > 0
        ? totalUnpaidBills / averageDailyNetIncome
        : 0;

    res.json({
      totalUnpaidBills,
      averageDailyNetIncome,
      estimatedDaysNeeded: Number(estimatedDaysNeeded.toFixed(1)),
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

app.post("/api/bills", async (req, res) => {
  try {
    const { name, amount, due_date, category, priority } = req.body;

    await db.query(
      `
      INSERT INTO bills
      (name, amount, due_date, category, priority)
      VALUES (?, ?, ?, ?, ?)
      `,
      [name, amount, due_date, category, priority]
    );

    res.json({ message: "Bill added successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to add bill" });
  }
});

app.put("/api/bills/:id/pay", async (req, res) => {
  try {
    await db.query(
      `
      UPDATE bills
      SET is_paid = TRUE
      WHERE id = ?
      `,
      [req.params.id]
    );

    res.json({ message: "Bill marked paid" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update bill" });
  }
});

app.delete("/api/bills/:id", async (req, res) => {
  try {
    await db.query(
      `
      DELETE FROM bills
      WHERE id = ?
      `,
      [req.params.id]
    );

    res.json({ message: "Bill deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete bill" });
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`BudgetBrain AI backend running on port ${PORT}`);
});