import { FiCompass } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import "./css/App.css";
import { MdFlightTakeoff, MdLocationOn, MdPublic, MdBeachAccess } from "react-icons/md";


const API_URL = "/api/users";

function LoginSignup() {
  const navigate = useNavigate();
  const [showDiv, setShowDiv] = useState(false);

  // LOGIN form state
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  // SIGNUP form state
  const [signupForm, setSignupForm] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  let TogglebtnText = showDiv ? "Sign in" : "Sign Up";
  let toggletxt = showDiv ? "Already have an account?" : "Don't have an account?";

  const handleLoginChange = (e) => {
    setLoginForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignupChange = (e) => {
    setSignupForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

const handleToggle = () => {
  setShowDiv(!showDiv);
  setError("");
};


  const handleLogin = async () => {
    setError("");

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Login failed");
      localStorage.removeItem("chatHistory");
      localStorage.removeItem("ReplychatHistory");
      localStorage.removeItem("token");
      localStorage.setItem("token",data.token);

      navigate("/home");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSignup = async () => {
    setError("");

    if (signupForm.password !== signupForm.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: signupForm.email,
          username: signupForm.username,  
          password: signupForm.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Signup failed");

      // ? store token
      localStorage.setItem("token", data.token);

      navigate("/home");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="og_page">
    <div className="Wrapper">
      <div className="Box">
        <div className="ContentRow">
          {/* Left panel */}
          <div className="WelcomeBox">
            
            <p className="signup-txt">{toggletxt}</p>
            <button className="SignUp-btn" onClick={handleToggle}>
              {TogglebtnText}
            </button>
            <h3 className="welcome-title">Welcome to Pixida</h3>
            <p className="welcome-message">The ultimate travelling guide.</p>

          </div>

          {/* LOGIN */}
          {!showDiv && (
            <div className="LoginBox toggleAnimation">
              <h1 className="title">
                <FiCompass className="logo-icon" />
                Pixida
              </h1>
              <h2 className="login-txt">Login</h2>

              <div className="input-box">
                <input
                  type="text"
                  className="input-field"
                  placeholder="Email"
                  autoComplete="off"
                  required
                  name="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                />
              </div>

              <div className="input-box">
                <input
                  type="password"
                  className="input-field"
                  placeholder="Password"
                  autoComplete="off"
                  required
                  name="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                />
              </div>

              <button className="Submit-btn" onClick={handleLogin}  >
                Sign in
              </button>

              <p style={{ color: "red", fontSize: "14px", margin: 0, height: "20px", textAlign: "center" }}>{error}</p>
            </div>
          )}

          {/* SIGNUP */}
          {showDiv && (
            <div className="SignUpBox toggleAnimation">
              <h1 className="title">
                <FiCompass className="logo-icon" />
                Pixida
              </h1>
              <h2 className="Signup-txt">Create Account</h2>

              <div className="input-box">
                <input
                  type="text"
                  className="input-field"
                  placeholder="Email"
                  autoComplete="off"
                  required
                  name="email"
                  value={signupForm.email}
                  onChange={handleSignupChange}
                />
              </div>

              <div className="input-box">
                <input
                  type="text"
                  className="input-field"
                  placeholder="Username"
                  autoComplete="off"
                  required
                  name="username"
                  value={signupForm.username}
                  onChange={handleSignupChange}
                />
              </div>

              <div className="input-box">
                <input
                  type="password"
                  className="input-field"
                  placeholder="Password"
                  autoComplete="off"
                  required
                  name="password"
                  value={signupForm.password}
                  onChange={handleSignupChange}
                />
              </div>

              <div className="input-box">
                <input
                  type="password"
                  className="input-field"
                  placeholder="Confirm Password"
                  autoComplete="off"
                  required
                  name="confirmPassword"
                  value={signupForm.confirmPassword}
                  onChange={handleSignupChange}
                  
                />
              </div>

              <button className="Submit-btn" onClick={handleSignup}>
                Sign up
              </button>

              <p style={{ color: "red", fontSize: "14px", margin: 0, height: "20px", textAlign: "center" }}>{error}</p>
            </div>
          )}
          
        </div>
        
      </div>
    </div>
    </div>
  );
}

export default LoginSignup;