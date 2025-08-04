import { useState } from "react";
import API from "../utils/api";
import { toast } from "react-toastify";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [newPass, setNewPass] = useState("");
  const [retypeNewPass, setRetypeNewPass] = useState("");

  const handleSendOtp = async () => {
    try {
      const res = await API.post("/send-forgot-otp", { email });
      toast.success(res.data.message);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error sending OTP");
    }
  };

  const handleVerifyOtp = async () => {
    if (newPass !== retypeNewPass) {
        
        document.querySelector(".msg").classList.remove("hidden");
        setTimeout(() => {
          document.querySelector(".msg").classList.add("hidden");
        }, 3000);
        return;
    }
    try {
      const res = await API.post("/verify-forgot-otp", {
        email,
        otp,
        newPassword: newPass,
      });
      toast.success(res.data.message);
      setStep(3);
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-24 bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4 text-center text-blue-600">Reset Your Password</h2>

      {step === 1 && (
        <>
          <input
            type="email"
            placeholder="Enter your registered email"
            className="w-full border p-2 mb-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={handleSendOtp} className="bg-blue-600 text-white px-4 py-2 rounded w-full">
            Send OTP
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <input
            type="text"
            placeholder="Enter OTP"
            className="w-full border p-2 mb-3"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <input
            type="password"
            placeholder="New Password"
            className="w-full border p-2 mb-4"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />
          <input
            type="password"
            placeholder="Retype new Password"
            className="w-full border p-2 mb-4"
            value={retypeNewPass}
            onChange={(e) => setRetypeNewPass(e.target.value)}
          />
          <p className="text-red-600 hidden msg mb-2">Please Enter same Password</p>
          <button onClick={handleVerifyOtp} className="bg-green-600 text-white px-4 py-2 rounded w-full">
            Reset Password
          </button>
        </>
      )}

      {step === 3 && <p className="text-green-600 text-center">Password reset successful! Redirecting...</p>}
    </div>
  );
};

export default ForgotPassword;
