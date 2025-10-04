import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const BACKEND_URL = "http://localhost:5000";

const LoginPage = ({ onLoginSuccess }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setMessage("");
    setError("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await axios.post(`${BACKEND_URL}/api/login`, {
        email,
        password,
      }, { withCredentials: true });

      if (res.status === 200) {
        onLoginSuccess(res.data.user);
        setTimeout(() => navigate("/chat"), 100);
      }
    } catch (err) {
      setError("Invalid email or password.");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const res = await axios.post(`${BACKEND_URL}/api/register`, {
        email,
        password,
      });

      setMessage(res.data.message || "Signup successful! You can now login.");
      setIsSignup(false);
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Signup failed. Try again.";
      setError(errorMsg);
    }
  };

  return (
    <div className="login-container">
      <h2>Welcome to AI Chatbot</h2>
      <p>{isSignup ? "Create an account" : "Login to continue"}</p>

      <form onSubmit={isSignup ? handleSignup : handleLogin} className="login-form">
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {isSignup && (
          <input
            type="password"
            placeholder="Confirm Password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        )}

        <button type="submit" className="login-button email-btn">
          {isSignup ? "Sign Up" : "Login"}
        </button>

        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}
      </form>

      <div className="divider">OR</div>

      {/* Uncomment below if using Google Auth */}
      {/* <button onClick={() => window.location.href = `${BACKEND_URL}/auth/google`} className="login-button google">
        Continue with Google
      </button> */}

      <p style={{ marginTop: "15px", cursor: "pointer" }} onClick={toggleMode}>
        {isSignup ? "Already have an account? Login" : "New user? Create an account"}
      </p>
    </div>
  );
};

export default LoginPage;
