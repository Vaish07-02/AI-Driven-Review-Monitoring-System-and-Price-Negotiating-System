import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Styles/Login.css";

const SignUpPage = () => {
  const navigate = useNavigate();

  const handleSignup = (e) => {
    e.preventDefault();
    alert("Account created successfully!");
    navigate("/login");
  };

  return (
    <div className="login-page">
      <div className="background-shapes">
        <div className="shape shape1"></div>
        <div className="shape shape2"></div>
        <div className="shape shape3"></div>
        <div className="shape shape4"></div>
      </div>

      <div className="login-container">
        <div className="login-header">
          <div className="icon-circle">
            <span className="icon">✨</span>
          </div>
          <h1>Create Account</h1>
          <p className="subtitle">Join us to start your journey</p>
        </div>

        <form onSubmit={handleSignup} className="login-form">
          <div className="input-group">
            <label>Full Name</label>
            <input type="text" placeholder="Enter full name" required />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input type="email" placeholder="Enter email" required />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input type="password" placeholder="Create password" required />
          </div>

          <button className="submit-btn" type="submit">
            Sign Up
          </button>
        </form>

        <div className="toggle-mode">
          <p className="toggle-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;