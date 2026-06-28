import { Routes, Route } from "react-router-dom";
import Home from "./Home";
import LoginSignup from "../LoginSignup";
import ProtectedRoute from "../ProtectedRoute";
import Reviews from "./Reviews";
import Calendar from "./Calendar";
import { AnimatePresence } from "framer-motion";
function App() {

  return (
    <AnimatePresence mode="wait">
    <Routes>
      <Route path="/" element={<LoginSignup />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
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