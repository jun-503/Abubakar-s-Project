

import React, { useState, useEffect } from "react"
import {
  PlusCircle,
  Trash2,
  Edit2,
  TrendingUp,
  TrendingDown,
  DollarSign,
} from "lucide-react"
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts"
import Tesseract from 'tesseract.js';


const ExpenseTracker = () => {
  const [expenses, setExpenses] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
  })

  const categories = [
    "Food",
    "Transport",
    "Bills",
    "Shopping",
    "Entertainment",
    "Health",
    "Education",
    "Other",
  ]
  const [ocrProcessing, setOcrProcessing] = useState(false);


  const categoryColors = {
    Food: "#FF6384",
    Transport: "#36A2EB",
    Bills: "#FFCE56",
    Shopping: "#4BC0C0",
    Entertainment: "#9966FF",
    Health: "#FF9F40",
    Education: "#8E44AD",
    Other: "#C9CBCF",
  }

  /* -------------------- STORAGE -------------------- */
  useEffect(() => {
    const saved = localStorage.getItem("expenses")
    if (saved) setExpenses(JSON.parse(saved))
  }, [])

  const saveExpenses = (data) => {
    localStorage.setItem("expenses", JSON.stringify(data))
    setExpenses(data)
  }

  /* -------------------- FORM -------------------- */
  const handleSubmit = () => {
    if (!formData.description || !formData.amount) return

    if (editingExpense) {
      saveExpenses(
        expenses.map((e) =>
          e.id === editingExpense.id
            ? { ...formData, id: e.id, amount: +formData.amount }
            : e
        )
      )
    } else {
      saveExpenses([
        ...expenses,
        { ...formData, id: Date.now(), amount: +formData.amount },
      ])
    }

    setShowModal(false)
    setEditingExpense(null)
    setFormData({
      description: "",
      amount: "",
      category: "Food",
      date: new Date().toISOString().split("T")[0],
    })
  }

  /* -------------------- METRICS -------------------- */
  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const avg = expenses.length ? total / expenses.length : 0

  const categoryData = Object.entries(
    expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value }))

  /* -------------------- CHART HELPERS -------------------- */
  const getMonthlyTrend = () => {
    const map = {}
    expenses.forEach((e) => {
      const m = e.date.slice(0, 7)
      map[m] = (map[m] || 0) + e.amount
    })
    return Object.entries(map)
      .sort()
      .map(([month, amount]) => ({ month, amount }))
  }

  const getCategoryByMonth = () => {
    const map = {}
    expenses.forEach((e) => {
      const m = e.date.slice(0, 7)
      if (!map[m]) map[m] = {}
      map[m][e.category] = (map[m][e.category] || 0) + e.amount
    })
    return Object.entries(map).map(([month, cats]) => ({
      month,
      ...cats,
    }))
  }

  const getDailySpending = () => {
    const map = {}
    expenses.forEach((e) => {
      map[e.date] = (map[e.date] || 0) + e.amount
    })
    return Object.entries(map).map(([date, amount]) => ({
      date,
      amount,
    }))
  }

  const getTopExpenses = () =>
    [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5)

const handleOcrUpload = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setOcrProcessing(true);

  let timeout = setTimeout(() => {
    setOcrProcessing(false);
    alert('No data detected. Using default values.');
    setFormData({
      ...formData,
      description: '',
      amount: '',
      category: 'Food',
      date: new Date().toISOString().split('T')[0],
    });
  }, 10000); // 10 seconds timeout

  Tesseract.recognize(
    file,
    'eng',
    { logger: m => console.log(m) }
  ).then(({ data: { text } }) => {
    clearTimeout(timeout); // clear the timeout if OCR finishes
    console.log('OCR Text:', text);

    // Extract amount and date
    const amountMatch = text.match(/[\$]?(\d+(\.\d{1,2})?)/);
    const dateMatch = text.match(/(\d{4}-\d{2}-\d{2})/);

    if (!amountMatch && !dateMatch && !text.trim()) {
      alert('No data detected. Using default values.');
      setFormData({
        ...formData,
        description: '',
        amount: '',
        category: 'Food',
        date: new Date().toISOString().split('T')[0],
      });
    } else {
      setFormData({
        ...formData,
        description: text.split('\n')[0] || '',
        amount: amountMatch ? amountMatch[1] : '',
        date: dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0],
      });
      alert('OCR complete! Review the fields before saving.');
    }
  }).finally(() => setOcrProcessing(false));
};



  /* ==================== UI ==================== */
  return (
    <div className="container py-4">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">
          <DollarSign className="me-2" />
          Expense Tracker
        </h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <PlusCircle size={18} className="me-2" />
          Add Expense
        </button>
      </div>

      {/* STATS */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h6>Total Expenses</h6>
              <h3>${total.toFixed(2)}</h3>
              <TrendingDown className="text-danger" />
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h6>Transactions</h6>
              <h3>{expenses.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h6>Average Expense</h6>
              <h3>${avg.toFixed(2)}</h3>
              <TrendingUp className="text-success" />
            </div>
          </div>
        </div>
      </div>

      {/* ANALYTICS */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h4 className="mb-4">Expense Analytics</h4>

          <div className="row">
            <div className="col-lg-6 mb-4">
              <h6 className="text-muted">Expenses by Category</h6>
              <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    innerRadius={60}
                    outerRadius={100}
                    label
                  >
                    {categoryData.map((e, i) => (
                      <Cell key={i} fill={categoryColors[e.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            <div className="col-lg-6 mb-4">
              <h6 className="text-muted">Monthly Trend</h6>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getMonthlyTrend()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line dataKey="amount" stroke="#0d6efd" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12 mb-4">
              <h6 className="text-muted">Category per Month</h6>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={getCategoryByMonth()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  {categories.map((c) => (
                    <Bar
                      key={c}
                      dataKey={c}
                      stackId="a"
                      fill={categoryColors[c]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5>Recent Expenses</h5>
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th className="text-end">Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{e.description}</td>
                  <td>{e.category}</td>
                  <td className="text-end">${e.amount.toFixed(2)}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => {
                        setEditingExpense(e)
                        setFormData({ ...e, amount: e.amount.toString() })
                        setShowModal(true)
                      }}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() =>
                        saveExpenses(expenses.filter((x) => x.id !== e.id))
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal d-block bg-dark bg-opacity-50">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingExpense ? "Edit Expense" : "Add Expense"}
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Scan Receipt (OCR)</label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  onChange={handleOcrUpload}
                  disabled={ocrProcessing}
                />
                {ocrProcessing && <small className="text-muted">Processing receipt...</small>}
              </div>


              <div className="modal-body">
                <input
                  className="form-control mb-2"
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Amount"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                />
                <select
                  className="form-select mb-2"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="date"
                  className="form-control"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleSubmit}>
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExpenseTracker
