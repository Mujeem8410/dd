import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import UserAvatar from "../components/UserAvatar";
const DoctorNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  return (
    <nav className="bg-white text-white px-6 py-3 flex justify-between items-center shadow-md fixed w-full z-50 top-0">
      <h1 className="text-2xl font-bold cursor-pointer text-red-600" onClick={() => navigate("/doctor/dashboard")}>
        DocMeet - Doctor Panel
      </h1>
      <span><UserAvatar name={JSON.parse(localStorage.getItem("user"))?.name} /></span>

      <div className="space-x-4">
        {/* You can add more links here if needed */}
        <button
          onClick={handleLogout}
          className="bg-gray-400 text-xl hover:bg-gray-500 px-3 py-1 rounded transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default DoctorNavbar;
