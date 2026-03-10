// ✅ Step 1: Firebase Config
const db = getFirestore(app);
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const itemsRef = db.collection("items");

// ✅ Step 2: Add Item
document.getElementById("itemForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const category = document.getElementById("category").value;
  const price = parseFloat(document.getElementById("price").value);
  const image = document.getElementById("image").value;

  await itemsRef.add({ name, category, price, image });
  alert("Item added!");
  e.target.reset();
});

// ✅ Step 3: Show Items
const itemsTable = document.getElementById("itemsTable");
itemsRef.onSnapshot(snapshot => {
  itemsTable.innerHTML = "";
  snapshot.forEach(doc => {
    const data = doc.data();
    const row = `
      <tr>
        <td>${data.name}</td>
        <td>${data.category}</td>
        <td>$${data.price}</td>
        <td><img src="${data.image}" width="60"></td>
        <td>
          <button class="action edit" onclick="editItem('${doc.id}','${data.name}','${data.category}',${data.price},'${data.image}')">Edit</button>
          <button class="action delete" onclick="deleteItem('${doc.id}')">Delete</button>
        </td>
      </tr>`;
    itemsTable.innerHTML += row;
  });
});

// ✅ Step 4: Delete Item
async function deleteItem(id) {
  await itemsRef.doc(id).delete();
  alert("Item deleted!");
}

// ✅ Step 5: Edit Item
async function editItem(id, name, category, price, image) {
  document.getElementById("name").value = name;
  document.getElementById("category").value = category;
  document.getElementById("price").value = price;
  document.getElementById("image").value = image;

  document.getElementById("itemForm").onsubmit = async (e) => {
    e.preventDefault();
    await itemsRef.doc(id).update({
      name: document.getElementById("name").value,
      category: document.getElementById("category").value,
      price: parseFloat(document.getElementById("price").value),
      image: document.getElementById("image").value
    });
    alert("Item updated!");
    document.getElementById("itemForm").reset();
    document.getElementById("itemForm").onsubmit = null; // reset to default
  };
}


