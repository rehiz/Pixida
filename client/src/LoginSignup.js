import { FaRegCompass } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import "./css/App.css";
import "./css/Privacy.css";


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

      navigate("/home");
    } catch (err) {
      setError(err.message);
    }
  };

  const field = (form, onChange, name, label, type, autoComplete) => (
    <label className="auth_field">
      {label}
      <input type={type} name={name} value={form[name]} onChange={onChange} autoComplete={autoComplete} required />
    </label>
  );

  return (
    <div className="og_page">
      {/* Plane window; the shade comes down while a password field has focus (App.css) */}
      <div className="cabin_window" aria-hidden="true">
        <div className="cabin_view"><div className="cabin_shade" /></div>
      </div>

      <main className="auth">
        <div className="auth_brand"><FaRegCompass /> Pixida</div>

        <form
          key={showDiv ? "signup" : "login"}
          className="auth_form"
          onSubmit={(e) => {
            e.preventDefault();
            if (showDiv) handleSignup();
            else handleLogin();
          }}
        >
          <h1>{showDiv ? "Create your account" : "Welcome back"}</h1>

          {showDiv ? (
            <>
              {field(signupForm, handleSignupChange, "email", "Email", "text", "email")}
              {field(signupForm, handleSignupChange, "username", "Username", "text", "nickname")}
              {field(signupForm, handleSignupChange, "password", "Password", "password", "new-password")}
              {field(signupForm, handleSignupChange, "confirmPassword", "Confirm password", "password", "new-password")}
            </>
          ) : (
            <>
              {field(loginForm, handleLoginChange, "email", "Email", "text", "username")}
              {field(loginForm, handleLoginChange, "password", "Password", "password", "current-password")}
            </>
          )}

          {error && <p className="auth_error" role="alert">{error}</p>}

          <button type="submit" className="Submit-btn">{showDiv ? "Create account" : "Sign in"}</button>
        </form>

        <div className="auth_stub">
          <p className="auth_toggle">
            {showDiv ? "Already have an account?" : "New to Pixida?"}
            <button type="button" className="SignUp-btn" onClick={handleToggle}>
              {showDiv ? "Sign in" : "Create account"}
            </button>
          </p>
          {showDiv && <Link to="/privacy" className="privacy_link">How we use your data</Link>}
        </div>
      </main>
    </div>
  );
}

export default LoginSignup;
