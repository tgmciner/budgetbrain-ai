import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [bills, setBills] = useState([]);

  const [form, setForm] = useState({
    name: "",
    amount: "",
    due_date: "",
    category: "",
    priority: "medium",
  });

  const cardStyle = {
  backgroundColor: "#1e1e2f",
  padding: "20px",
  borderRadius: "12px",
  marginBottom: "20px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
};

  const fetchData = async () => {
    const dashboardRes = await axios.get("http://localhost:4000/api/dashboard");
    const billsRes = await axios.get("http://localhost:4000/api/bills");

    setDashboard(dashboardRes.data);
    setBills(billsRes.data);
  };

  useEffect(() => {
    fetchData().catch((err) => console.error("Fetch error:", err));
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const addBill = async (e) => {
    e.preventDefault();

    await axios.post("http://localhost:4000/api/bills", {
      ...form,
      amount: Number(form.amount),
    });

    setForm({
      name: "",
      amount: "",
      due_date: "",
      category: "",
      priority: "medium",
    });

    fetchData();
  };

  const markPaid = async (id) => {
    await axios.put(`http://localhost:4000/api/bills/${id}/pay`);
    fetchData();
  };

  const deleteBill = async (id) => {
    await axios.delete(`http://localhost:4000/api/bills/${id}`);
    fetchData();
  };


const dailyGoal =
  dashboard?.estimatedDaysNeeded > 0
    ? (
        dashboard.totalUnpaidBills /
        dashboard.estimatedDaysNeeded
      ).toFixed(0)
    : 0;

const onTrack =
  dashboard?.averageDailyNetIncome >= dailyGoal;


  

if (!dashboard) return <h1>Loading BudgetBrain AI...</h1>;

return (
  <div style={{ padding: "30px", fontFamily: "Arial" }}>
    <h1>BudgetBrain AI</h1>
    <p>Your variable-income bill tracker for Uber-style income.</p>

    <section>
      <div style={cardStyle}>
        <h2>Total Unpaid Bills</h2>
        <p>${dashboard.totalUnpaidBills}</p>
      </div>

      <div style={cardStyle}>
        <h2>Average Daily Net Income</h2>
        <p>${dashboard.averageDailyNetIncome}</p>
      </div>

      <div style={cardStyle}>
        <h2>Estimated Work Days Needed</h2>
        <p>{dashboard.estimatedDaysNeeded} days</p>
      </div>
    </section>

    <section>
      <h2>AI Insights</h2>

      <p>
        You need to average approximately{" "}
        <strong>${dailyGoal}/day</strong>{" "}
        to cover your current unpaid bills.
      </p>

      {onTrack ? (
        <p style={{ color: "lightgreen" }}>
          You are currently on track based on your recent earnings.
        </p>
      ) : (
        <p style={{ color: "salmon" }}>
          Warning: your recent earnings are below the pace needed.
        </p>
      )}
    

      <hr />

      <section>
        <h2>Add New Bill</h2>

        <form onSubmit={addBill}>
          <input
            name="name"
            placeholder="Bill name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="amount"
            placeholder="Amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
            required
          />

          <input
            name="due_date"
            type="date"
            value={form.due_date}
            onChange={handleChange}
            required
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
          />

          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button type="submit">Add Bill</button>
        </form>
      </section>

      <hr />

      <section>
        <h2>Bills</h2>

        {bills.map((bill) => (
          <div
            key={bill.id}
            style={{
              border: "1px solid gray",
              padding: "15px",
              marginBottom: "10px",
              borderRadius: "8px",
            }}
          >
            <h3>{bill.name}</h3>
            <p>Amount: ${bill.amount}</p>
            <p>Due: {bill.due_date}</p>
            <p>Category: {bill.category}</p>
            <p>Priority: {bill.priority}</p>
            <p>Status: {bill.is_paid ? "Paid" : "Unpaid"}</p>

            {!bill.is_paid && (
              <button onClick={() => markPaid(bill.id)}>Mark Paid</button>
            )}

            <button onClick={() => deleteBill(bill.id)}>Delete</button>
          </div>
        ))}
      </section>
      </section>
    </div>
  );
}

export default App;