// src/api.js
const API_URL = "/api/users";

// Register method
export const registerUser = async (payload) => {
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Register failed");
  return data; // {id, username, email, role}; the server sets the login cookie
};
// Login method
export const loginUser = async (payload) => {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  return data;
};

// Me method
export const getMe = async () => {
  const res = await fetch(`${API_URL}/me`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Not authorized");
  return data; // user object
};

// Ends the session on the server
export const logoutUser = async () => {
  const res = await fetch(`${API_URL}/logout`, { method: "POST" });
  // 401 means the session had already ended
  if (!res.ok && res.status !== 401) throw new Error("Logout failed");
};

// Delete the account and everything in it
export const deleteAccount = async (password) => {
  const res = await fetch(`${API_URL}/me`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Could not delete the account");
};
