import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  linkWithCredential,
} from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAKqRzEcaJ4yc4nfV_Z-xHsgQt1KMDATKw',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'lake-valley-b23e2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'lake-valley-b23e2',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'lake-valley-b23e2.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '156953843011',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:156953843011:web:93197bb9c11234bfe4cbf6',
};

const missingKeys = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingKeys.length > 0 && import.meta.env.DEV) {
  console.warn(
    `[Firebase] Missing env vars: ${missingKeys.join(', ')}. Copy .env.example to .env.local`
  );
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Check redirect result on load
getRedirectResult(auth).catch((err) => {
  console.error('Redirect sign in error:', err);
});

export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    // Fallback to redirect if popup is blocked or fails in iframe
    if (
      error.code === 'auth/popup-blocked' ||
      error.code === 'auth/popup-closed-by-user' ||
      error.code === 'auth/cancelled-popup-request' ||
      error.message?.includes('popup')
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}

export async function signInWithEmail(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function registerWithEmail(email, password, displayName) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(result.user, { displayName });
  }
  return result.user;
}

export async function logOut() {
  await signOut(auth);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Not authenticated');
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function getIdToken(forceRefresh = false) {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadProfileImage(file, folder = 'avatars') {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed');
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Image must be smaller than 5 MB');
  }

  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  let url = '';
  try {
    const ext = file.name.split('.').pop() || 'jpg';
    const storageRef = ref(storage, `${folder}/${user.uid}/${Date.now()}.${ext}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    url = await getDownloadURL(storageRef);
  } catch (storageError) {
    console.warn('Firebase Storage upload failed, converting to data URL fallback:', storageError);
    url = await fileToDataUrl(file);
  }

  try {
    await updateProfile(user, { photoURL: url });
  } catch (err) {
    console.warn('Firebase Auth updateProfile photoURL failed:', err);
  }

  return url;
}

export async function uploadBannerImage(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed');
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Image must be smaller than 5 MB');
  }

  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  try {
    const ext = file.name.split('.').pop() || 'jpg';
    const storageRef = ref(storage, `banners/${user.uid}/${Date.now()}.${ext}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(storageRef);
  } catch (err) {
    console.warn('Firebase Storage banner upload failed, converting to data URL fallback:', err);
    return await fileToDataUrl(file);
  }
}

export async function linkPasswordAccount(newPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Not authenticated or email missing.');
  const credential = EmailAuthProvider.credential(user.email, newPassword);
  const result = await linkWithCredential(user, credential);
  return result.user;
}

export async function removeProfileImage() {
  const user = auth.currentUser;
  if (!user) return true;
  try {
    await updateProfile(user, { photoURL: '' });
  } catch (err) {
    console.warn('Firebase Auth remove photoURL warning:', err);
  }
  return true;
}

export { onAuthStateChanged };
