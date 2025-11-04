import React, { useState } from "react";
import axios from "axios";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
     
      const res = await axios.post("http://localhost:8080/api/admin/login", {
        email,
        password,
      });
      // Backend success => store token / admin info
      localStorage.setItem("admin", JSON.stringify(res.data));
      // redirect to admin dashboard
      window.location.href = "/admin/dashboard";
    } catch (err) {
      console.error("Admin login failed:", err.response || err);
      setMessage("❌ Invalid credentials");
    }
  };

  return (
    <div style={{ maxWidth: 500,maxHeight:700, margin: "40px auto", padding: 50,backgroundColor:'#f1faee',borderRadius:'20px'}}>
      <h2 style={{ color: "orange",textAlign:'center',marginBottom:'40px' }}>Admin Login</h2>
      <form onSubmit={handleLogin}>
        <div className="mb-2" style={{marginLeft:'90px'}}>
          Email Id:<input
            className="form-control w-50"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-2" style={{marginLeft:'90px'}}>
          Password:<input
            className="form-control w-50"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit" style={{marginLeft:'140px',marginTop:'30px'}}>Login</button>
      </form>

      {message && <p style={{ marginTop: 12, color: "crimson" }}>{message}</p>}
    </div>
  );
};

export default AdminLogin;
