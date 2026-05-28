import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, User, ArrowLeft, Eye, EyeOff } from "lucide-react";
import axiosInstance from "../../api/baseUrl";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setCredential } from "../../redux/slice/AuthSlice";
import { toast } from "sonner";

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const router = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const isSubmitting = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setIsLoading(true);

    if (isSignUp) {
      // 1. Email structure validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        toast.error("Please enter a valid email address.");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }

      // 2. Email domain validation
      const allowedDomains = ["gmail.com", "yahoo.com", "outlook.com"];
      const emailParts = formData.email.split("@");
      const domain = emailParts[emailParts.length - 1]?.toLowerCase();
      if (!allowedDomains.includes(domain)) {
        toast.error("Only Gmail, Yahoo, and Outlook email addresses are allowed (e.g., @gmail.com, @yahoo.com, @outlook.com).");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }

      // 3. Password complexity validation
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_]).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        toast.error("Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character.");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }
    }

    try {
      const endpoint = isSignUp ? "/auth/register" : "/auth/login";

      const payload = isSignUp
        ? formData
        : { email: formData.email, password: formData.password };

      const response = await axiosInstance.post(endpoint, payload);

      toast.success(
        response.data.message ||
        (isSignUp ? "Account created successfully!" : "Login successful!")
      );

      if (!isSignUp) {
        const token = response.data.token;
        if (token) {
          localStorage.setItem("token", token);
        }

        dispatch(setCredential({ user: response.data.user }));

        if (response.data.user.role === "admin") {
          router("/dashboard");
        } else if (response.data.user.role === "owner") {
          router("/owner");
        } else {
          router("/");
        }
      } else {
        setIsSignUp(false);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        (isSignUp ? "Registration failed" : "Login failed")
      );
    } finally {
      isSubmitting.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Back to Home */}
          <a
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>

          {/* Logo */}
          <div className="mb-8">
            <span className="font-serif text-3xl font-bold text-gray-900">
              Oasis <span className="text-amber-600">Gateways</span>
            </span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="text-gray-600">
              {isSignUp
                ? "Join us to experience luxury like never before."
                : "Sign in to access your bookings and preferences."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignUp && (
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-900">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-10 bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-900">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-10 bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-900">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-10 pr-10 bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isSignUp && (
              <div className="flex justify-end">
                <a href="#" className="text-sm text-amber-600 hover:underline">
                  Forgot password?
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-gradient-to-r from-amber-400 to-amber-600 text-white hover:from-amber-500 hover:to-amber-700 shadow-lg h-11 px-8 w-full"
            >
              {isLoading ? "Please wait..." : (isSignUp ? "Create Account" : "Sign In")}
            </button>
          </form>

          {/* Toggle */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 text-sm">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-amber-600 font-medium hover:underline"
              >
                {isSignUp ? "Sign In" : "Create Account"}
              </button>
            </p>
          </div>

          {/* Role Selection Hint */}
          <div className="mt-8 p-4 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-gray-600 text-sm text-center">
              <strong className="text-gray-900">Looking for Admin or Hotel Owner access?</strong>
              <br />
              Contact our team for business account setup.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Panel - Decorative */}
      <div className="lg:flex flex-1 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 items-center justify-center p-8 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative z-10 text-center max-w-md"
        >
          <h2 className="font-serif text-4xl font-bold text-white mb-6">
            Luxury Awaits You
          </h2>
          <p className="text-gray-300 text-lg leading-relaxed">
            Experience world-class hospitality with personalized service,
            exquisite dining, and unforgettable moments at Oasis Gateways.
          </p>

          <div className="mt-12 flex justify-center gap-8">
            {[
              { value: "150+", label: "Luxury Rooms" },
              { value: "4.9★", label: "Guest Rating" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <p className="font-serif text-3xl font-bold text-amber-500">{stat.value}</p>
                <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;