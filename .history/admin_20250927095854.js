import { db, itemsRef } from './firebase.js';
import { addDoc, getDocs, onSnapshot, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

const itemForm = document.getElementById('itemForm');
const itemsTable = document.getElementById('itemsTable');
let editId = null;

// Add or Edit Item
itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const category = document.getElementById('category').value;
  const price = parseFloat(document.getElementById('price').value);
  const image = document.getElementById('image').value;

  if(editId){
    const docRef = doc(db, "items", editId);
    await updateDoc(docRef, { name, category, price, image });
    alert("Item updated!");
    editId = null;
    document.getElementById('submitBtn').textContent = "Add Item";
  } else {
    await addDoc(itemsRef, { name, category, price, image });
    alert("Item added!");
  }

  itemForm.reset();
});

// Show Items (real-time)
onSnapshot(itemsRef, (snapshot) => {
  itemsTable.innerHTML = "";
  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const id = docSnap.id;
    const row = `
      <tr>
        <td>${data.name}</td>
        <td>${data.category}</td>
        <td>$${data.price}</td>
        <td><img src="${data.image}" width="60"></td>
        <td>
          <button class="edit" onclick="editItem('${id}','${data.name}','${data.category}',${data.price},'${data.image}')">Edit</button>
          <button class="delete" onclick="deleteItem('${id}')">Delete</button>
        </td>
      </tr>`;
    itemsTable.innerHTML += row;
  });
});

// Delete Item
window.deleteItem = async (id) => {
  await deleteDoc(doc(db, "items", id));
  alert("Item deleted!");
};

// Edit Item
window.editItem = (id, name, category, price, image) => {
  editId = id;
  document.getElementById('name').value = name;
  document.getElementById('category').value = category;
  document.getElementById('price').value = price;
  document.getElementById('image').value = image;
  document.getElementById('submitBtn').textContent = "Update Item";
};



import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
