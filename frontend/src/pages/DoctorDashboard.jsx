import { toast } from "react-toastify";
import React, { useEffect, useState } from "react";
import API from "../utils/api"; 
import DoctorNavbar from "../components/DoctorNavbar";
import AppointmentCard from "../components/AppointmentCard";
import Footer from "../components/Footer";

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const res = await API.get("/doctor/appointments");
      setAppointments(res.data);
    } catch (err) {
      if (!err.response?.data?.message?.toLowerCase().includes("token")){
        toast.error(err.response?.data?.message || "Error fetching appointments");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDoctorVideoCall = async (roomId) => {
    try {
      const accessRes = await API.get(`/video/check-access/${roomId}`);
      
      if (accessRes.data.accessible) {
        window.open(`/doctor/video-call/${roomId}`, '_blank', 'width=1200,height=700');
      } else {
        toast.info(accessRes.data.message);
      }
    } catch (error) {
      console.error('Video call access error:', error);
      toast.error('Cannot start video call at this time');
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
              <div key={appt._id} className="border rounded-lg p-4 bg-white shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">Patient: {appt.patient?.name}</h3>
                    <p><strong>Date:</strong> {appt.date}</p>
                    <p><strong>Time:</strong> {appt.startTime} - {appt.endTime}</p>
                    <p><strong>Type:</strong> 
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        appt.appointmentType === 'video' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {appt.appointmentType === 'video' ? '📹 Video' : '🏥 Clinic'}
                      </span>
                    </p>
                    <p><strong>Status:</strong> 
                      <span className={`ml-2 font-semibold ${
                        appt.status === 'confirmed' ? 'text-green-600' :
                        appt.status === 'pending' ? 'text-yellow-600' :
                        appt.status === 'completed' ? 'text-blue-600' :
                        'text-gray-600'
                      }`}>
                        {appt.status.toUpperCase()}
                      </span>
                    </p>
                    {appt.symptoms && (
                      <p><strong>Symptoms:</strong> {appt.symptoms}</p>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2 ml-4">
                    {appt.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            try {
                              await API.put(`/doctor/appointments/${appt._id}/confirmed`);
                              toast.success("Appointment confirmed");
                              fetchAppointments();
                            } catch (err) {

                              toast.error("Failed to confirm appointment");
                              console.error(err);
                            }
                          }}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              await API.put(`/doctor/appointments/${appt._id}/reject`);
                              toast.success("Appointment rejected");
                              fetchAppointments();
                            } catch (err) {
                              console.error(err);
                              toast.error("Failed to reject appointment");
                            }
                          }}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {/* Video Call Button for confirmed video appointments */}
                    {appt.appointmentType === 'video' && appt.status === 'confirmed' && (
                      <button
                        onClick={() => handleDoctorVideoCall(appt.roomId)}
                        className="bg-purple-600 text-white px-3 py-2 rounded text-sm hover:bg-purple-700 flex items-center gap-2"
                      >
                        📹 Start Video Call
                      </button>
                    )}

                    {appt.status === 'confirmed' && (
                      <button
                        onClick={async () => {
                          try {
                            await API.put(`/doctor/appointments/${appt._id}/complete`);
                            toast.success("Appointment marked as completed");
                            fetchAppointments();
                          } catch (err) {
                            console.error(err);
                            toast.error("Failed to complete appointment");
                          }
                        }}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />  
    </div>
  );
};

export default DoctorDashboard;