import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./Home";
import LoginSignup from "../LoginSignup";
import ProtectedRoute from "../ProtectedRoute";
import Reviews from "./Reviews";
import Calendar from "./Calendar";
import Privacy from "./Privacy";
import { AnimatePresence } from "framer-motion";
function App() {
  // New on every navigation, so the logo also resets Home when results are showing
  const { key } = useLocation();

  return (
    <AnimatePresence mode="wait">
    <Routes>
      <Route path="/" element={<LoginSignup />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home key={key} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviews"
        element={
          <ProtectedRoute>
            <Reviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <Calendar />
          </ProtectedRoute>
        }
      />
    </Routes>
    </AnimatePresence>
  );
}

export default App;