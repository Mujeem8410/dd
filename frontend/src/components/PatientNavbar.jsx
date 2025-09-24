import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import UserAvatar from "../components/UserAvatar"; 

const PatientNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  return (
    <nav className="bg-white text-white px-6 py-3 flex justify-between items-center shadow-md fixed w-full z-50 top-0 ">
      <h1 className="text-2xl font-bold cursor-pointer text-red-600">DocMeet - Patient Panel</h1>
       <span><UserAvatar name={JSON.parse(localStorage.getItem("user"))?.name} /></span>
      <ul className="flex gap-6 items-center">
        <li>
          <Link to="/patient/dashboard" className="bg-white text-blue-600 font-semibold px-4 py-1 rounded text-xl hover:bg-blue-100 transition">Dashboard</Link>
        </li>
        <li>
          <button
            onClick={handleLogout}
            className="bg-white text-blue-600 font-semibold px-4 py-1 rounded text-xl hover:bg-blue-100 transition"
          >
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default PatientNavbar;
