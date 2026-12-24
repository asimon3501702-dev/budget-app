'use strict';
// Coffre local : tout est chiffré (AES-GCM, clé dérivée du code par PBKDF2) dans IndexedDB.
const coffre = (() => {
  const ITER = 600000; let cle = null;
  const db = () => new Promise((ok, ko) => { const q = indexedDB.open('coffre', 1); q.onupgradeneeded = () => q.result.createObjectStore('c'); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); });
  const op = async (mode, f) => { const d = await db(); try { return await new Promise((ok, ko) => { const t = d.transaction('c', mode), r = f(t.objectStore('c')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error); }); } finally { d.close(); } };
  const deriver = async (code, sel, iter) => crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: iter}, await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']), {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
  const chiffrer = async (k, v) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return {iv, ct: await crypto.subtle.encrypt({name: 'AES-GCM', iv}, k, new TextEncoder().encode(JSON.stringify(v)))}; };
  const dechiffrer = async (k, b) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.iv}, k, b.ct)));
  const ecrire = async (nom, v) => { if (!cle) throw new Error('verrouillé'); const b = await chiffrer(cle, v); await op('readwrite', s => s.put(b, nom)); };
  return {
    existe: async () => !!(await op('readonly', s => s.get('meta'))),
    ouvert: () => !!cle,
    fermer: () => { cle = null; },
    async creer(code, donnees, corrections) {
      const sel = crypto.getRandomValues(new Uint8Array(16)), k = await deriver(code, sel, ITER);
      const d = await chiffrer(k, donnees), c = await chiffrer(k, corrections);
      await op('readwrite', s => { s.put(d, 'donnees'); s.put(c, 'corrections'); s.put({sel, iter: ITER}, 'meta'); }); cle = k;
    },
    async ouvrir(code) {
      const m = await op('readonly', s => s.get('meta')), k = await deriver(code, m.sel, m.iter);
      const r = {donnees: await dechiffrer(k, await op('readonly', s => s.get('donnees'))), corrections: await dechiffrer(k, await op('readonly', s => s.get('corrections')))};
      cle = k; return r;
    },
    donnees: v => ecrire('donnees', v),
    corrections: v => ecrire('corrections', v),
    async effacer() { cle = null; await op('readwrite', s => s.clear()); }
  };
})();
