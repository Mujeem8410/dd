import { useState } from "react";
import Navbar from "../AuPublic/Navbar";
import { toast } from "react-toastify";
import API from "../utils/api";
import DoctorAvailabilityForm from "./DoctorAvailabilityForm"; 

function Register() {
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    role: "patient", 
    specialization: '' 
    // ✅ availability yahan se hata do
  });
  const [step, setStep] = useState(1); 
  const [otp, setOtp] = useState("");
  const [availability, setAvailability] = useState([]); // ✅ Yehi actual availability hai

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvailabilitySave = (availabilityData) => {
    setAvailability(availabilityData);
    toast.success("Availability saved successfully!");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validate doctor availability
    if (formData.role === "doctor" && availability.length === 0) {
      toast.error("Please set your availability times");
      return;
    }

    try {
      const registrationData = {
        ...formData,
        ...(formData.role === "doctor" && { availability }) // ✅ Yahan se bhej rahe ho
      };

      console.log("Register Data:", registrationData); // Debug

      const res = await API.post("/register", registrationData);
      if (res.status === 200) {
        toast.success("OTP sent to your email");
        setStep(2); 
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      // ✅ YAHAN CHANGE KARO - formData.availability ki jagah availability use karo
      const verificationData = {
        email: formData.email,
        otp,
        name: formData.name,
        password: formData.password,
        role: formData.role,
        specialization: formData.specialization,
        availability: formData.role === "doctor" ? availability : []
      };

      console.log("Verify OTP Data:", verificationData); 

      const res = await API.post("/verifyOTP", verificationData);

      if (res.status === 201) {
        toast.success("Account created successfully");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1000);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <>
      <Navbar />
      <div className="max-w-md mx-auto mt-40 p-6 border-gray-300 bg-white rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4 text-center">
          {step === 1 ? "Register" : "Verify OTP"}
        </h2>

        {step === 1 && (
          <form onSubmit={handleRegister} className="space-y-4">
            <input 
              name="name" 
              placeholder="Name" 
              onChange={handleChange} 
              className="w-full border p-2 rounded" 
              required 
            />
            <input 
              name="email" 
              placeholder="Email" 
              onChange={handleChange} 
              className="w-full border p-2 rounded" 
              required 
            />
            <input 
              name="password" 
              placeholder="Password" 
              type="password" 
              onChange={handleChange} 
              className="w-full border p-2 rounded" 
              required 
            />

            <select 
              name="role" 
              onChange={handleChange} 
              className="w-full border p-2 rounded" 
              required
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>

            {formData.role === "doctor" && (
              <>
                <input
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  placeholder="Specialization"
                  required
                />
                
                {/* Doctor Availability Component */}
                <DoctorAvailabilityForm onSave={handleAvailabilitySave} />
                
                {/* Show saved availability summary */}
                {availability.length > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                    <h3 className="font-semibold text-blue-800 mb-2">
                       Availability Set ({availability.length} slot(s))
                    </h3>
                    <div className="text-sm text-blue-600">
                      {availability.map((slot, index) => (
                        <div key={index} className="flex justify-between">
                          <span>{slot.day}</span>
                          <span>{slot.startTime} - {slot.endTime}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition duration-200"
            >
              Register
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-gray-600 text-sm text-center">
              Enter the OTP sent to <strong>{formData.email}</strong>
            </p>
            <input
              type="text"
              name="otp"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full border p-2 text-center tracking-widest text-lg rounded"
              maxLength={6}
              required
            />
            <button 
              type="submit" 
              className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 transition duration-200"
            >
              Verify OTP
            </button>
          </form>
        )}
      </div>
    </>
  );
}

export default Register;