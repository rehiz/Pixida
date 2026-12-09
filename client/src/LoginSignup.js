import { clearKept } from "./useKept.js";
import { FaRegCompass } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import React, { useRef, useState } from "react";
import Suitcase from "./components/Suitcase.js";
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
  const [leaving, setLeaving] = useState(false);
  const formRef = useRef(null);

  // Web Animations replays on every call, even when the message is unchanged
  const fail = (message) => {
    setError(message);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    formRef.current?.animate?.(
      [0, -8, 8, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 400, easing: "ease-in-out" }
    );
  };

  // Let the suitcase close first
  const goHome = () => {
    clearKept();   // someone else may have been logged in
    setError("");
    setLeaving(true);
    setTimeout(() => navigate("/home"), 900);
  };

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

      goHome();
    } catch (err) {
      fail(err.message);
    }
  };

  const handleSignup = async () => {
    if (signupForm.password !== signupForm.confirmPassword) {
      fail("Passwords do not match");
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

      goHome();
    } catch (err) {
      fail(err.message);
    }
  };

  const form = showDiv ? signupForm : loginForm;
  const field = (values, onChange, name, label, type, autoComplete) => (
    <label className="auth_field">
      {label}
      <input type={type} name={name} value={values[name]} onChange={onChange} autoComplete={autoComplete} required />
    </label>
  );

  return (
    <div className="og_page">
      <Suitcase packed={Object.keys(form).filter((name) => form[name])} sock={Boolean(error)} closed={leaving} />

      <main className="auth">
        <div className="auth_brand"><FaRegCompass /> Pixida</div>

        <form
          key={showDiv ? "signup" : "login"}
          ref={formRef}
          className="auth_form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (Object.values(form).some((value) => !value.trim())) {
              fail("Please fill in every field");
              return;
            }
            if (showDiv) handleSignup();
            else handleLogin();
          }}
        >
          <h1>{showDiv ? "Pack for your first trip" : "Ready to go?"}</h1>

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

          <button type="submit" className="Submit-btn" disabled={leaving}>{showDiv ? "Create account" : "Sign in"}</button>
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
