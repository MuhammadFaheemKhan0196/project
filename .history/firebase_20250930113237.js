// Firebase Modular SDK v12+
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAu25-5RST6LsGygx40MwanDOZ1vS76pVg",
  authDomain: "eyestate.firebaseapp.com",
  projectId: "eyestate",
  storageBucket: "eyestate.appspot.com",
  messagingSenderId: "105659833041",
  appId: "1:105659833041:web:474a65b22b452c45cb83f0",
  measurementId: "G-DK9K2RZ3RK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const db = getFirestore(app);
export const auth = getAuth(app);
export { collection, doc, getDoc, signInWithEmailAndPassword, signOut, onAuthStateChanged };
