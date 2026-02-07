import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/baseUrl";
import { toast } from "react-toastify";

const VerifyOTP = () => {
  const { id: userId } = useParams(); // get userId from route
  const navigate = useNavigate();

  const [otp, setOtp] = useState(new Array(6).fill("")); // 6 digits
  const [activeInput, setActiveInput] = useState(0);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(300); // 3 minutes countdown
//   const [resendDisabled, setResendDisabled] = useState(true);

  const inputsRef = useRef([]);

  // Handle OTP input change
  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/, ""); // only numbers
    if (!value) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (index < 5) {
      setActiveInput(index + 1);
      inputsRef.current[index + 1].focus();
    }
  };

  const handleBackspace = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      if (index > 0) {
        setActiveInput(index - 1);
        inputsRef.current[index - 1].focus();
      }
    }
  };

  // Countdown timer
  useEffect(() => {
    if (seconds > 0) {
      const timer = setInterval(() => setSeconds(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else {
      setResendDisabled(false);
    }
  }, [seconds]);

  // Handle OTP verification
  const handleVerify = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length < 6) {
      toast.error("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.put(`/auth/verify/${userId}`, {
        otp: otpValue,
      });

      toast.success(response.data.message);
      navigate("/auth"); 
    } catch (error) {
      toast.error(error.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

//   // Handle resend OTP
//   const handleResendOtp = async () => {
//     setResendDisabled(true);
//     setSeconds(180);
//     try {
//       await axiosInstance.post(`/auth/resend-otp/${userId}`);
//       toast.success("OTP resent successfully");
//     } catch (error) {
//       toast.error(error.response?.data?.message || "Failed to resend OTP");
//     }
//   };

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <div className="w-full max-w-md rounded-lg bg-card text-card-foreground shadow-xl">
        {/* HEADER */}
        <div className="flex flex-col space-y-1.5 p-6 text-center">
          <h3 className="text-2xl font-bold">Verify OTP</h3>
          <p className="text-sm text-muted-foreground">
            Enter the 6-digit code sent to your email.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleVerify} className="p-6 pt-0 space-y-4">
          {/* OTP Inputs */}
          <div className="flex justify-between gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => (inputsRef.current[index] = el)}
                type="text"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(e, index)}
                onKeyDown={e => handleBackspace(e, index)}
                className="w-12 h-12 text-center border rounded-md focus:outline-none focus:ring-2 focus:ring-[#daff0d] text-xl"
              />
            ))}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full bg-[#daff0d] text-black py-2 rounded-md hover:opacity-90 transition-opacity font-semibold"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          {/* Resend OTP */}
          <div className="text-center mt-2 flex justify-center items-center gap-2">
          
             <p className="text-sm text-muted-foreground">
    OTP will expire in{" "}
            {minutes}:{remainingSeconds < 10 ? `0${remainingSeconds}` : remainingSeconds} minutes.
          </p>

          </div>
        </form>
      </div>
    </div>
  );
};

export default VerifyOTP;
