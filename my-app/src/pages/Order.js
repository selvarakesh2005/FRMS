import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (user?.email) {
          const res = await axios.get(`http://localhost:8080/api/orders/${user.email}`);
          console.log("✅ API Response:", res.data);

          // Handle both array or single object response
          const fetched = Array.isArray(res.data) ? res.data : [res.data];
          setOrders(fetched);
        }
      } catch (error) {
        console.error("❌ Failed to fetch orders:", error);
      }
    };

    fetchOrders();
  }, [user?.email]);

  return (
    <div style={{ padding: "60px 20px", backgroundColor: "#fff9f0", minHeight: "100vh" }}>
      <div style={{ maxWidth: "800px", margin: "auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-center mb-5 text-primary fw-bold">🧾 Your Orders</h2>

          {orders.length > 0 ? (
            orders.map((order, i) => {
              // ✅ parse items safely
              console.log("Order data:", order);

              let items = [];
try {
  if (typeof order.items === "string") {
    items = JSON.parse(order.items);
  } else if (Array.isArray(order.items)) {
    items = order.items;
  } else {
    console.log("Unknown items type:", order.items);
  }
} catch (e) {
  console.error("❌ JSON parse error:", e);
}


              return (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.02 }}
                  className="mb-4 p-4 bg-white shadow-sm rounded-4"
                  style={{ borderLeft: "6px solid #f57b09", borderRadius: "10px", backgroundColor:'#fff',boxShadow: '0 8px 20px rgba(0,0,0,0.08)',paddingLeft:'10px',paddingBottom:'10px' }}
                >
                  <h5 className="fw-bold mb-2">Order Id #{i + 1}</h5>
                  <div>
                    <strong>Items:</strong>
                    {items && items.length > 0 ? (
                      <ul className="mt-2 mb-0">
                        {items.map((item, index) => (
                          <li key={index}>{item.itemName || item.name}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted">No items found.</p>
                    )}
                  </div>
                  <div className="mt-3">
                    <strong>Total:</strong> ₹{order.totalAmount || 0}
                  </div>
                </motion.div>
              );
            })
          ) : (
            <p className="text-center text-muted mt-4">No orders found.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Order;