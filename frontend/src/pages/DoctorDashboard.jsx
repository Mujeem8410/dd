import { toast } from "react-toastify";
import React, { useEffect, useState } from "react";
import API from "../utils/api"; 
import DoctorNavbar from "../components/DoctorNavbar";
import Footer from "../components/Footer";

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  
  const [showModal, setShowModal] = useState(false);
  const [currentAppt, setCurrentAppt] = useState(null); 
  const [prescriptionText, setPrescriptionText] = useState('');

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

  
  const handleFinalComplete = async () => {
    if (currentAppt.appointmentType === 'video' && !prescriptionText.trim()) {
      toast.error("Please write the prescription before completing a video appointment.");
      return;
    }
    
    try {
      
      const payload = currentAppt.appointmentType === 'video' ? { prescription: prescriptionText } : {};

      await API.put(`/doctor/appointments/${currentAppt._id}/completed`, payload);
      
      if (currentAppt.appointmentType === 'video') {
        toast.success("Appointment completed and prescription sent via email.");
      } else {
        toast.success("Appointment marked as completed.");
      }
      
    } catch (err) {
      console.error(err);
    
      toast.error("Failed to complete appointment.");
    } finally {
      
      setShowModal(false);
      setPrescriptionText('');
      setCurrentAppt(null);
      fetchAppointments();
    }
  };


  const openCompleteModal = (appt) => {
    setCurrentAppt(appt);
    setPrescriptionText('');
    setShowModal(true);
  }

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
                      // 💡 UPDATED: Calls the modal opener
                      <button
                        onClick={() => openCompleteModal(appt)}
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
      
      {/* 💡 NEW MODAL COMPONENT */}
      {showModal && currentAppt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              Finalize Appointment: {currentAppt.patient?.name}
            </h3>
            
            {currentAppt.appointmentType === 'video' && (
              <>
                <p className="text-sm text-gray-600 mb-2">
                  Write the **Prescription** details to be sent to the patient via email.
                </p>
                <textarea
                  value={prescriptionText}
                  onChange={(e) => setPrescriptionText(e.target.value)}
                  placeholder="e.g., Medicine A (1-0-1), rest for 3 days, follow-up after 1 week."
                  rows="8"
                  className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:ring-blue-500 focus:border-blue-500 resize-none"
                />
              </>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition duration-150"
              >
                Cancel
              </button>
              <button
                onClick={handleFinalComplete}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-150"
              >
                {currentAppt.appointmentType === 'video' ? 'Complete & Send Prescription' : 'Complete Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />  
    </div>
  );
};

export default DoctorDashboard;