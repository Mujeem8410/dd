import { toast } from "react-toastify";
import React, { useEffect, useState } from "react";
import API from "../utils/api"; 
import DoctorNavbar from "../components/DoctorNavbar";
import AppointmentCard from "../components/AppointmentCard";
import Footer from "../components/Footer";


const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch doctor appointments on page load
  const fetchAppointments = async () => {
    try {
      const res = await API.get("/doctor/appointments");
    
      setLoading(true);
      setAppointments(res.data);
    } catch (err) {
          if (!err.response?.data?.message?.toLowerCase().includes("token")){
            toast.error(err.response?.data?.message || "Error fetching appointments");
          }
      
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  return (
    <div>
      <DoctorNavbar />

      <div className="p-6 mt-20">
        <h1 className="text-2xl font-bold mb-4 text-blue-700">Doctor Dashboard</h1>

        {loading ? (
          <p>Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p>No appointments yet.</p>
        ) : (
          <div className="space-y-4">
            {appointments.map((appt) => (
              <AppointmentCard
                key={appt._id}
                appointment={appt}
                refresh={fetchAppointments}
              />
            ))}
          </div>
        )}
      </div>
      <Footer />  
    </div>
  );
};

export default DoctorDashboard;
