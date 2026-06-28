import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getMe } from "./api";

export default function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setOk(false);
      setChecking(false);
      return;
    }

    // verify token with backend
    getMe(token)
      .then(() => setOk(true))
      .catch(() => {
        localStorage.removeItem("token");
        setOk(false);
      })
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div>Loading...</div>;

  return ok ? children : <Navigate to="/" replace />;
}