<script type="module">
  // Import Firebase
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
  import { getFirestore, collection, addDoc, getDocs, onSnapshot, doc, updateDoc, deleteDoc } 
    from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

  // Your Firebase Config
  const firebaseConfig = {
    apiKey: "AIzaSyAu25-5RST6LsGygx40MwanDOZ1vS76pVg",
    authDomain: "eyestate.firebaseapp.com",
    projectId: "eyestate",
    storageBucket: "eyestate.firebasestorage.app",
    messagingSenderId: "105659833041",
    appId: "1:105659833041:web:474a65b22b452c45cb83f0",
    measurementId: "G-DK9K2RZ3RK"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  // ✅ Example: Listen to "items" collection in Firestore
  const itemsRef = collection(db, "items");

  onSnapshot(itemsRef, (snapshot) => {
    snapshot.docs.forEach(doc => {
      console.log(doc.id, "=>", doc.data());
    });
  });
</script>

