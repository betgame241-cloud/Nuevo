
import { ProfileData, Post, Story } from '../types';

const DB_NAME = 'SocialProfileDB_V13'; // Actualizamos versión para crear el nuevo almacén
const DB_VERSION = 1;
const STORES = {
  PROFILE: 'profile',
  POSTS: 'posts',
  STORIES: 'stories',
  STATS: 'stats' // Nuevo almacén para estadísticas
};

// Helper para abrir la DB
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORES.PROFILE)) db.createObjectStore(STORES.PROFILE);
      if (!db.objectStoreNames.contains(STORES.POSTS)) db.createObjectStore(STORES.POSTS);
      if (!db.objectStoreNames.contains(STORES.STORIES)) db.createObjectStore(STORES.STORIES);
      if (!db.objectStoreNames.contains(STORES.STATS)) db.createObjectStore(STORES.STATS); // Crear store stats
    };
  });
};

// Guardar datos
export const saveData = async (storeName: string, data: any) => {
  try {
    const db = await openDB();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(data, 'data'); // Usamos una clave fija 'data' para simplificar, guardando todo el array/objeto
    return tx.oncomplete;
  } catch (error) {
    console.error(`Error saving to ${storeName}:`, error);
  }
};

// Leer datos
export const getData = async (storeName: string): Promise<any> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.get('data');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error(`Error getting from ${storeName}:`, error);
    return null;
  }
};
