import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB2SeHvfoH_pzlTG8SY1nt0nAwxnaTUMfs",
  authDomain: "geoloc-98437.firebaseapp.com",
  databaseURL: "https://geoloc-98437-default-rtdb.firebaseio.com",
  projectId: "geoloc-98437",
  storageBucket: "geoloc-98437.firebasestorage.app",
  messagingSenderId: "52846283007",
  appId: "1:52846283007:web:fb91c7742a752c5f4364ca"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { auth, db };
