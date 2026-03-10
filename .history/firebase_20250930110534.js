FILE: firebase.js
```javascript
// Firebase Modular SDK v12+
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { 
  getFirestore, 
  collection 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";
import { 
  getAuth 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js";
import { 
  getStorage 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-storage.js";

// Firebase configuration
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

// Firestore
export const db = getFirestore(app);
export const itemsRef = collection(db, "items");
export const contactsRef = collection(db, "contacts"); // optional

// Authentication
export const auth = getAuth(app);

// Storage
export const storage = getStorage(app);
```
