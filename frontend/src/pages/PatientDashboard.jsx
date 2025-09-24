import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import PatientNavbar from "../components/PatientNavbar";
import API from "../utils/api";
import "./common.css"
import { toast } from "react-toastify";
import Avatar from "../components/Avatar";
import { loadRazorpayScript } from "../utils/loadRazorpay";

const PatientDashboard = () => {
  const [specialization, setSpecialization] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingData, setBookingData] = useState({ date: "", time: "" });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [editReviewId, setEditReviewId] = useState(null);
  const [newReviewbtn, setReviewbtn] = useState(true);

  const [doctorReviews, setDoctorReviews] = useState({});
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user ? user.id : null;

  const deleteReFetch = async () => {
    doctors.forEach(doc => {
      fetchDoctorReviews(doc._id);
    });
  }
  const handleEdit = (id) => {
    const review = doctorReviews[selectedDoctor._id].find(r => r._id === id);
    if (review) {
      setRating(review.rating);
      setComment(review.comment);
      setEditReviewId(id); // tells modal we're editing
      setShowFeedbackModal(true);
      setReviewbtn(false);
    }
  };
  const handleUpdateReview = async () => {
    if (!editReviewId) {
      toast.error("No review selected to edit.");
      return;
    }

    try {
      const res = await API.put(`/reviews/${editReviewId}`, {
        rating,
        comment
      });

      toast.success(res.data.message);
      setShowFeedbackModal(false);
      setRating(0);
      setComment("");
      setEditReviewId(null);
      fetchDoctorReviews(selectedDoctor._id);
    } catch (err) {
      toast.error("Failed to edit review: " + (err.response?.data?.message || err.message));
    }
  };


  const handleDelete = async (id) => {
    try {
      const res = await API.delete(`/reviews/${id}`);
      toast.success(res.data.message);
      await deleteReFetch();

    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete review" + err.message);
    }
  };


  const fetchDoctorReviews = async (doctorId) => {
    try {
      const res = await API.get(`/reviews/doctor/${doctorId}`);
      setDoctorReviews(prev => ({ ...prev, [doctorId]: res.data }));
    } catch (err) {
      console.error("Failed to load reviews for", doctorId, err);
      console.error("Failed to load reviews for", doctorId);
    }
  };


  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          onClick={() => setRating(i)}
          className={`cursor-pointer text-2xl ${i <= rating ? "text-yellow-400" : "text-gray-400"}`}
        >
          ★
        </span>
      );
    }
    return stars;
  };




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
      if (!err.response?.data?.message?.toLowerCase().includes("token")) {
        toast.error(err.response?.data?.message || "Failed to fetch doctor details" + err.message);
      }
    }
  };

  const fetchHistory = async () => {
    const id = getPatientId();
    if (!id) return;
    try {
      const res = await API.get(`/patient/${id}/history`);
      setHistory(res.data);
    } catch (err) {
      if (!err.response?.data?.message?.toLowerCase().includes("token"))
        toast.error(err.response?.data?.message || "Failed to fetch appointment history" + err.message);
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
    const loadInitialData = async () => {
      await fetchDoctors();
      await fetchHistory();
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (doctors.length > 0) {
      doctors.forEach(doc => {
        fetchDoctorReviews(doc._id);
      });
    }
  }, [doctors]);


  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  return (
    <div>
      <PatientNavbar />
      <div className="p-4 flex flex-col gap-8 md:grid md:grid-cols-2 mt-20">
        {/* Left Side - Doctor Search */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">🔍 Browse Doctors</h2>

          <form onSubmit={handleSearch} className="mb-6 flex space-x-4">
            <input
              type="text"
              value={specialization}
              required
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Enter specialization (e.g. cardiologist)"
              className="md:border border-gray-300 px-4 py-2 rounded w-full "
            />
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
              Search
            </button>
          </form>
          <div className="grid gap-4">
            {doctors.length > 0 ? (
              doctors.map((doc) => (
                <div key={doc._id} className="border rounded-lg p-4 shadow-sm bg-white task-card">
                  <h3 className="text-lg font-bold text-blue-700 flex items-center">
                    <span className="mr-2">
                      <Avatar src={doc.profileImage} size={40} />
                    </span>
                    Dr. {doc.name}
                  </h3>
                  <p className="text-gray-600 font-semibold mt-3">Specialization: {doc.specialization || "N/A"}</p>

                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => {
                        setSelectedDoctor(doc);
                        setShowModal(true);
                      }}
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Book Appointment
                    </button>

                    <button
                      onClick={() => {
                        setSelectedDoctor(doc);
                        setShowFeedbackModal(true);
                      }}
                      className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                    >
                      Give Feedback
                    </button>
                  </div>

                  {/* 💬 Top 3 Reviews */}


                  {doctorReviews[doc._id] && doctorReviews[doc._id].length > 0 && (

                    <div className="mt-2 text-sm bg-gray-100 p-2 rounded">
                      <p className="font-medium text-gray-700">Recent Reviews:</p>
                      {doctorReviews[doc._id].slice(0, 3).map((r, index) => (
                        <div key={index} className="border-b py-1">
                          <span className="font-semibold text-gray-800">{r.patient?.name || "Anonymous"}</span> -
                          <span className="text-yellow-500 ml-1">{"★".repeat(r.rating)}</span>
                          <p className="text-gray-600 italic">{r.comment}</p>
                          {String(r.patient?._id) === userId && (
                            <div className="flex space-x-2 mt-2">
                              <button
                                className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                                onClick={() => handleEdit(r._id)}
                              >
                                Edit
                              </button>
                              <button
                                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                                onClick={() => handleDelete(r._id)}
                              >
                                Delete
                              </button>
                            </div>
                          )}




                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>No doctors found.</p>
            )}
          </div>

          {/* 🪟 Feedback Modal */}
          {showFeedbackModal && selectedDoctor && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative">
                <button
                  className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl"
                  onClick={() => setShowFeedbackModal(false)}
                >
                  ✕
                </button>

                <h3 className="text-xl font-bold mb-4 text-blue-700">
                  Feedback for Dr. {selectedDoctor.name}
                </h3>

                <div className="mb-4 flex space-x-1">{renderStars()}</div>

                <textarea
                  rows="4"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your feedback here..."
                  className="w-full border rounded p-2 mb-4"
                />

                {newReviewbtn ? <button
                  onClick={() => {
                    // TODO: Send rating and comment to backend
                    API.post("/reviews/submit", {
                      doctor: selectedDoctor._id,
                      rating,
                      comment,
                    })
                      .then((res) => {
                        toast.success(res.data.message);
                        setShowFeedbackModal(false);
                        fetchDoctorReviews(selectedDoctor._id); // refresh reviews
                        setRating(0);
                        setComment("");
                      })
                      .catch((err) => {
                        toast.error("Failed to submit feedback: " + (err.response?.data?.message || err.message));
                      });
                    setTimeout(() => {
                      toast.success("Thanks for your feedback!");
                    }, 3100);
                    setShowFeedbackModal(false);
                    setRating(0);
                    setComment("");
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Submit Feedback
                </button>
                  : <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" onClick={handleUpdateReview}>
                    Update Feedback
                  </button>}
              </div>
            </div>
          )}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 transition-all duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in p-6">

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-2xl px-6 py-4 mb-6">
              <h3 className="text-xl font-semibold text-center">
                Book Appointment with <br />
                Dr. {selectedDoctor.name}
              </h3>
            </div>

            {/* Form */}
            <div className="space-y-4">
              <input
                type="date"
                name="date"
                required
                value={bookingData.date}
                onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"

              />
              <input
                type="time"
                name="time"
                value={bookingData.time}
                onChange={(e) => setBookingData({ ...bookingData, time: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-md bg-gray-300 hover:bg-gray-400 text-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const isLoaded = await loadRazorpayScript();
                  if (!isLoaded) {
                    alert("Razorpay SDK failed to load. Are you online?");
                    return;
                  }

                  try {
                    // Step 1: Create Order
                    const { data: order } = await API.post("/payment/create-order", { amount: 1 });

                    const options = {
                      key: "rzp_test_yPcX4DfRzX1mKb", // Test Key
                      amount: order.amount,
                      currency: "INR",
                      name: "DocMeet",
                      description: "Doctor Appointment Fee",
                      order_id: order.id,
                      handler: async (response) => {
                        // Step 2: Verify Payment
                        const verifyRes = await API.post("/payment/verify-payment", {
                          ...response,
                          appointmentData: {
                            doctor: selectedDoctor._id,
                            patient: userId,
                            date: bookingData.date,
                            time: bookingData.time,
                            status: "pending",
                          },
                        });

                        toast.success(verifyRes.data.message);
                        setShowModal(false);
                        setBookingData({ date: "", time: "" });
                        fetchHistory();
                      },
                      prefill: {
                        name: user.name || "Test User",
                        email: user.email || "test@example.com",
                        contact: "+919999999999",
                      },
                      theme: {
                        color: "#3399cc",
                      },
                    };


                    const rzp = new window.Razorpay(options);
                    rzp.open();
                  } catch (err) {
                    console.error(err);
                    toast.error("Payment or Booking failed");
                  }
                }}
                className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
              >
                Pay & Book
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PatientDashboard;
