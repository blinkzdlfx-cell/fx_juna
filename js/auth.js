import { firebaseSignIn, firebaseSignUp } from "./firebase.js";
import { toast, setupPasswordToggle, injectFooter, registerSW, findOrCreateUser } from "./app.js";

injectFooter();
registerSW();

/* --- LOGIN --- */
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  setupPasswordToggle("password", "togglePw");
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = loginForm.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Signing in...";
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      const fbUser = await firebaseSignIn(email, password);
      // Link Firebase user to Neon DB
      const dbUser = await findOrCreateUser(fbUser.id, email, fbUser.user_metadata.full_name);
      localStorage.setItem("fxjuna_user", JSON.stringify({ id: dbUser.id, email: dbUser.email, user_metadata: { full_name: dbUser.full_name } }));
      location.replace("dashboard.html");
    } catch (err) {
      const errorMessages = {
        "auth/user-not-found": "No account found with this email address.",
        "auth/wrong-password": "Incorrect password. Please try again.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/user-disabled": "This account has been disabled. Please contact support.",
        "auth/too-many-requests": "Too many failed attempts. Please try again later.",
        "auth/network-request-failed": "Network error. Please check your connection and try again."
      };
      const message = errorMessages[err.code] || "Invalid email or password. Please try again.";
      toast(message, "error");
      btn.disabled = false; btn.textContent = "Login";
    }
  });
}

/* --- SIGNUP --- */
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  setupPasswordToggle("password", "togglePw");
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = signupForm.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Creating account...";
    const full_name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      const fbUser = await firebaseSignUp(email, password, full_name);
      // Link Firebase user to Neon DB
      const dbUser = await findOrCreateUser(fbUser.id, email, full_name);
      localStorage.setItem("fxjuna_user", JSON.stringify({ id: dbUser.id, email: dbUser.email, user_metadata: { full_name: dbUser.full_name } }));
      toast("Account created successfully! Welcome to FXJuna.");
      setTimeout(() => location.replace("dashboard.html"), 1000);
    } catch (err) {
      const errorMessages = {
        "auth/email-already-in-use": "An account with this email already exists. Please log in instead.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password is too weak. Please use at least 6 characters.",
        "auth/network-request-failed": "Network error. Please check your connection and try again."
      };
      const message = errorMessages[err.code] || "Failed to create account. Please try again.";
      toast(message, "error");
      btn.disabled = false; btn.textContent = "Create Account";
    }
  });
}

/* --- FORGOT --- */
const forgotForm = document.getElementById("forgotForm");
if (forgotForm) {
  forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const btn = forgotForm.querySelector("button[type=submit]");
    try {
      btn.disabled = true; btn.textContent = "Sending...";
      // Firebase password reset is handled in forgot-password.html
      toast("Please use the 'Forgot Password' page to reset your password.", "info");
    } catch (err) {
      toast("Unable to process request. Please try again later.", "error");
    }
    btn.disabled = false; btn.textContent = "Send Reset Link";
  });
}