export const STORAGE_KEY = "apollo-photo-desk:shortlist:v1";

export function loadSelection(storage, knownIds) {
  try {
    const values = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    return new Set(
      Array.isArray(values) ? values.filter((id) => knownIds.has(id)) : [],
    );
  } catch {
    return new Set();
  }
}

export function saveSelection(storage, selection) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify([...selection]));
    return true;
  } catch {
    return false;
  }
}
