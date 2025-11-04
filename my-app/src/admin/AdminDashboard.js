import React, { useEffect, useState } from "react";
import axios from "axios";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const Card = ({ title, value }) => (
  <div className="card p-3" style={{ minWidth: 150, marginRight: 12 }}>
    <div style={{ fontSize: 14, color: "#555" }}>{title}</div>
    <div style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
  </div>
);

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, customers: 0 });
  const [chartData, setChartData] = useState([]);

  // 🔹 Fetch Orders
  const fetchData = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/orders");
      const data = res.data || [];
      setOrders(data);

      const totalOrders = data.length;
      const totalRevenue = data.reduce((s, o) => s + (o.total_amount || o.totalAmount || 0), 0);
      const customers = new Set(data.map((o) => o.user_email || o.userEmail)).size;
      setStats({ totalOrders, totalRevenue, customers });

      const byStatus = {};
      data.forEach((o) => {
        const s = o.status || "unknown";
        byStatus[s] = (byStatus[s] || 0) + 1;
      });
      const cd = Object.keys(byStatus).map((k) => ({ name: k, value: byStatus[k] }));
      setChartData(cd);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔹 Parse items safely
  const parseItems = (order) => {
    try {
      if (!order.items) return [];
      if (typeof order.items === "string") return JSON.parse(order.items);
      if (Array.isArray(order.items)) return order.items;
      return [];
    } catch (e) {
      console.error("parse items error", e);
      return [];
    }
  };

  // 🔹 DELETE function
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/orders/${id}`);
      alert("Order deleted successfully!");
      fetchData(); // refresh after delete
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete order.");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: "#FF8042" }}>🌿 Admin Dashboard</h2>

      <div style={{ display: "flex", marginTop: 12 }}>
        <Card title="Total Orders" value={stats.totalOrders} />
        <Card title="Total Customers" value={stats.customers} />
        <Card title="Total Revenue" value={"₹" + stats.totalRevenue} />
      </div>

      <div style={{ display: "flex", marginTop: 24 }}>
        <div style={{ flex: 1, marginRight: 24 }}>
          <h4>Orders</h4>
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>User</th>
                  <th>Time</th>
                  <th>Action</th> {/* ✅ New column */}
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && (
                  <tr>
                    <td colSpan="7">No orders found.</td>
                  </tr>
                )}
                {orders.map((o, i) => {
                  const items = parseItems(o);
                  return (
                    <tr key={o.id || i}>
                      <td>{i + 1}</td>
                      <td>{o.id || o.orderId}</td>
                      <td>
                        <ul style={{ paddingLeft: 18 }}>
                          {items.map((it, idx) => (
                            <li key={idx}>{it.itemName || it.name || JSON.stringify(it)}</li>
                          ))}
                        </ul>
                      </td>
                      <td>₹{o.total_amount ?? o.totalAmount ?? 0}</td>
                      <td>{o.user_email ?? o.userEmail}</td>
                      <td>{o.order_time ?? o.orderTime ?? "-"}</td>
                      <td>
                        <button
                          onClick={() => handleDelete(o.id || o.orderId)}
                          style={{
                            background: "#dc3545",
                            color: "white",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "6px",
                            cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ width: 320 }}>
          <h4>Orders by status</h4>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
