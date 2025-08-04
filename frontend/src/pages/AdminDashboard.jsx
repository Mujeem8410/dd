import React from "react";
import AdminNavbar from "../components/AdminNavbar";

const AdminDashboard = () => {
  return (
    <div>
      <AdminNavbar />
      <div className="p-6" style={{marginTop:"15vh"}}>
        <h1 className="text-3xl font-bold text-blue-700 mb-6">Admin Dashboard</h1>
        <p className="text-gray-600">Welcome, Admin! Use the navbar to manage users and appointments.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
