// admin.js — handles login, role-check (admins collection doc id = uid), CRUD and image upload/delete
import { auth, db, storage, itemsRef } from './firebase.js';

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js";

import {
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-storage.js";

/* DOM */
const loginSection = document.getElementById('login-section');
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const loginBtn = document.getElementById('login-btn');

const dashboard = document.getElementById('dashboard');
const adminInfo = document.getElementById('admin-info');
const logoutBtn = document.getElementById('logout-btn');

const itemForm = document.getElementById('item-form');
const itemIdInput = document.getElementById('item-id');
const titleInput = document.getElementById('item-title');
const categoryInput = document.getElementById('item-category');
const priceInput = document.getElementById('item-price');
const descInput = document.getElementById('item-description');
const imageUrlInput = document.getElementById('item-image-url');
const imageFileInput = document.getElementById('item-image-file');
const previewImg = document.getElementById('preview-img');
const formMessage = document.getElementById('form-message');
const cancelEditBtn = document.getElementById('cancel-edit');

const itemsTableBody = document.querySelector('#items-table tbody');

let editId = null;
let unsubscribeItems = null;

/* Helpers */
function showLogin(msg = '') {
  loginSection.style.display = '';
  dashboard.style.display = 'none';
  loginMessage.textContent = msg;
}
function showDashboard(user) {
  loginSection.style.display = 'none';
  dashboard.style.display = '';
  adminInfo.textContent = `Signed in as: ${user.email || user.uid}`;
}
function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

/* LOGIN submit */
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMessage.textContent = 'Signing in...';
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginMessage.textContent = '';
  } catch (err) {
    console.error('signIn error', err);
    loginMessage.textContent = 'Login failed: ' + (err.message || err);
  }
});

/* LOGOUT */
logoutBtn?.addEventListener('click', async () => {
  await signOut(auth);
});

/* AUTH STATE & ADMIN CHECK */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    // not signed in
    if (typeof unsubscribeItems === 'function') {
      unsubscribeItems(); unsubscribeItems = null;
    }
    showLogin('');
    return;
  }

  // Check admins collection for document id = uid
  try {
    const adminDocRef = doc(db, 'admins', user.uid);
    const adminSnap = await getDoc(adminDocRef);
    if (!adminSnap.exists()) {
      // not an admin => sign out and show message
      await signOut(auth);
      showLogin('Access denied — your UID is not in the admins collection.');
      return;
    }
    // OK: show dashboard
    showDashboard(user);
    startItemsListener();
  } catch (err) {
    console.error('admin check error', err);
    await signOut(auth);
    showLogin('Error checking admin role.');
  }
});

/* ITEMS: real-time list */
function startItemsListener() {
  if (typeof unsubscribeItems === 'function') {
    unsubscribeItems();
    unsubscribeItems = null;
  }
  unsubscribeItems = onSnapshot(itemsRef, (snapshot) => {
    itemsTableBody.innerHTML = '';
    snapshot.forEach(docSnap => {
      const item = docSnap.data();
      const id = docSnap.id;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(item.name || '')}</td>
        <td>${escapeHtml(item.category || '')}</td>
        <td>${escapeHtml(item.price ?? '')}</td>
        <td>${item.image ? '<img class="thumb" src="'+escapeHtml(item.image)+'" />' : ''}</td>
        <td>
          <button class="edit-btn" data-id="${id}">Edit</button>
          <button class="delete-btn" data-id="${id}">Delete</button>
        </td>
      `;
      itemsTableBody.appendChild(tr);
    });

    // attach handlers
    itemsTableBody.querySelectorAll('.edit-btn').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        try {
          const docRef = doc(db, 'items', id);
          const snap = await getDoc(docRef);
          if (!snap.exists()) return alert('Item not found.');
          const data = snap.data();
          editId = id;
          itemIdInput.value = id;
          titleInput.value = data.name || '';
          categoryInput.value = data.category || '';
          priceInput.value = data.price ?? '';
          descInput.value = data.description || '';
          imageUrlInput.value = data.image || '';
          if (data.image) {
            previewImg.src = data.image;
            previewImg.style.display = '';
          } else { previewImg.style.display = 'none'; previewImg.src = ''; }
          document.getElementById('form-title').textContent = 'Edit Property';
        } catch (err) {
          console.error(err); alert('Failed to load item for editing.');
        }
      };
    });

    itemsTableBody.querySelectorAll('.delete-btn').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        if (!confirm('Delete this item?')) return;
        try {
          // read doc to find stored storagePath (if any)
          const docRef = doc(db, 'items', id);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            const data = snap.data();
            if (data.storagePath) {
              try { await deleteObject(storageRef(storage, data.storagePath)); }
              catch(e){ console.warn('delete storage object error', e); }
            }
          }
          await deleteDoc(docRef);
          alert('Deleted successfully.');
        } catch (err) {
          console.error('delete error', err); alert('Delete failed.');
        }
      };
    });

  }, (err) => {
    console.error('items onSnapshot error', err);
    itemsTableBody.innerHTML = '<tr><td colspan="5" style="color:red">Error loading items.</td></tr>';
  });
}

/* FORM SUBMIT: add / update with image upload handling */
itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMessage.textContent = 'Saving...';

  const title = titleInput.value.trim();
  const category = categoryInput.value.trim();
  const price = parseFloat(priceInput.value) || 0;
  const description = descInput.value.trim();
  const imageUrl = imageUrlInput.value.trim();
  const file = imageFileInput.files[0];

  const data = {
    name: title,
    category,
    price,
    description,
    updatedAt: new Date().toISOString()
  };

  try {
    let previousStoragePath = null;
    if (editId) {
      // get previous doc to inspect storagePath
      const prevSnap = await getDoc(doc(db, 'items', editId));
      if (prevSnap.exists()) previousStoragePath = prevSnap.data().storagePath || null;
    }

    // If file chosen, upload it
    if (file) {
      const safeName = file.name.replace(/\s+/g,'_');
      const path = `items/${Date.now()}_${safeName}`;
      const sRef = storageRef(storage, path);
      await uploadBytes(sRef, file);
      const downloadURL = await getDownloadURL(sRef);
      data.image = downloadURL;
      data.storagePath = sRef.fullPath;
    } else if (imageUrl) {
      data.image = imageUrl;
      data.storagePath = null;
    } else {
      // If editing and no new image provided, leave existing image intact (don't overwrite)
      if (editId) {
        const prevSnap = await getDoc(doc(db,'items',editId));
        if (prevSnap.exists()) {
          const prev = prevSnap.data();
          if (prev.image) {
            data.image = prev.image;
            data.storagePath = prev.storagePath || null;
          } else {
            data.image = '';
            data.storagePath = null;
          }
        }
      } else {
        data.image = '';
        data.storagePath = null;
      }
    }

    if (editId) {
      // update
      await updateDoc(doc(db,'items',editId), data);
      // if uploaded a new file and previousStoragePath exists and is different, delete old
      if (file && previousStoragePath && previousStoragePath !== data.storagePath) {
        try { await deleteObject(storageRef(storage, previousStoragePath)); }
        catch(e){ console.warn('old storage delete failed', e); }
      }
      formMessage.textContent = 'Updated.';
    } else {
      data.createdAt = new Date().toISOString();
      await addDoc(itemsRef, data);
      formMessage.textContent = 'Added.';
    }

    // reset
    editId = null;
    itemForm.reset();
    previewImg.style.display = 'none';
    document.getElementById('form-title').textContent = 'Add / Edit Property';
  } catch (err) {
    console.error('save error', err);
    formMessage.textContent = 'Save failed: ' + (err.message || err);
  }
});

/* Cancel edit */
cancelEditBtn.addEventListener('click', () => {
  editId = null;
  itemForm.reset();
  previewImg.style.display = 'none';
  document.getElementById('form-title').textContent = 'Add / Edit Property';
});

/* Preview when a file is chosen */
imageFileInput.addEventListener('change', () => {
  const f = imageFileInput.files[0];
  if (!f) { previewImg.style.display = 'none'; previewImg.src = ''; return; }
  const url = URL.createObjectURL(f);
  previewImg.src = url;
  previewImg.style.display = '';
});
