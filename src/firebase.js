import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyCNLDlGGnF5aWOuqCs3DvvP0Z718VeAh5A",
    authDomain: "seguranca-patrimonial-385514.firebaseapp.com",
    projectId: "seguranca-patrimonial-385514",
    storageBucket: "seguranca-patrimonial-385514.appspot.com",
    messagingSenderId: "554015247688",
    appId: "1:554015247688:web:89c158586390868f9b8755"
}

const app = initializeApp(firebaseConfig);
// Initialize and export Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const otherDb = getFirestore(app, 'keytrackerpro')
