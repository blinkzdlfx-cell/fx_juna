// Firebase configuration
// Replace with your Firebase project config from Firebase Console

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBZn6gBobqnly1QBoGPDd5dPp90gYB3os0",
  authDomain: "fx-juna.firebaseapp.com",
  projectId: "fx-juna",
  storageBucket: "fx-juna.firebasestorage.app",
  messagingSenderId: "216037876190",
  appId: "1:216037876190:web:c939a360d5176e1c017d4f"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export async function firebaseSignIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return {
    id: cred.user.uid,
    email: cred.user.email,
    user_metadata: { full_name: cred.user.displayName || "" }
  };
}

export async function firebaseSignUp(email, password, fullName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  // Update profile with name
  await cred.user.updateProfile({ displayName: fullName });
  return {
    id: cred.user.uid,
    email: cred.user.email,
    user_metadata: { full_name: fullName }
  };
}

export async function firebaseSignOut() {
  await signOut(auth);
}

export function onFirebaseAuthChanged(callback) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      callback({
        id: user.uid,
        email: user.email,
        user_metadata: { full_name: user.displayName || "" }
      });
    } else {
      callback(null);
    }
  });
}