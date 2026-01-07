import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Configuración de tu proyecto "clonface"
const firebaseConfig = {
  apiKey: "AIzaSyDQqi4VMTpXk7jj06ScO8WC2aHkQQLPKYc",
  authDomain: "clonface-c3c60.firebaseapp.com",
  projectId: "clonface-c3c60",
  storageBucket: "clonface-c3c60.firebasestorage.app",
  messagingSenderId: "626732877298",
  appId: "1:626732877298:web:129d803fa3fbb485e1176b"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Exportar base de datos y almacenamiento para usarlos en la App
export const db = getFirestore(app);
export const storage = getStorage(app);