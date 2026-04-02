import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const primaryFirebaseConfig = {
  apiKey: "AIzaSyClDy3taVuv4GoAoFX1LSpyVoTyOb0141E",
  authDomain: "movies-96114.firebaseapp.com",
  databaseURL: "https://movies-96114-default-rtdb.firebaseio.com",
  projectId: "movies-96114",
  storageBucket: "movies-96114.firebasestorage.app",
  messagingSenderId: "769716003738",
  appId: "1:769716003738:web:d2bddca3a20df4283a9023"
};

export const primaryApp = !getApps().length ? initializeApp(primaryFirebaseConfig, "PrimaryApp") : getApp("PrimaryApp");
export const db = getDatabase(primaryApp);
export const auth = getAuth(primaryApp);
