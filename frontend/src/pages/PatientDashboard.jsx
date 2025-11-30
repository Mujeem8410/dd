import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import PatientNavbar from "../components/PatientNavbar";
import API from "../utils/api";
import "./common.css"
import { toast } from "react-toastify";
import Avatar from "../components/Avatar";
import AIRecommendation from "../components/AIRecommendation";
import Footer from "../components/Footer";

const PatientDashboard = () => {
  const [specialization, setSpecialization] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [editReviewId, setEditReviewId] = useState(null);
  const [newReviewbtn, setReviewbtn] = useState(true);
  const [doctorReviews, setDoctorReviews] = useState({});
  const [showAIRecommendation, setShowAIRecommendation] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [userMessage, setUserMessage] = useState("");
  const [appointmentType, setAppointmentType] = useState('clinic');

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user ? user.id : null;

  const handleVideoCallJoin = async (appointment) => {
    try {
      setLoading(true);
      const accessRes = await API.get(`/video/check-access/${appointment.roomId}`);
      const accessData = accessRes.data;

      if (accessData.accessible) {
        window.open(`/video-call/${appointment.roomId}`, '_blank', 'width=1200,height=700');
      } else {
        toast.info(accessData.message);
      }
    } catch (error) {
      console.error('Video call access error:', error);
      toast.error('Cannot join video call at this time');
    } finally {
      setLoading(false);
    }
  };

  const handleAIRecommendation = (recommendedDoctors) => {
    setDoctors(recommendedDoctors);
    setShowAIRecommendation(true);
  };

  const resetToAllDoctors = () => {
    setSpecialization("");
    fetchDoctors();
    setShowAIRecommendation(false);
  };

  const handleSendMessage = async () => {
    if (!userMessage.trim()) return;

    const newMessage = { text: userMessage, sender: 'user' };
    setChatMessages(prev => [...prev, newMessage]);
    setUserMessage("");

    try {
      setLoading(true);
      const res = await API.post("/chat/ai-chat", { message: userMessage });

      const aiResponse = {
        text: res.data.response,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, aiResponse]);
    } catch (err) {
      console.error("AI Chatbot error:", err);
      const errorMessage = {
        text: "Sorry, I'm having trouble responding. Please try again.",
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, errorMessage]);
      toast.error("Failed to get AI response");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const fetchAvailableSlots = async (doctorId) => {
    try {
      const res = await API.get(`/patient/doctor/${doctorId}/availability`);
      setAvailableSlots(res.data.availableSlots || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch available slots");
      setAvailableSlots([]);
    }
  };

  const handleBookAppointment = async (slot) => {
    try {
      setLoading(true);
      
      const appointmentData = {
        doctor: selectedDoctor._id,
        patient: userId,
        date: slot.date,
        time: `${slot.startTime} - ${slot.endTime}`,
        day: slot.day,
        startTime: slot.startTime,
        endTime: slot.endTime,
        status: "pending",
        appointmentType: appointmentType, 
        appointmentSource: "website"
      };

      const res = await API.post("/patient/appointments", appointmentData);

      if (appointmentType === 'video') {
        try {
          const videoRes = await API.post("/video/create-session", {
            appointmentId: res.data.appointment._id
          });
          res.data.appointment.roomId = videoRes.data.roomId;
          res.data.appointment.meetingLink = `/video-call/${videoRes.data.roomId}`;
        } catch (videoError) {
          console.error("Video session creation failed:", videoError);
          toast.warning("Appointment booked but video setup failed. Contact support.");
        }
      }

      await handleAdvancePayment(res.data.appointment._id);

    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  const handleAdvancePayment = async (appointmentId) => {
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    try {
      const fee = selectedDoctor?.consultationFee ? Number(selectedDoctor.consultationFee) : 500;
      const advancePercent = 0.3;
      const advanceAmount = Math.round(fee * advancePercent); 

      const { data: order } = await API.post("/payment/create-order", {
        amount: advanceAmount, 
        appointmentId,
        paymentType: "advance"
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_yPcX4DfRzX1mKb",
        amount: order.amount,
        currency: "INR",
        name: "DocMeet",
        description: `30% Advance for ${appointmentType === 'video' ? 'Video' : 'Clinic'} Appointment`,
        order_id: order.id,
        handler: async (response) => {
          try {
            await API.post("/payment/verify-payment", {
              ...response,
              appointmentId,
              paymentType: "advance"
            });

            toast.success(`30% Advance payment successful! ${appointmentType === 'video' ? 'Video call link will be available after doctor confirmation.' : 'Waiting for doctor confirmation.'}`);
            setShowModal(false);
            fetchHistory();
          } catch (error) {
            console.error("Advance payment verification error:", error);
            toast.error("Advance payment verification failed");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.mobile || "+919999999999",
        },
        theme: { color: "#3399cc" },
        modal: {
          ondismiss: function () {
            toast.info("Advance payment cancelled");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error("Advance payment initialization failed");
    }
  };

  const handleBalancePayment = async (appointmentId, balance) => {
    const appointment = history.find(a => a._id === appointmentId);

    if (!appointment) {
      toast.error("Appointment not found");
      return;
    }

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    try {
      const { data: order } = await API.post("/payment/create-order", {
        amount: balance, 
        appointmentId,
        paymentType: "balance"
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_yPcX4DfRzX1mKb",
        amount: order.amount,
        currency: "INR",
        name: "DocMeet",
        description: `70% Balance Payment for ${appointment.appointmentType === 'video' ? 'Video' : 'Clinic'} Appointment with Dr. ${appointment.doctor.name}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            await API.post("/payment/verify-payment", {
              ...response,
              appointmentId,
              paymentType: "balance"
            });

            toast.success("70% Balance payment successful! Appointment completed.");
            fetchHistory();
          } catch (error) {
            console.error("Balance payment verification error:", error);
            toast.error("Balance payment verification failed");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.mobile || "+919999999999",
        },
        theme: { color: "#ff6b35" },
        modal: {
          ondismiss: function () {
            toast.info("Balance payment cancelled");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error("Balance payment initialization failed");
    }
  };

  const deleteReFetch = async () => {
    doctors.forEach(doc => {
      fetchDoctorReviews(doc._id);
    });
  };

  const handleEdit = (id) => {
    const review = doctorReviews[selectedDoctor._id]?.find(r => r._id === id);
    if (review) {
      setRating(review.rating);
      setComment(review.comment);
      setEditReviewId(id);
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
        toast.error(err.response?.data?.message || "Failed to fetch doctor details");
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
        toast.error(err.response?.data?.message || "Failed to fetch appointment history");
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
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">🔍 Browse Doctors</h2>

            <button
              onClick={() => {
                if (showAIRecommendation) {
                  resetToAllDoctors();
                }
                setShowAIRecommendation(!showAIRecommendation);
              }}
              className={`px-4 py-2 rounded-lg transition ${showAIRecommendation
                ? 'bg-gray-600 text-white hover:bg-gray-700'
                : 'bg-green-600 text-white hover:bg-green-700'
                }`}
            >
              {showAIRecommendation ? '🔍 Show All Doctors' : '🤖 AI Recommendation'}
            </button>
          </div>

          {showAIRecommendation && (
            <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 font-semibold">
                🧠 AI Recommended Doctors based on your symptoms
              </p>
            </div>
          )}

          {showAIRecommendation && (
            <AIRecommendation onDoctorsFound={handleAIRecommendation} />
          )}

          {!showAIRecommendation && (
            <form onSubmit={handleSearch} className="mb-6 flex space-x-4">
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="Enter specialization (e.g. cardiologist)"
                className="md:border border-gray-300 px-4 py-2 rounded w-full"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Search
              </button>
            </form>
          )}

          <div className="grid gap-4 ">
            {doctors.length > 0 ? (
              doctors.map((doc) => {
                const reviews = doctorReviews[doc._id] || [];
                const avgRating = reviews.length > 0
                  ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
                  : 0;
                const totalReviews = reviews.length;

                return (
                  <div key={doc._id} className="border rounded-lg p-4 shadow-sm bg-white task-card">
                    <h3 className="text-lg font-bold text-blue-700 flex items-center">
                      <span className="mr-2">
                        <Avatar src={doc.profileImage} size={40} />
                      </span>
                      Dr. {doc.name}
                      {avgRating > 0 && (
                        <span className="ml-3 text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          ⭐ {avgRating} ({totalReviews} reviews)
                        </span>
                      )}
                    </h3>
                    <p className="text-gray-600 font-semibold mt-3">Specialization: {doc.specialization || "N/A"}</p>
                    <p className="text-sm text-gray-600">
                      <strong>Clinic:</strong> {doc.clinicName}
                    </p>
                    <p className="text-sm text-gray-600">
                      <strong>Address:</strong> {doc.clinicAddress}, {doc.city}
                    </p>
                    <p className="text-sm text-gray-600">
                      <strong>Experience:</strong> {doc.experience}
                    </p>
                    <p className="text-sm text-gray-600">
                      <strong>Fee:</strong> ₹{doc.consultationFee}
                    </p>
                    
                    <p className="text-sm text-gray-600 block md:hidden">
                      <strong>Advance (30%):</strong> ₹{Math.round((doc.consultationFee || 500) * 0.3)}
                    </p>

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => {
                          setSelectedDoctor(doc);
                          fetchAvailableSlots(doc._id);
                          setAppointmentType('clinic');
                          setShowModal(true);
                        }}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        View Available Slots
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
                );
              })
            ) : (
              <p className="text-gray-500 text-center py-8">
                {showAIRecommendation
                  ? "No AI recommended doctors found. Try describing different symptoms."
                  : "No doctors found. Try searching with different specialization."
                }
              </p>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4 text-blue-700">📝 Appointment History</h2>

          {history.length === 0 ? (
            <p className="text-gray-500">No appointments found.</p>
          ) : (
            <div className="space-y-4">
              {history.map((a) => {
                const fee = a.doctor?.consultationFee;
                const advance = Math.round(fee * 0.3);
                const balance = fee - advance;
                
                return (
                <div key={a._id} className="bg-white border rounded-xl p-4 shadow-sm task-card">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p><strong>Doctor:</strong> Dr. {a.doctor?.name}</p>
                        <span className={`px-2 py-1 rounded text-xs ${
                          a.appointmentType === 'video' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {a.appointmentType === 'video' ? '📹 Video' : '🏥 Clinic'}
                        </span>
                      </div>
                      
                      <p><strong>Date:</strong> {a.date}</p>
                      <p><strong>Time:</strong> {a.startTime} - {a.endTime}</p>
                      
                      {a.appointmentType === 'clinic' && (
                        <p><strong>Clinic:</strong> {a.doctor?.clinicName}</p>
                      )}
                      
                      {a.appointmentType === 'video' && a.status === 'confirmed' && (
                        <p className="text-purple-600 text-sm">
                          <strong>Video Link:</strong> Available 10 mins before appointment
                        </p>
                      )}

                      <p><strong>Status:</strong>
                        <span className={`ml-2 font-semibold ${a.status === 'confirmed' ? 'text-green-600' :
                            a.status === 'rejected' ? 'text-red-600' :
                              a.status === 'pending' ? 'text-yellow-600' :
                                a.status === 'completed' ? 'text-blue-600' :
                                  'text-gray-600'
                          }`}>
                          {a.status.toUpperCase()}
                          
                          {a.paymentId && a.status === 'pending' && (
                            <span className="text-orange-600"> • 30% ADVANCE PAID</span>
                          )}
                          {a.paymentId && a.status === 'confirmed' && (
                            <span className="text-orange-600"> • 30% ADVANCE PAID</span>
                          )}
                          {a.status === 'completed' && (
                            <span className="text-green-600"> • 100% PAID</span>
                          )}
                        </span>
                      </p>

                      {a.paymentId && (
                        <div className="mt-2 text-sm">
                          {a.status === 'pending' && (
                            <p className="text-orange-600">
                              30% Advance Paid (₹{advance}) • Waiting for doctor confirmation
                            </p>
                          )}
                          {a.status === 'confirmed' && (
                            <p className="text-orange-600">
                              30% Advance Paid (₹{advance}) • Pay {Math.round(100 * (balance / fee))}% ({`₹${balance}`}) balance to complete
                            </p>
                          )}
                          {a.status === 'completed' && (
                            <p className="text-green-600">
                              100% Payment Completed (₹{fee}) • Appointment finished
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-4 mt-2 mr-2">
                      {a.appointmentType === 'video' && a.status === 'confirmed' && (
                        <button
                          onClick={() => handleVideoCallJoin(a)}
                          disabled={loading}
                          className="bg-purple-600 text-white px-3 py-2 rounded text-sm hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                        >
                          {loading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Checking...
                            </>
                          ) : (
                            <>
                              📹 Join Video Call
                            </>
                          )}
                        </button>
                      )}

                      {a.status === "pending" && !a.paymentId && (
                        <button
                          onClick={() => handleCancel(a._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50 text-sm"
                          disabled={loading}
                        >
                          Cancel
                        </button>
                      )}

                      {a.status === "pending" && a.paymentId && (
                        <div className="text-center">
                          <span className="text-orange-600 font-semibold text-sm">30% Paid</span>
                          <p className="text-xs text-gray-500 mt-1">Wait for Doctor</p>
                        </div>
                      )}

                      {a.status === "confirmed" && a.paymentId && (
                        <button
                          onClick={() => handleBalancePayment(a._id, balance)}
                          className="bg-orange-600 text-white px-3 py-1 rounded hover:bg-orange-700 text-sm"
                        >
                          Pay 70% Balance
                        </button>
                      )}

                      {a.status === "completed" && (
                        <div className="text-center">
                          <span className="text-green-600 font-semibold text-sm"> Completed</span>
                          <p className="text-xs text-gray-500 mt-1">Fully Paid</p>
                        </div>
                      )}

                      {a.status === "rejected" && a.paymentId && (
                        <div className="text-center">
                          <span className="text-red-600 font-semibold text-sm">Rejected</span>
                          <p className="text-xs text-gray-500 mt-1">Refund Initiated</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowChatbot(true)}
          className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 flex items-center justify-center"
          style={{ width: '60px', height: '60px' }}
        >
          <span className="text-xl">🤖</span>
        </button>
      </div>

      {showModal && selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-2xl px-6 py-4 mb-6">
              <h3 className="text-xl font-semibold text-center">
                Book Appointment - Dr. {selectedDoctor.name}
              </h3>
              <p className="text-sm text-center opacity-90 mt-1">
                {selectedDoctor.specialization}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Consultation Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setAppointmentType('clinic')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    appointmentType === 'clinic'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xl mb-1">🏥</div>
                  <div className="font-semibold text-sm">Clinic Visit</div>
                  <div className="text-xs text-gray-500 mt-1">Visit clinic</div>
                </button>

                <button
                  onClick={() => setAppointmentType('video')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    appointmentType === 'video'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xl mb-1">📹</div>
                  <div className="font-semibold text-sm">Video Call</div>
                  <div className="text-xs text-gray-500 mt-1">Online consultation</div>
                </button>
              </div>
              
              {appointmentType === 'video' && (
                <p className="text-xs text-blue-600 mt-2 text-center">
                  Video link will be shared after doctor confirmation
                </p>
              )}
              {appointmentType === 'clinic' && (
                <p className="text-xs text-green-600 mt-2 text-center">
                  Visit clinic at scheduled time
                </p>
              )}
            </div>

            <div className="max-h-60 overflow-y-auto mb-4">
              <h4 className="font-semibold text-gray-700 mb-3">Available Slots</h4>
              {availableSlots.length > 0 ? (
                <div className="space-y-2">
                  {availableSlots.map((slot, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:bg-blue-50 transition"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{slot.day}</p>
                        <p className="text-sm text-gray-600">
                          {slot.startTime} - {slot.endTime}
                        </p>
                        {slot.date && (
                          <p className="text-xs text-gray-500">Date: {slot.date}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleBookAppointment(slot)}
                        disabled={loading}
                        className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50"
                      >
                        {loading ? "Booking..." : "Book"}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">No available slots found.</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Doctor hasn't set availability or all slots are booked.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-md bg-gray-300 hover:bg-gray-400 text-gray-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showChatbot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 ">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-2xl px-6 py-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">AI Health Assistant</h3>
                <button
                  onClick={() => setShowChatbot(false)}
                  className="text-white hover:text-gray-200 text-xl"
                >
                  ✕
                </button>
              </div>
              <p className="text-sm opacity-90 mt-1">Ask me anything about health or doctors</p>
            </div>

            <div className="p-4 max-h-80 overflow-y-auto">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <p>Hello! I'm your AI health assistant.</p>
                  <p className="text-sm mt-2">Ask me about symptoms, doctors, or health advice.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatMessages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-gray-200 text-gray-800 rounded-bl-none'
                          }`}
                      >
                        <p className="text-sm">{msg.text}</p>
                        {msg.timestamp && (
                          <p className="text-xs opacity-70 mt-1 text-right">
                            {msg.timestamp}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-2xl rounded-bl-none">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 border-t">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your health question..."
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={loading || !userMessage.trim()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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

            {newReviewbtn ?
              <button
                onClick={() => {
                  API.post("/reviews/submit", {
                    doctor: selectedDoctor._id,
                    rating,
                    comment,
                  })
                    .then((res) => {
                      toast.success(res.data.message);
                      setShowFeedbackModal(false);
                      fetchDoctorReviews(selectedDoctor._id);
                      setRating(0);
                      setComment("");
                    })
                    .catch((err) => {
                      toast.error("Failed to submit feedback: " + (err.response?.data?.message || err.message));
                    });
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Submit Feedback
              </button>
              :
              <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" onClick={handleUpdateReview}>
                Update Feedback
              </button>
            }
          </div>
        </div>
      )}
      <Footer  style={{marginTop: '100vh'}} />
    </div>
  );
};

export default PatientDashboard;