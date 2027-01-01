// مدخل تجميع Firebase SDK لتوليد www/vendor/firebase-sdk.js
// التشغيل: npm run build:firebase
export { initializeApp } from 'firebase/app';
export {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
export {
  getFirestore,
  doc,
  collection,
  getDoc,
  getDocFromServer,
  getDocs,
  deleteDoc,
  setDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  query,
  where
} from 'firebase/firestore';
