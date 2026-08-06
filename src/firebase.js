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

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

async function compressAndResizeImage(file, maxDimension = 1200, quality = 0.82) {
  if (!file || !file.type.startsWith('image/')) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

export async function uploadProfileImage(file, folder = 'avatars') {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type) && !file.type.startsWith('image/')) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed');
  }

  let processedFile = file;
  if (file.size > 300 * 1024) {
    try {
      processedFile = await compressAndResizeImage(file, 1000, 0.82);
    } catch {
      // compression fallback
    }
  }

  if (processedFile.size > 5 * 1024 * 1024) {
    throw new Error('Image is too large even after compression. Please select a smaller photo.');
  }

  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  let url = '';
  try {
    const ext = processedFile.name.split('.').pop() || 'jpg';
    const storageRef = ref(storage, `${folder}/${user.uid}/${Date.now()}.${ext}`);
    await uploadBytes(storageRef, processedFile, { contentType: processedFile.type });
    url = await getDownloadURL(storageRef);
  } catch (storageError) {
    console.warn('Firebase Storage upload failed, converting to data URL fallback:', storageError);
    url = await fileToDataUrl(processedFile);
  }

  try {
    await updateProfile(user, { photoURL: url });
  } catch (err) {
    console.warn('Firebase Auth updateProfile photoURL failed:', err);
  }

  return url;
}

export async function uploadBannerImage(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type) && !file.type.startsWith('image/')) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed');
  }

  let processedFile = file;
  if (file.size > 300 * 1024) {
    try {
      processedFile = await compressAndResizeImage(file, 1600, 0.82);
    } catch {
      // compression fallback
    }
  }

  if (processedFile.size > 5 * 1024 * 1024) {
    throw new Error('Image is too large even after compression. Please select a smaller photo.');
  }

  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  try {
    const ext = processedFile.name.split('.').pop() || 'jpg';
    const storageRef = ref(storage, `banners/${user.uid}/${Date.now()}.${ext}`);
    await uploadBytes(storageRef, processedFile, { contentType: processedFile.type });
    return await getDownloadURL(storageRef);
  } catch (err) {
    console.warn('Firebase Storage banner upload failed, converting to data URL fallback:', err);
    return await fileToDataUrl(processedFile);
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
