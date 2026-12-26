/*
 * Penyimpanan lokal untuk versi mandiri (misalnya GitHub Pages).
 * Meniru bagian kecil dari runtime artifact Claude yang dipakai index.html:
 *   db     -> localStorage (daftar teman dan belanja)
 *   assets -> IndexedDB (foto struk dan gambar QRIS)
 * Data hanya ada di browser ini, tidak terbagi ke perangkat atau orang lain.
 * Untuk data bersama, ganti isi `collection` dan `assets` dengan backend pilihanmu.
 */
(() => {
  if (window.claude?.use) return;

  const KEY = 'you-owe-meow:';
  const listeners = {};
  const read = name => JSON.parse(localStorage.getItem(KEY + name) || '{}');
  const emit = name => (listeners[name] || []).forEach(fn => fn(snapshot(name)));
  const save = (name, docs) => { localStorage.setItem(KEY + name, JSON.stringify(docs)); emit(name); };
  const merge = (target, source) => {
    for (const [k, v] of Object.entries(source)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) merge(target[k] = target[k] || {}, v);
      else target[k] = v;
    }
    return target;
  };
  const snapshot = name => {
    const docs = Object.entries(read(name)).map(([id, data]) => ({ id, exists: true, data: () => data }));
    return { docs, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false } };
  };
  const collection = name => ({
    limit() { return this; },
    onSnapshot(fn) { (listeners[name] = listeners[name] || []).push(fn); setTimeout(() => fn(snapshot(name))); },
    doc: (id = crypto.randomUUID()) => ({
      id,
      async set(data) { save(name, { ...read(name), [id]: data }); },
      async update(data) {
        const docs = read(name);
        if (!docs[id]) throw { code: 'invalid_argument' };
        merge(docs[id], data);
        save(name, docs);
      },
      async delete() { const docs = read(name); delete docs[id]; save(name, docs); }
    })
  });
  addEventListener('storage', e => { if (e.key?.startsWith(KEY)) emit(e.key.slice(KEY.length)); });

  const urls = {};
  const idb = new Promise((ok, no) => {
    const r = indexedDB.open('you-owe-meow', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const tx = async (mode, fn) => {
    const t = (await idb).transaction('files', mode);
    fn(t.objectStore('files'));
    return new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
  };
  const loadFiles = tx('readonly', store => {
    store.openCursor().onsuccess = e => {
      const c = e.target.result;
      if (c) { urls[c.key] = URL.createObjectURL(c.value); c.continue(); }
    };
  });
  const assets = {
    async upload(blob) {
      const id = crypto.randomUUID();
      await tx('readwrite', s => s.put(blob, id));
      urls[id] = URL.createObjectURL(blob);
      return { id };
    },
    async delete(id) {
      await tx('readwrite', s => s.delete(id));
      if (urls[id]) URL.revokeObjectURL(urls[id]);
      delete urls[id];
    }
  };

  window.blobUrl = id => urls[id] || '';
  window.claude = {
    async use(name) {
      if (name === 'db') { await loadFiles.catch(() => {}); return { collection }; }
      if (name === 'assets') return loadFiles.then(() => assets, () => null);
      return null;
    }
  };
})();
