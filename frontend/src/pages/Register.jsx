import { useState } from "react";
import Navbar from "../AuPublic/Navbar";
import { toast } from "react-toastify";
import API from "../utils/api";

function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "patient", specialization: '' });
  const [step, setStep] = useState(1); // Step 1: Register, Step 2: OTP
  const [otp, setOtp] = useState("");


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/register", formData);
      if (res.status === 200) {
        toast.success("OTP sent to your email 📩");
        setStep(2); // Go to OTP verification
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/verifyOTP", {
        email: formData.email,
        otp,
        role: formData.role,
        name: formData.name,
        password: formData.password,
        specialization: formData.specialization,
      });

      if (res.status === 201) {
        toast.success("✅ Account created successfully");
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
      <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 text-center">
          {step === 1 ? "Register" : "Verify OTP"}
        </h2>

        {step === 1 && (
          <form onSubmit={handleRegister} className="space-y-4">
            <input name="name" placeholder="Name" onChange={handleChange} className="w-full border p-2" required />
            <input name="email" placeholder="Email" onChange={handleChange} className="w-full border p-2" required />
            <input name="password" placeholder="Password" type="password" onChange={handleChange} className="w-full border p-2" required />

            <select name="role" onChange={handleChange} className="w-full border p-2" required>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>

            {formData.role === "doctor" && (
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                className="w-full border p-2"
                placeholder="Specialization"
                required
              />
            )}

            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">Register</button>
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
              className="w-full border p-2 text-center tracking-widest text-lg"
              maxLength={6}
              required
            />
            <button type="submit" className="w-full bg-green-600 text-white p-2 rounded">Verify OTP</button>
          </form>
        )}
      </div>
    </>
  );
}

export default Register;
