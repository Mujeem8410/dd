import React, { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import API from "../utils/api";
import { toast } from "react-toastify";
import DashboardCharts from "../components/DashboardCharts";
import Footer from "../components/Footer";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    API.get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch((err) => {
        toast.error("Failed to load stats");
        console.error(err);
      });
  }, []);

  if (!stats) return <p className="text-center mt-20 text-gray-500">Loading dashboard...</p>;

  const cards = [
    { label: "Total Users", value: stats.totalUsers },
    { label: "Doctors", value: stats.totalDoctors },
    { label: "Patients", value: stats.totalPatients },
    { label: "Appointments", value: stats.totalAppointments },
    { label: "Reviews", value: stats.totalReviews },
    { label: "Today's Appointments", value: stats.todaysAppointments },
    { label: "Pending", value: stats.pendingAppointments },
    { label: "Confirmed", value: stats.confirmedAppointments },
  ];

  return (
    <div>
      <AdminNavbar />
      <div className="px-6 md:px-12 py-10 mt-[14vh]">
        <h1 className="text-4xl font-bold text-blue-700 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600 mb-8 text-lg">Welcome back! Here's the hospital summary overview.</p>

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((c, idx) => (
            <div key={idx} className="bg-white rounded-xl shadow-md border p-5 text-center transition hover:shadow-xl">
              <h3 className="text-gray-500 text-sm mb-1">{c.label}</h3>
              <p className="text-3xl font-semibold text-indigo-600">{c.value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="px-6 md:px-12 py-10">
        <h2 className="text-3xl font-bold text-red-700 mb-6">Analytics Overview</h2>
        <DashboardCharts />
        </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
