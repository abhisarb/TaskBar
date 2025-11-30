import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy"; // ✅ Legacy API works on SDK v54

const USERS_KEY = "USERS";
const IMAGES_DIR = `${FileSystem.documentDirectory}note_images/`;

// Generate unique ID
function makeId() {
  return Date.now().toString();
}

// Ensure images directory exists
async function ensureDir() {
  try {
    const info = await FileSystem.getInfoAsync(IMAGES_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(IMAGES_DIR, { intermediates: true });
    }
  } catch (e) {
    console.warn("Failed to ensure directory:", e);
  }
}

// Save a local image to app storage
async function persistImageAsync(uri) {
  if (!uri) return null;

  await ensureDir();

  try {
    const ext = uri.split(".").pop().split("?")[0];
    const name = `${makeId()}.${ext}`;
    const dest = IMAGES_DIR + name;

    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  } catch (e) {
    console.warn("Image save error:", e);
    return uri; // fallback to original URI
  }
}

// Create a new user
export async function createUser(username, password) {
  const users = JSON.parse(await AsyncStorage.getItem(USERS_KEY)) || {};
  if (users[username]) return { success: false, message: "User already exists" };

  users[username] = { password, notes: [] };
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  return { success: true };
}

// Validate login
export async function validateUser(username, password) {
  const users = JSON.parse(await AsyncStorage.getItem(USERS_KEY)) || {};
  return users[username]?.password === password;
}

// Get all notes of a user
export async function getUserNotes(username) {
  const users = JSON.parse(await AsyncStorage.getItem(USERS_KEY)) || {};
  return users[username]?.notes || [];
}

// Add a new note or update an existing one
export async function addOrUpdateNote(username, note) {
  const users = JSON.parse(await AsyncStorage.getItem(USERS_KEY)) || {};
  if (!users[username]) return;

  const notes = users[username].notes || [];

  // Save new image if it's local and not already in documentDirectory
  if (note.imageUri && !note.imageUri.startsWith(FileSystem.documentDirectory)) {
    note.imageUri = await persistImageAsync(note.imageUri);
  }

  if (note.id) {
    // ✅ Update existing note
    const idx = notes.findIndex((n) => n.id === note.id);
    if (idx >= 0) {
      const oldImage = notes[idx].imageUri;

      // Delete old image if replaced
      if (
        oldImage &&
        oldImage !== note.imageUri &&
        oldImage.startsWith(FileSystem.documentDirectory)
      ) {
        try {
          await FileSystem.deleteAsync(oldImage, { idempotent: true });
        } catch (e) {
          console.warn("Failed to delete old image:", e);
        }
      }

      notes[idx] = { ...notes[idx], ...note, updatedAt: Date.now() };
    }
  } else {
    // ✅ New note
    const id = makeId();
    notes.push({
      id,
      title: note.title || "",
      body: note.body || "",
      imageUri: note.imageUri || null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }

  users[username].notes = notes;
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Delete a note
export async function deleteNote(username, id) {
  const users = JSON.parse(await AsyncStorage.getItem(USERS_KEY)) || {};
  if (!users[username]) return;

  const notes = users[username].notes || [];
  const note = notes.find((n) => n.id === id);

  // Delete stored image
  if (note?.imageUri && note.imageUri.startsWith(FileSystem.documentDirectory)) {
    try {
      await FileSystem.deleteAsync(note.imageUri, { idempotent: true });
    } catch (e) {
      console.warn("Failed to delete image:", e);
    }
  }

  users[username].notes = notes.filter((n) => n.id !== id);
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}
