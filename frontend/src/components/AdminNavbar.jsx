import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import UserAvatar from "../components/UserAvatar";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center fixed w-full z-50 top-0  flex-wrap mb-4">
      <h1 className=" text-center md:text-2xl font-bold cursor-pointer text-red-600">DocMeet-Admin Panel</h1>
      <span><UserAvatar name={JSON.parse(localStorage.getItem("user"))?.name} /></span>

      <ul className="flex items-center md:flex space-x-6">
        <li><Link to="/admin/users" className="md:bg-slate-40 text-xl hover:bg-slate-50 px-3 py-1 rounded transition">Users</Link></li>
        <li><Link to="/admin/appointments" className="bg-slate-40 text-xl hover:bg-slate-50 px-3 py-1 rounded transition">Appointments</Link></li>
        <li><button onClick={handleLogout} className="bg-slate-40 text-xl hover:bg-slate-50 px-3 py-1 rounded transition">Logout</button></li>
      </ul>
    </nav>
  );
};

export default AdminNavbar;
