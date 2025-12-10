const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const PERSIST_FILE = path.join(__dirname, '..', '..', 'data.json');

let store = [];

try {
  if (fs.existsSync(PERSIST_FILE)) {
    const raw = fs.readFileSync(PERSIST_FILE, 'utf8');
    store = raw ? JSON.parse(raw) : [];
  }
} catch (err) {
  console.warn('Could not read persistence file:', err.message);
}

function persist() {
  try {
    fs.writeFileSync(PERSIST_FILE, JSON.stringify(store, null, 2));
  } catch (err) {
    console.warn('Persistence failed:', err.message);
  }
}

module.exports = {
  create(obj) {
    const item = { id: uuidv4(), createdAt: new Date().toISOString(), ...obj };
    store.push(item);
    persist();
    return item;
  },
  list() {
    return store.slice();
  },
  getById(id) {
    return store.find(s => s.id === id);
  },
  update(id, patch) {
    const idx = store.findIndex(s => s.id === id);
    if (idx === -1) return null;
    store[idx] = { ...store[idx], ...patch, updatedAt: new Date().toISOString() };
    persist();
    return store[idx];
  },
  remove(id) {
    const idx = store.findIndex(s => s.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    persist();
    return true;
  },
  clear() { store = []; persist(); }
};
