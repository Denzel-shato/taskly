// Import the functions you need from the SDKs you need
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA96eRCmUEdN4wDrNh-xlOIEmq5W4Dg8j8",
  authDomain: "taskly0.firebaseapp.com",
  projectId: "taskly0",
  storageBucket: "taskly0.firebasestorage.app",
  messagingSenderId: "834246235558",
  appId: "1:834246235558:web:1ff21e6e888c54b054ab67",
};

// Initialize Firebase
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
