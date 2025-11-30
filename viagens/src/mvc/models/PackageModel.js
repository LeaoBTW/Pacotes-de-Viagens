import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@packages';

const defaultPackages = [
  { id: 1, title: 'Pacote Rio de Janeiro', description: '4 dias em RJ', price: 499.9 },
  { id: 2, title: 'Pacote Salvador', description: '5 dias em Salvador', price: 699.9 },
];

async function ensureInitialized() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPackages));
    return defaultPackages;
  }
  return JSON.parse(raw);
}

async function getAll() {
  const items = await ensureInitialized();
  return items;
}

async function getById(id) {
  const items = await ensureInitialized();
  return items.find((p) => Number(p.id) === Number(id));
}

async function create(pkg) {
  const items = await ensureInitialized();
  const nextId = items.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  const newPkg = { id: nextId, ...pkg };
  items.push(newPkg);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  return newPkg;
}

async function update(id, updates) {
  const items = await ensureInitialized();
  const idx = items.findIndex((p) => Number(p.id) === Number(id));
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...updates };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  return items[idx];
}

async function remove(id) {
  const items = await ensureInitialized();
  const newItems = items.filter((p) => Number(p.id) !== Number(id));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
  return true;
}

export default {
  getAll,
  getById,
  create,
  update,
  remove,
};
