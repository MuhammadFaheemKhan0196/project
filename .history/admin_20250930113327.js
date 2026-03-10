import { auth, db, doc, getDoc, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "./firebase.js";

const loginForm = document.getElementById("loginForm");
const dashboard = document.getElementById("dashboard");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const loginError = document.getElementById("loginError");

// Login
loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    loginError.textContent = error.message;
  }
});

// Auth State Change
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const adminRef = doc(db, "admins", user.uid);
    const adminSnap = await getDoc(adminRef);

    if (adminSnap.exists()) {
      // ✅ User is admin
      loginForm.style.display = "none";
      dashboard.style.display = "block";
    } else {
      // ❌ Not an admin
      alert("You are not an admin!");
      await signOut(auth);
    }
  } else {
    // No user logged in
    loginForm.style.display = "block";
    dashboard.style.display = "none";
  }
});

// Logout
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
  });
}
