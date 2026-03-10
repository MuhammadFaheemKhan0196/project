// admin.js
// Basic admin panel logic using Firebase compat SDK
// 1) Add your firebaseConfig below
// 2) Upload this file and admin.html/admin.css on same folder

// ====== PASTE YOUR FIREBASE CONFIG HERE ======
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
// =============================================

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// DOM
const loginBox = document.getElementById('loginBox');
const dashboardBox = document.getElementById('dashboardBox');
const btnLogin = document.getElementById('btnLogin');
const btnCreate = document.getElementById('btnCreate');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const adminEmailSpan = document.getElementById('admin-email');
const btnSignOut = document.getElementById('btnSignOut');
const btnAdd = document.getElementById('btnAdd');
const modal = document.getElementById('modal');
const propertyForm = document.getElementById('propertyForm');
const modalTitle = document.getElementById('modalTitle');
const modalCancel = document.getElementById('modalCancel');
const propertiesContainer = document.getElementById('propertiesContainer');

let editMode = false;
let editDocId = null;

// AUTH: show login or dashboard depending on auth state
auth.onAuthStateChanged(user => {
  if (user) {
    loginBox.style.display = 'none';
    dashboardBox.style.display = 'block';
    adminEmailSpan.textContent = user.email;
    startPropertiesListener();
  } else {
    loginBox.style.display = 'block';
    dashboardBox.style.display = 'none';
    adminEmailSpan.textContent = '—';
    stopPropertiesListener();
  }
});

// Create admin user (simple, use console/create admin for production)
btnCreate.addEventListener('click', async () => {
  const email = loginEmail.value.trim();
  const pass = loginPassword.value.trim();
  if (!email || !pass) return alert('Enter email & password');
  try {
    await auth.createUserWithEmailAndPassword(email, pass);
    alert('Admin user created. You are signed in now.');
  } catch (err) {
    alert('Error creating user: ' + err.message);
  }
});

// Login
btnLogin.addEventListener('click', async () => {
  const email = loginEmail.value.trim();
  const pass = loginPassword.value.trim();
  if (!email || !pass) return alert('Enter email & password');
  try {
    await auth.signInWithEmailAndPassword(email, pass);
  } catch (err) {
    alert('Login error: ' + err.message);
  }
});

// Sign out
btnSignOut.addEventListener('click', () => auth.signOut());

// Open add modal
btnAdd.addEventListener('click', () => {
  openModalForAdd();
});

modalCancel.addEventListener('click', closeModal);

// Modal form submit (add or edit)
propertyForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('p_title').value.trim();
  const location = document.getElementById('p_location').value.trim();
  const price = Number(document.getElementById('p_price').value);
  const image = document.getElementById('p_image').value.trim();
  const desc = document.getElementById('p_desc').value.trim();

  if (!title || !location || !price || !image) {
    return alert('Please fill title, location, price and image URL');
  }

  try {
    if (!editMode) {
      await db.collection('properties').add({
        title, location, price, image, description: desc, createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else {
      await db.collection('properties').doc(editDocId).update({
        title, location, price, image, description: desc, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      editMode = false;
      editDocId = null;
    }
    closeModal();
  } catch (err) {
    alert('Save error: ' + err.message);
  }
});

// Modal helpers
function openModalForAdd(){
  editMode = false; editDocId = null;
  modalTitle.textContent = 'Add Property';
  propertyForm.reset();
  modal.style.display = 'flex';
}
function openModalForEdit(doc){
  editMode = true;
  editDocId = doc.id;
  modalTitle.textContent = 'Edit Property';
  document.getElementById('p_title').value = doc.data().title || '';
  document.getElementById('p_location').value = doc.data().location || '';
  document.getElementById('p_price').value = doc.data().price || '';
  document.getElementById('p_image').value = doc.data().image || '';
  document.getElementById('p_desc').value = doc.data().description || '';
  modal.style.display = 'flex';
}
function closeModal(){
  modal.style.display = 'none';
  propertyForm.reset();
  editMode = false;
  editDocId = null;
}

// ---------- Firestore realtime listener ----------
let unsubscribe = null;
function startPropertiesListener(){
  if (unsubscribe) return;
  unsubscribe = db.collection('properties').orderBy('createdAt','desc')
    .onSnapshot(snapshot => {
      propertiesContainer.innerHTML = '';
      snapshot.forEach(doc => {
        propertiesContainer.appendChild(renderPropertyCard(doc));
      });
    }, err => {
      console.error('Listener error', err);
    });
}
function stopPropertiesListener(){
  if (unsubscribe) { unsubscribe(); unsubscribe = null; }
}

// Build card DOM matching your design
function renderPropertyCard(doc){
  const data = doc.data();
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = doc.id;

  card.innerHTML = `
    <img src="${escapeHtml(data.image || '')}" alt="${escapeHtml(data.title || 'Property')}"/>
    <h3>${escapeHtml(data.title || '')}</h3>
    <p><strong>Location:</strong> ${escapeHtml(data.location || '')}</p>
    <p><strong>Price:</strong> $${escapeHtml(data.price || '')}</p>
    <p>${escapeHtml(data.description || '')}</p>
    <div class="actions">
      <button class="edit">Edit</button>
      <button class="del">Delete</button>
    </div>
  `;

  // Edit button
  card.querySelector('.edit').addEventListener('click', () => {
    openModalForEdit(doc);
  });

  // Delete button
  card.querySelector('.del').addEventListener('click', async () => {
    if (!confirm('Delete this property?')) return;
    try {
      await db.collection('properties').doc(doc.id).delete();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  });

  return card;
}

// small helper to avoid XSS if fields contain HTML
function escapeHtml(text){
  return String(text).replace(/[&<>"'`=\/]/g, function(s){ return ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'
  })[s]; });
}
