// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC_MTHifYBZHKQP2BAd504jMz2KADBQCfo",
  authDomain: "quickhelper-76faa.firebaseapp.com",
  projectId: "quickhelper-76faa",
  storageBucket: "quickhelper-76faa.firebasestorage.app",
  messagingSenderId: "756440366132",
  appId: "1:756440366132:web:a3ab41d23d47015d8cde61",
  measurementId: "G-QW93YHLW9S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);