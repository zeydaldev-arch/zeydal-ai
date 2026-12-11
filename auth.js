
"use strict";

// ==========================================
// ZEYDAL AI - AUTH SYSTEM
// ==========================================

const ZEYDAL_API_URL =
  "https://zeydal-ai-api.zeydal-dev.workers.dev";

const ZEYDAL_SESSION_KEY = "zeydal_ai_session";

function getZeydalToken() {
  return localStorage.getItem(ZEYDAL_SESSION_KEY);
}

// ==========================================
// API REQUEST
// ==========================================

async function zeydalRequest(action, data = {}, authenticated = false) {
  const token = getZeydalToken();

  const headers = {
    "Content-Type": "application/json"
  };

  if (authenticated && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(ZEYDAL_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({
      action,
      ...data
    })
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
      result.error ||
      "İşlem başarısız."
    );
  }

  return result;
}

// ==========================================
// REGISTER
// ==========================================

async function zeydalRegister(email, password) {
  const result = await zeydalRequest("register", {
    email,
    password
  });

  if (result.token) {
    localStorage.setItem(ZEYDAL_SESSION_KEY, result.token);
  }

  return result;
}

// ==========================================
// LOGIN
// ==========================================

async function zeydalLogin(email, password) {
  const result = await zeydalRequest("login", {
    email,
    password
  });

  if (result.token) {
    localStorage.setItem(ZEYDAL_SESSION_KEY, result.token);
  }

  return result;
}

// ==========================================
// SESSION CHECK
// ==========================================

async function zeydalCheckSession() {
  if (!getZeydalToken()) return false;

  try {
    const result = await zeydalRequest(
      "checkSession",
      {},
      true
    );

    return result.success !== false;
  } catch (error) {
    console.warn("Oturum kontrolü:", error.message);
    return false;
  }
}

// ==========================================
// LOGOUT
// ==========================================

async function zeydalLogout() {
  try {
    if (getZeydalToken()) {
      await zeydalRequest("logout", {}, true);
    }
  } finally {
    localStorage.removeItem(ZEYDAL_SESSION_KEY);
  }
}

// ==========================================
// AUTHENTICATED REQUEST
// ==========================================

async function zeydalAuthenticatedRequest(action, data = {}) {
  if (!getZeydalToken()) {
    throw new Error("Önce giriş yapmalısınız.");
  }

  return await zeydalRequest(action, data, true);
}

// ==========================================
// COMPATIBLE REQUEST
// ==========================================

async function zeydalUniversalRequest(action, data = {}) {
  if (action === "check-session" || action === "checkSession") {
    const valid = await zeydalCheckSession();

    return {
      success: valid,
      authenticated: valid
    };
  }

  if (action === "login") {
    return zeydalLogin(data.email, data.password);
  }

  if (action === "register") {
    return zeydalRegister(data.email, data.password);
  }

  if (action === "logout") {
    await zeydalLogout();
    return { success: true };
  }

  return zeydalAuthenticatedRequest(action, data);
}

// ==========================================
// GLOBAL API
// ==========================================

window.ZEYDAL_AUTH = {
  register: zeydalRegister,
  login: zeydalLogin,
  logout: zeydalLogout,
  request: zeydalUniversalRequest,
  checkSession: zeydalCheckSession,
  isLoggedIn: () => Boolean(getZeydalToken())
};

console.log("ZEYDAL AI: Kimlik doğrulama sistemi hazır.");
