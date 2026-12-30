import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const app=initializeApp({apiKey:"AIzaSyDNzCaGI2Loddpj2KBeZ1_WvU69hViPPXs",authDomain:"lakshapathi-game-38886.firebaseapp.com",projectId:"lakshapathi-game-38886",storageBucket:"lakshapathi-game-38886.firebasestorage.app",messagingSenderId:"927451453324",appId:"1:927451453324:web:05761795c743d91a8028a9"});
export const auth=getAuth(app),db=getFirestore(app);
export {collection,getDocs,deleteDoc} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
export {GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,doc,getDoc,setDoc};
