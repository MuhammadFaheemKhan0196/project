// index.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

// ✅ Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAu25-5RST6LsGygx40MwanDOZ1vS76pVg",
  authDomain: "eyestate.firebaseapp.com",
  projectId: "eyestate",
  storageBucket: "eyestate.appspot.com",
  messagingSenderId: "105659833041",
  appId: "1:105659833041:web:474a65b22b452c45cb83f0",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Reference to Firestore collection
const itemsCol = collection(db, "items");

// Get the container for dynamic cards
const cardsContainer = document.getElementById("cardsContainer");

// Listen for realtime updates
onSnapshot(itemsCol, (snapshot) => {
  cardsContainer.innerHTML = ""; // Clear existing cards

  snapshot.forEach((doc) => {
    const data = doc.data();
    cardsContainer.innerHTML += `
      <div class="property-grid-card">
        <div class="img">
          <img src="${data.image}" width="200" alt="${data.name}">
        </div>
        <div class="content">
          <div class="para1"><p>${data.name}</p></div>
          <div class="para2"><p>${data.category}</p></div>
          <div class="para3"><p>$${data.price}</p></div>
          <button style="width: 270px; border: 1px solid black; border-radius: 8px; padding: 2px; background-color: white;">View Detail</button>
        </div>
      </div>
    `;
  });
});

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
