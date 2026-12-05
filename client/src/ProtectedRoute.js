import { createContext, useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getMe } from "./api";

// The logged-in user ({ username, role, ... }), loaded once by ProtectedRoute.
// Pages read it with useCurrentUser(), so they also work on refresh or a direct URL.
const UserContext = createContext(null);

export function useCurrentUser() {
  return useContext(UserContext);
}

export default function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setChecking(false);
      return;
    }

    // verify token with backend
    getMe(token)
      .then(setUser)
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div>Loading...</div>;

  return user ? (
    <UserContext.Provider value={user}>{children}</UserContext.Provider>
  ) : (
    <Navigate to="/" replace />
  );
}
