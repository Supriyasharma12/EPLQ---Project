// =============================
// Firebase Initialization
// =============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } 
  from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, getDocs, collection, addDoc } 
  from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";


  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyC1gXQz2Va4pUKmPTyoAN7mB06UmUbh3eA",
    authDomain: "eplq-project-9d15e.firebaseapp.com",
    projectId: "eplq-project-9d15e",
    storageBucket: "eplq-project-9d15e.firebasestorage.app",
    messagingSenderId: "453975254376",
    appId: "1:453975254376:web:5351043d05125879d3a2dd",
    measurementId: "G-V7B0HEFKR8"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);

// =============================
// index page 
// =============================
// Smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute("href"))
      .scrollIntoView({ behavior: "smooth" });
  });
});

// Shared JS file
document.addEventListener("DOMContentLoaded", () => {
  console.log("EPLQ Project Loaded ");
});


// Button ripple effect
document.querySelectorAll('.btn-primary, .btn-secondary').forEach(button => {
  button.addEventListener("click", function (e) {
    let x = e.clientX - e.target.offsetLeft;
    let y = e.clientY - e.target.offsetTop;

    let ripple = document.createElement("span");
    ripple.style.left = x + "px";
    ripple.style.top = y + "px";
    this.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });
});


// =============================
// Authentication
// =============================
const authForm = document.getElementById("authForm");
if (authForm) {
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    const message = document.getElementById("message");

    try {
      // Try login
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      routeUser(userCredential.user, role);
    } catch (error) {
      // If login fails → Register new user
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", userCredential.user.uid), { email, role });
        routeUser(userCredential.user, role);
      } catch (err) {
        message.innerText = "Error: " + err.message;
      }
    }
  });
}

// Redirect user by role
async function routeUser(user, role) {
  const userDoc = await getDoc(doc(db, "users", user.uid));
  const userData = userDoc.exists() ? userDoc.data() : { role };

  if (userData.role === "admin") {
    window.location.href = "admin-dashboard.html";
  } else {
    window.location.href = "user-dashboard.html";
  }
}

// =============================
// Admin – Add POI
// =============================
const poiForm = document.getElementById("poiForm");
if (poiForm) {
  poiForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("poiName").value;
    const lat = parseFloat(document.getElementById("latitude").value);
    const lon = parseFloat(document.getElementById("longitude").value);

    await addDoc(collection(db, "pois"), { name, lat, lon });
    alert("POI added successfully!");
    loadPOIs();
  });
}

// Load all POIs for admin view
async function loadPOIs() {
  const poiList = document.getElementById("poiList");
  if (!poiList) return;
  poiList.innerHTML = "";

  const querySnapshot = await getDocs(collection(db, "pois"));
  querySnapshot.forEach((docSnap) => {
    const poi = docSnap.data();
    const li = document.createElement("li");
    li.textContent = `${poi.name} (${poi.lat}, ${poi.lon})`;
    poiList.appendChild(li);
  });
}
loadPOIs();

// =============================
// User – Location + POI Search
// =============================
const searchBtn = document.getElementById("searchBtn");
if (searchBtn) {
  navigator.geolocation.getCurrentPosition((pos) => {
    const { latitude, longitude } = pos.coords;
    document.getElementById("userLocation").innerText = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    window.userCoords = { lat: latitude, lon: longitude };
  });

  searchBtn.addEventListener("click", async () => {
    const radius = parseFloat(document.getElementById("radius").value) || 2;
    const results = document.getElementById("results");
    results.innerHTML = "";

    const querySnapshot = await getDocs(collection(db, "pois"));
    querySnapshot.forEach((docSnap) => {
      const poi = docSnap.data();
      const distance = haversine(window.userCoords.lat, window.userCoords.lon, poi.lat, poi.lon);

      if (distance <= radius) {
        const li = document.createElement("li");
        li.textContent = `${poi.name} – ${distance.toFixed(2)} km`;
        results.appendChild(li);
      }
    });
  });
}

// Haversine formula for distance
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// =============================
// Logout
// =============================
function logout() {
  signOut(auth).then(() => {
    window.location.href = "index.html";
  });
}
window.logout = logout;
