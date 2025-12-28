import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../Styles/Login.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Owner credentials - hardcoded
  const OWNER_EMAIL = "4su22ad058@sdmit.in";
  const OWNER_PASSWORD = "admin123";

  // Check if owner is already logged in
  const isOwnerLoggedIn = localStorage.getItem("isOwner") === "true";

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!isLoginMode && !formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setSuccessMessage("");

    // Simulate API call with delay
    setTimeout(() => {
      if (isLoginMode) {
        // Login mode - check owner credentials first
        if (formData.email === OWNER_EMAIL && formData.password === OWNER_PASSWORD) {
          // Success - Owner login
          localStorage.setItem("isAuthenticated", "true");
          localStorage.setItem("userName", "Owner");
          localStorage.setItem("userEmail", OWNER_EMAIL);
          localStorage.setItem("isOwner", "true");

          setSuccessMessage("✓ Owner login successful! Redirecting...");

          setTimeout(() => {
            setLoading(false);
            navigate("/");
          }, 1000);
        } else {
          // Check if it's a registered user (you can implement actual user storage)
          // For now, show error for non-owner login attempts
          setLoading(false);
          setErrors({
            email: "Invalid credentials. Please check your email and password.",
            password: "Invalid credentials. Please check your email and password."
          });
        }
      } else {
        // Signup mode - only allowed if owner is logged in
        if (isOwnerLoggedIn) {
          // Create new user account
          localStorage.setItem("isAuthenticated", "true");
          localStorage.setItem("userName", formData.name);
          localStorage.setItem("userEmail", formData.email);
          localStorage.setItem("isOwner", "false");

          setSuccessMessage("✓ Account created successfully! Redirecting...");

          setTimeout(() => {
            setLoading(false);
            navigate("/");
          }, 1000);
        } else {
          // Signup not allowed without owner access
          setLoading(false);
          setErrors({
            email: "Account creation requires owner authorization. Owner must log in first.",
          });
        }
      }
    }, 1500);
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setErrors({});
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: ""
    });
    setSuccessMessage("");
  };

  const handleSocialLogin = (provider) => {
    if (!isOwnerLoggedIn && !isLoginMode) {
      alert("Account creation requires owner authorization. Owner must log in first.");
      return;
    }
    alert(`${provider} login will be implemented with OAuth in production`);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  return (
    <div className="login-page">
      {/* Animated Background Shapes */}
      <div className="background-shapes">
        <div className="shape shape1"></div>
        <div className="shape shape2"></div>
        <div className="shape shape3"></div>
        <div className="shape shape4"></div>
      </div>

      <div className="login-container">
        {/* Header */}
        <div className="login-header">
          <div className="icon-circle">
            <span className="icon">🔐</span>
          </div>
          <h1>{isLoginMode ? "Welcome Back!" : "Create Account"}</h1>
          <p className="subtitle">
            {isLoginMode
              ? "Sign in to access Fake Review Detector & AI Price Negotiator"
              : isOwnerLoggedIn
              ? "Create a new user account"
              : "Owner authorization required for account creation"}
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="success-message animate-fade-in">{successMessage}</div>
        )}

        {/* Login/Signup Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div className="input-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                placeholder="Enter your full name"
                className={errors.name ? "error" : ""}
                autoComplete="name"
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
          )}

          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onKeyPress={handleKeyPress}
              placeholder="Enter your email"
              className={errors.email ? "error" : ""}
              autoComplete="email"
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onKeyPress={handleKeyPress}
              placeholder="Enter your password"
              className={errors.password ? "error" : ""}
              autoComplete={isLoginMode ? "current-password" : "new-password"}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          {!isLoginMode && (
            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                placeholder="Confirm your password"
                className={errors.confirmPassword ? "error" : ""}
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <span className="error-text">{errors.confirmPassword}</span>
              )}
            </div>
          )}

          {isLoginMode && (
            <div className="forgot-password">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>
          )}

          <button
            className="submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                Please wait...
              </>
            ) : (
              isLoginMode ? "Sign In" : "Sign Up"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="divider">
          <span className="divider-line"></span>
          <span className="divider-text">OR</span>
          <span className="divider-line"></span>
        </div>

        {/* Social Login Buttons */}
        <div className="social-buttons">
          <button
            className="social-btn google-btn"
            onClick={() => handleSocialLogin("Google")}
          >
            <span className="social-icon">🔵</span>
            Continue with Google
          </button>
          <button
            className="social-btn facebook-btn"
            onClick={() => handleSocialLogin("Facebook")}
          >
            <span className="social-icon">📘</span>
            Continue with Facebook
          </button>
        </div>

        {/* Toggle Mode */}
        <div className="toggle-mode">
          <p className="toggle-text">
            {isLoginMode ? "Don't have an account? " : "Already have an account? "}
            <button className="toggle-btn" onClick={toggleMode} type="button">
              {isLoginMode ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>

        {/* Footer */}
        <div className="login-footer">
          <p>
            By continuing, you agree to our{" "}
            <Link to="/terms">Terms of Service</Link> and{" "}
            <Link to="/privacy">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}