// Shared setup for API tests: start the Express app on a random port with the
// database lookups stubbed, so the tests need no MongoDB or API keys.
process.env.JWT_SECRET ||= "test-secret";

import jwt from "jsonwebtoken";
import User from "../models/Users.js";

export const USERS = {
  alice: { _id: "64b000000000000000000001", username: "alice", role: "user" },
  bob: { _id: "64b000000000000000000002", username: "bob", role: "user" },
  admin: { _id: "64b000000000000000000003", username: "admin", role: "admin" },
};

// protect() runs User.findById(id).select("-password")
User.findById = (id) => ({
  select: async () => Object.values(USERS).find((u) => u._id === String(id)) || null,
});

export function tokenFor(user) {
  return jwt.sign({ id: user._id, v: 0 }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

export async function startApp() {
  const { default: app } = await import("../app.js");
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const request = (path, { user, ...options } = {}) =>
    fetch(base + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(user ? { Cookie: `pixida_token=${tokenFor(user)}` } : {}),
        ...options.headers,
      },
    });

  return { request, close: () => new Promise((resolve) => server.close(resolve)) };
}
