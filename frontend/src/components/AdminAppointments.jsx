import React, { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import API from "../utils/api";
import { toast } from "react-toastify"; 
import { Link } from "react-router-dom";
import { saveAs } from "file-saver";
import Footer from "../components/Footer";


const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const res = await API.get("/admin/appointments");
      
      setAppointments(res.data);
    } catch (err) {
   if (!err.response?.data?.message?.toLowerCase().includes("token"))
      toast.error(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleExportAppointments = async () => {
  try {
    const res = await API.get("/admin/export/appointments", {
      responseType: "blob",
    });

    saveAs(res.data, "appointments.csv");
  } catch (err) {
    console.error("Export failed:", err);
  }
};

  return (
    <div className=" mt-20">
      <AdminNavbar />
     <div className="p-6">
            <div className="flex justify-between items-center ">
              <Link to="/admin/dashboard" className="bg-blue-400 text-white px-4 py-2 rounded-md">Dashboard</Link>
              <h1 className="text-2xl font-bold text-red-700 mb-4 mx-2">Manage Appointment
    
              </h1>
             <button onClick={handleExportAppointments} className="bg-blue-400 text-white px-4 py-2 rounded">
              Export Apmt CSV
            </button>
              </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border text-sm text-left mt-2">
            <thead className="bg-blue-100 text-xl">
              <tr>
                <th className="px-4 py-2 border">Doctor</th>
                <th className="px-4 py-2 border">Patient</th>
                <th className="px-4 py-2 border">Date</th>
                <th className="px-4 py-2 border">Time</th>
                <th className="px-4 py-2 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a._id} className="border-t text-base">
                  <td className="px-4 py-2">
                    Dr.{a.doctor?.name} <br />
                    <span className="text-xs text-black-500  font-semibold">{a.doctor?.email}</span>
                  </td>
                  <td className="px-4 py-2">
                    {a.patient?.name} <br />
                    <span className="text-xs text-gray-500">{a.patient?.email}</span>
                  </td>
                  <td className="px-4 py-2">{a.date}</td>
                  <td className="px-4 py-2">{a.time}</td>
                  <td className="px-4 py-2 capitalize">{a.status}</td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr><td colSpan={5} className="text-center py-4">No appointments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminAppointments;
