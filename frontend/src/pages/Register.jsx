import { useState } from "react";
import Navbar from "../AuPublic/Navbar";
import { toast } from "react-toastify";
import API from "../utils/api";
import DoctorAvailabilityForm from "./DoctorAvailabilityForm"; 

function Register() {
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    mobile: "",
    password: "", 
    role: "patient", 
    specialization: '',
 
    clinicName: "",
    clinicAddress: "",
    city: "",
    pincode: "",
    phone: "",
    experience: "",
    qualification: "",
    consultationFee: 500
  });
  
  const [step, setStep] = useState(1); 
  const [otp, setOtp] = useState("");
  const [availability, setAvailability] = useState([]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvailabilitySave = (availabilityData) => {
    setAvailability(availabilityData);
    toast.success("Availability saved successfully!");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validate doctor required fields
    if (formData.role === "doctor") {
      if (availability.length === 0) {
        toast.error("Please set your availability times");
        return;
      }
      if (!formData.clinicName || !formData.clinicAddress || !formData.city || !formData.pincode) {
        toast.error("Please fill all clinic details");
        return;
      }
    }

    try {
      const registrationData = {
        ...formData,
        ...(formData.role === "doctor" && { 
          availability,
          consultationFee: Number(formData.consultationFee) || 500
        })
      };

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
      const verificationData = {
        email: formData.email,
        otp,
        name: formData.name,
        mobile: formData.mobile,
        password: formData.password,
        role: formData.role,
        specialization: formData.specialization,
        availability: formData.role === "doctor" ? availability : [],
        ...(formData.role === "doctor" && {
          clinicName: formData.clinicName,
          clinicAddress: formData.clinicAddress,
          city: formData.city,
          pincode: formData.pincode,
          phone: formData.phone,
          experience: formData.experience,
          qualification: formData.qualification,
          consultationFee: Number(formData.consultationFee) || 500
        })
      };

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
              placeholder="Full Name" 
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
              name="mobile" 
              placeholder="Mobile Number" 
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
                {/* Professional Details */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold text-blue-700 mb-3">Professional Details</h3>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    className="w-full border p-2 rounded mb-3"
                    placeholder="Specialization (e.g. Cardiologist)"
                    required
                  />
                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    className="w-full border p-2 rounded mb-3"
                    placeholder="Qualification (e.g. MBBS, MD)"
                    required
                  />
                  <input
                    type="text"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    className="w-full border p-2 rounded mb-3"
                    placeholder="Experience (e.g. 5 years)"
                    required
                  />
                </div>

                {/* Clinic Details */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold text-blue-700 mb-3">Clinic Details</h3>
                  <input
                    type="text"
                    name="clinicName"
                    value={formData.clinicName}
                    onChange={handleChange}
                    className="w-full border p-2 rounded mb-3"
                    placeholder="Clinic/Hospital Name"
                    required
                  />
                  <textarea
                    name="clinicAddress"
                    value={formData.clinicAddress}
                    onChange={handleChange}
                    className="w-full border p-2 rounded mb-3"
                    placeholder="Full Clinic Address"
                    rows="3"
                    required
                  />
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="border p-2 rounded"
                      placeholder="City"
                      required
                    />
                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      className="border p-2 rounded"
                      placeholder="Pincode"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full border p-2 rounded mb-3"
                    placeholder="Clinic Phone Number"
                    required
                  />
                  <input
                    type="number"
                    name="consultationFee"
                    value={formData.consultationFee}
                    onChange={handleChange}
                    className="w-full border p-2 rounded"
                    placeholder="Consultation Fee (₹)"
                    min="0"
                    required
                  />
                </div>

                {/* Availability */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold text-blue-700 mb-3">Clinic Availability</h3>
                  <DoctorAvailabilityForm onSave={handleAvailabilitySave} />
                  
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
                </div>
              </>
            )}

            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition duration-200 mt-4"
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