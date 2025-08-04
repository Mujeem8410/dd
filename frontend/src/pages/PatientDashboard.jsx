import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import PatientNavbar from "../components/PatientNavbar";
import API from "../utils/api";
import "./common.css"
import { toast } from "react-toastify";
import Avatar from "../components/Avatar";

const PatientDashboard = () => {
  const [specialization, setSpecialization] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingData, setBookingData] = useState({ date: "", time: "" });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const getPatientId = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const decoded = jwtDecode(token);
    return decoded.id;
  };

  const fetchDoctors = async () => {
    try {
      const res = await API.get(`/patient/finddoc/?specialization=${specialization}`);
      setDoctors(res.data);
    } catch (err) {
      toast.error("Failed to fetch doctors: " + (err.response?.data?.message || err.message));
    }
  };

  const fetchHistory = async () => {
    const id = getPatientId();
    if (!id) return;
    try {
      const res = await API.get(`/patient/${id}/history`);
      setHistory(res.data);
    } catch (err) {
      toast.error("Failed to fetch appointment history: " + (err.response?.data?.message || err.message));
      setHistory([]);
    }
  };

  const handleCancel = async (id) => {
    try {
      setLoading(true);
      const res = await API.delete(`/patient/appointments/cancel/${id}`);
      toast.success(res.data.message);
      fetchHistory();
    } catch (err) {
      toast.error("Failed to cancel appointment: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchHistory();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  return (
    <div>
      <PatientNavbar />
      <div className="p-4 flex flex-col gap-8 md:grid md:grid-cols-2">
        {/* Left Side - Doctor Search */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">🔍 Browse Doctors</h2>

          <form onSubmit={handleSearch} className="mb-6 flex space-x-4">
            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Enter specialization (e.g. cardiologist)"
              className="md:border border-gray-300 px-4 py-2 rounded w-full "
            />
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
              Search
            </button>
          </form>

          <div className="grid gap-4 ">
            {doctors.length > 0 ? (
              doctors.map((doc) => (
                <div key={doc._id} className="border rounded-lg p-4 shadow-sm bg-white task-card">
                  <h3 className="text-lg font-bold text-blue-700 flex  items-center"><span className="mr-2"><Avatar src={doc.profileImage} size={40} /></span>Dr. {doc.name}</h3>
                  <p className="text-gray-600 font-semibold">Specialization: {doc.specialization || "N/A"}</p>

                  <button
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setShowModal(true);
                    }}
                    className="mt-4 bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                  >
                    Book Appointment
                  </button>
                </div>
              ))
            ) : (
              <p>No doctors found.</p>
            )}
          </div>
        </div>

        {/* Right Side - Appointment History */}
        <div>
          <h2 className="text-xl font-bold mb-4 text-blue-700">📝 Appointment History</h2>

          {history.length === 0 ? (
            <p>No appointments found.</p>
          ) : (
            <div className="space-y-4">
              {history.map((a) => (
                <div
                  key={a._id}
                  className="bg-white border rounded-xl p-4 shadow-sm flex justify-between items-center task-card"
                >
                  <div>
                    <p><strong>Doctor:</strong> Dr. {a.doctor?.name}</p>
                    <p><strong>Date:</strong> {a.date}</p>
                    <p><strong>Time:</strong> {a.time}</p>
                    <p><strong>Status:</strong> {a.status}</p>
                  </div>

                  {a.status === "pending" && (
                    <button
                      onClick={() => handleCancel(a._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-10">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-xl font-bold mb-4 text-blue-700">
              Book with Dr. {selectedDoctor.name}
            </h3>

            <input
              type="date"
              name="date"
              value={bookingData.date}
              onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
              className="w-full mb-4 px-4 py-2 border rounded"
              required
            />
            <input
              type="time"
              name="time"
              value={bookingData.time}
              onChange={(e) => setBookingData({ ...bookingData, time: e.target.value })}
              className="w-full mb-4 px-4 py-2 border rounded"
              required
            />

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    const res = await API.post("/patient/appointments", {
                      doctorId: selectedDoctor._id,
                      date: bookingData.date,
                      time: bookingData.time,
                    });
                    toast.success(res.data.message);
                    setShowModal(false);
                    setBookingData({ date: "", time: "" });
                    fetchHistory();
                  } catch (err) {
                    toast.error(err.response?.data?.message || "Booking failed");
                  }
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Book
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
