import { useState } from "react";
import API from "../utils/api";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";
import Navbar from "../AuPublic/Navbar";
import { toast } from "react-toastify";

window.onload = () => {
  const user = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  const loginTime = localStorage.getItem("loginTime");
  const currentPath = window.location.pathname;

  // Only run this logic on the home page
  if (currentPath === "/login") {
    if (user && token && loginTime) {
      
      const now = Date.now();
      const MAX_SESSION_DURATION =   48*60*60*1000; // 48 hours

      const role = JSON.parse(user).role;
      
    

      if (now - loginTime <= MAX_SESSION_DURATION) { 
        // Session is still valid
        window.location.href = `/${role}/dashboard`;
      } else {
        // Session expired
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("loginTime");
        // stay on home (or redirect to login if you want)
      }
    }
  }
};


function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/login", formData);

      // Store token in localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("loginTime", Date.now()); 

      toast.success("Login successful! ✅");

      // Redirect based on role
      if (res.data.user.role === "patient") navigate("/patient/dashboard");
      else if (res.data.user.role === "doctor") navigate("/doctor/dashboard");
      else if (res.data.user.role === "admin") navigate("/admin/dashboard");

    } catch (err) {
      const msg = err.response?.data?.message || "Login failed ❌";
      toast.error(msg);
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex justify-center items-center min-h-screen">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md"
        >
          <h2 className="text-2xl font-bold mb-4 text-center text-blue-600">
            Login to DocMeet
          </h2>

          <label className="block mb-2 font-medium">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full mb-4 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />

          <label className="block mb-2 font-medium">Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full mb-6 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
          
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Login
          </button>
          <p className="text-sm text-center mt-4">
          <Link to="/forgot-password" className="text-blue-600 hover:underline">
            Forgot Password?
          </Link>
        </p>

        </form>
        

      </div>
    </>
  );
}

export default Login;
