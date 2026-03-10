// admin.js - admin panel logic: auth, role-check, CRUD, image upload/delete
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

/* --------------------------
   DOM refs
---------------------------*/
const loginSection = document.getElementById('login-section');
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');

const dashboard = document.getElementById('dashboard');
const adminEmailSpan = document.getElementById('admin-email');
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

/* --------------------------
   Helper utilities
---------------------------*/
function showLogin(msg = '') {
  loginSection.style.display = '';
  dashboard.style.display = 'none';
  loginMessage.textContent = msg;
}

function showDashboardUI(user) {
  loginSection.style.display = 'none';
  dashboard.style.display = '';
  adminEmailSpan.textContent = user.email || user.uid;
}

/* escape helper for insertion into HTML */
function escapeHtml(str){
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* --------------------------
   Auth: login / logout / role check
   Admin role: we check Firestore collection "admins" for a document with id = user.uid
---------------------------*/
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMessage.textContent = 'Signing in...';
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    loginMessage.textContent = 'Signed in.';
  } catch (err) {
    console.error('Login error', err);
    loginMessage.textContent = 'Login failed: ' + (err.message || err);
  }
});

logoutBtn.addEventListener('click', async () => {
  await signOut(auth);
});

/* Auth state listener + admin role check */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    showLogin('');
    adminEmailSpan.textContent = '';
    return;
  }

  // check admins collection (doc id = uid)
  try {
    const adminDocRef = doc(db, 'admins', user.uid);
    const adminSnap = await getDoc(adminDocRef);
    if (!adminSnap.exists()) {
      // not an admin
      await signOut(auth);
      showLogin('Access denied: not an admin.');
      return;
    }
    // user is admin - show dashboard
    showDashboardUI(user);
    startItemsListener();
  } catch (err) {
    console.error('Role check error', err);
    showLogin('Error checking admin role.');
  }
});

/* --------------------------
   Items listener (real-time)
---------------------------*/
let unsubItems = null;
function startItemsListener(){
  // detach previous if any
  if (typeof unsubItems === 'function') unsubItems();

  unsubItems = onSnapshot(itemsRef, (snapshot) => {
    itemsTableBody.innerHTML = '';
    snapshot.forEach(docSnap => {
      const item = docSnap.data();
      const id = docSnap.id;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(item.name || item.title || '')}</td>
        <td>${escapeHtml(item.category || '')}</td>
        <td>${escapeHtml(item.price ?? '')}</td>
        <td>${item.image ? '<img src="'+escapeHtml(item.image)+'" class="thumb" />' : ''}</td>
        <td>
          <button class="edit-btn" data-id="${id}">Edit</button>
          <button class="delete-btn" data-id="${id}">Delete</button>
        </td>
      `;
      itemsTableBody.appendChild(tr);
    });

    // attach handlers
    itemsTableBody.querySelectorAll('.delete-btn').forEach(btn=>{
      btn.onclick = async () => {
        const id = btn.dataset.id;
        if (!confirm('Delete this item?')) return;
        try {
          // get doc to read storagePath (if any)
          const docRef = doc(db, 'items', id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            // delete storage file if we stored a storagePath
            if (data.storagePath) {
              try {
                await deleteObject(storageRef(storage, data.storagePath));
              } catch(e){
                console.warn('Could not delete storage object (maybe already deleted):', e);
              }
            }
          }
          await deleteDoc(doc(db,'items',id));
          alert('Deleted');
        } catch (err) {
          console.error('Delete error', err);
          alert('Delete failed: ' + (err.message || err));
        }
      };
    });

    itemsTableBody.querySelectorAll('.edit-btn').forEach(btn=>{
      btn.onclick = async () => {
        const id = btn.dataset.id;
        try {
          const docRef = doc(db,'items',id);
          const docSnap = await getDoc(docRef);
          if (!docSnap.exists()) return alert('Item not found');
          const data = docSnap.data();
          // populate form
          editId = id;
          itemIdInput.value = id;
          titleInput.value = data.name || data.title || '';
          categoryInput.value = data.category || '';
          priceInput.value = data.price ?? '';
          descInput.value = data.description || '';
          imageUrlInput.value = data.image || '';
          if (data.image) {
            previewImg.src = data.image;
            previewImg.style.display = '';
          } else {
            previewImg.style.display = 'none';
            previewImg.src = '';
          }
          document.getElementById('form-title').textContent = 'Edit Item';
        } catch(err){
          console.error(err);
          alert('Failed to load item for edit.');
        }
      };
    });

  }, (err) => {
    console.error('onSnapshot items error', err);
    itemsTableBody.innerHTML = '<tr><td colspan="5" style="color:red">Error loading items.</td></tr>';
  });
}

/* --------------------------
   Form: add/edit item (with optional file upload)
---------------------------*/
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
    // If a file is provided, upload and get URL
    if (file) {
      const path = `items/${Date.now()}_${file.name.replace(/\s/g,'_')}`;
      const sRef = storageRef(storage, path);
      await uploadBytes(sRef, file);
      const downloadURL = await getDownloadURL(sRef);
      data.image = downloadURL;
      data.storagePath = sRef.fullPath; // store path for deletion later
    } else if (imageUrl) {
      // image provided as URL (no storagePath)
      data.image = imageUrl;
      data.storagePath = null;
    }

    if (editId) {
      // update existing
      await updateDoc(doc(db, 'items', editId), data);
      formMessage.textContent = 'Updated.';
    } else {
      // add new
      data.createdAt = new Date().toISOString();
      await addDoc(itemsRef, data);
      formMessage.textContent = 'Added.';
    }

    // reset form
    itemForm.reset();
    previewImg.style.display = 'none';
    editId = null;
    document.getElementById('form-title').textContent = 'Add / Edit Item';
  } catch (err) {
    console.error('Save error', err);
    formMessage.textContent = 'Save failed: ' + (err.message || err);
  }
});

/* cancel edit */
cancelEditBtn.addEventListener('click', () => {
  editId = null;
  itemForm.reset();
  previewImg.style.display = 'none';
  document.getElementById('form-title').textContent = 'Add / Edit Item';
});

/* preview image when file selected */
imageFileInput.addEventListener('change', () => {
  const f = imageFileInput.files[0];
  if (!f) {
    previewImg.style.display = 'none';
    previewImg.src = '';
    return;
  }
  const url = URL.createObjectURL(f);
  previewImg.src = url;
  previewImg.style.display = '';
});
