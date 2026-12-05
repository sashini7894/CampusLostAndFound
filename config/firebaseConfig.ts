// config/firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAhC6ITFZWSROuEjBmbTg65Hr2Lb8Ah_3Y",
  authDomain: "campuslostandfound-10f10.firebaseapp.com",
  projectId: "campuslostandfound-10f10",
  storageBucket: "campuslostandfound-10f10.firebasestorage.app",
  messagingSenderId: "692800213119",
  appId: "1:692800213119:web:c017b103a4e821d7c6af4a",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);