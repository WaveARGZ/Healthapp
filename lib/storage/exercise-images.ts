import { getCloudSubject } from "@/lib/auth/cognito-session";
import { watchFirebaseUser } from "@/lib/auth/firebase-session";
import { isCloudConfigured, isTestEnvironment } from "@/lib/cloud/config";
import { firebaseAuth } from "@/lib/firebase/app";
import { firebaseConfig, isFirebaseSelected } from "@/lib/firebase/config";

// Photos are never fields of WorkoutPreferences, WorkoutEntry, or a record draft.
const storeName = "images";
export const imageChanged = "bodymake:exercise-image-changed";

export function exerciseImageOwner(): string | null {
  const environment = isTestEnvironment ? "test" : "production";
  if (isFirebaseSelected) {
    const uid = firebaseAuth().currentUser?.uid;
    return uid ? JSON.stringify([environment, "firebase", firebaseConfig.projectId, uid]) : null;
  }
  if (isCloudConfigured) {
    const subject = getCloudSubject();
    return subject ? JSON.stringify([environment, "cloud", subject]) : null;
  }
  return JSON.stringify([environment, "demo"]);
}

export function watchImageOwner(change: () => void) {
  if (isFirebaseSelected) return watchFirebaseUser(change);
  window.addEventListener("storage", change);
  return () => window.removeEventListener("storage", change);
}

async function imageTransaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("bodymake-exercise-images-v1", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const request = run(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

export async function readExerciseImage(owner: string, name: string): Promise<Blob | null> {
  const value = await imageTransaction<unknown>("readonly", (store) => store.get([owner, name]));
  return value instanceof ArrayBuffer ? new Blob([value], { type: "image/jpeg" }) : null;
}

export async function writeExerciseImage(owner: string, name: string, image: Blob | null) {
  if (!owner || owner !== exerciseImageOwner() || !name.trim() || (image && image.type !== "image/jpeg")) {
    throw new Error("画像を保存できません。");
  }
  // Private WebKit contexts can reject Blob values in IndexedDB. Store just the JPEG bytes.
  const bytes = await image?.arrayBuffer();
  const key = [owner, name];
  if (bytes) await imageTransaction("readwrite", (store) => store.put(bytes, key));
  else await imageTransaction("readwrite", (store) => store.delete(key));
  window.dispatchEvent(new CustomEvent(imageChanged, { detail: name }));
}

// Redraw only pixels. Neither original file names nor EXIF data are stored.
export async function prepareExerciseImage(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp|heic|heif|avif|gif)$/i.test(file.type)) {
    throw new Error("JPEG、PNGなどの画像を選んでください。");
  }
  if (file.size > 30 * 1024 * 1024) throw new Error("30 MB以下の画像を選んでください。");
  const url = URL.createObjectURL(file);
  const canvas = document.createElement("canvas");
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error();
    const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error();
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error()), "image/jpeg", 0.82);
    });
  } catch {
    throw new Error("画像を読み込めませんでした。別の画像を選んでください。");
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 0;
  }
}
