// src/lib/loggedIn.ts
// Browser-only: is someone logged in? Reads the readable flag cookie (grants nothing, the server still checks the real session).
export const isLoggedIn = () => typeof document !== "undefined" && document.cookie.split("; ").includes("tls_logged_in=1");
