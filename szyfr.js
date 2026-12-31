// Szyfrowanie listów. Czytelnik zamyka list kluczem publicznym (ECDH P-256 + HKDF + AES-GCM).
// Klucz prywatny leży w KLUCZ zaszyfrowany hasłem właściciela (PBKDF2-SHA256 + AES-GCM), więc plik strony nie zdradza treści.
const Szyfr = (() => {
  const S = crypto.subtle, OBR = 1000000, EC = {name: 'ECDH', namedCurve: 'P-256'}, tekst = new TextEncoder();
  const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const z64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const los = n => crypto.getRandomValues(new Uint8Array(n));
  const sklej = (...a) => { const u = new Uint8Array(a.reduce((n, x) => n + x.byteLength, 0)); let i = 0; for (const x of a) { u.set(new Uint8Array(x), i); i += x.byteLength; } return u; };
  const rozbierz = k => { if (!k.startsWith('S1.')) throw 'klucz'; const u = z64(k.slice(3)); return {pub: u.slice(0, 65), sol: u.slice(65, 81), iv: u.slice(81, 93), pryw: u.slice(93)}; };
  const zHasla = async (h, sol) => S.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: sol, iterations: OBR}, await S.importKey('raw', tekst.encode(h.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
  const wspolny = async (pryw, pub, sol) => { const t = await S.importKey('raw', await S.deriveBits({name: 'ECDH', public: pub}, pryw, 256), 'HKDF', false, ['deriveKey']);
    return S.deriveKey({name: 'HKDF', hash: 'SHA-256', salt: sol, info: tekst.encode('studio-list-1')}, t, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']); };
  // odblokowany klucz zostaje na urządzeniu jako obiekt, którego nie da się wyeksportować
  const baza = (tryb, f) => new Promise((ok, zle) => { const o = indexedDB.open('studio', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => zle(o.error);
    o.onsuccess = () => { const t = o.result.transaction('k', tryb), r = f(t.objectStore('k')); t.oncomplete = () => { ok(r.result); o.result.close(); }; t.onerror = () => zle(t.error); }; });
  let wPamieci = null;
  const wez = async (k, h) => { const c = rozbierz(k); return S.importKey('pkcs8', await S.decrypt({name: 'AES-GCM', iv: c.iv}, await zHasla(h, c.sol), c.pryw), EC, false, ['deriveBits']); };
  return {
    jest: !!KLUCZ,
    // 9 sylab z 96 i dwie cyfry: około 65 bitów, do tego milion obrotów PBKDF2
    losuj() { const g = 'bcdfghjklmnprstw', a = 'aeiouy', r = n => { let x; do x = los(1)[0]; while (x >= 256 - 256 % n); return x % n; }, syl = () => g[r(16)] + a[r(6)]; return [0, 1, 2].map(() => syl() + syl() + syl()).join('-') + '-' + r(10) + r(10); },
    async nowy(h) { const p = await S.generateKey(EC, true, ['deriveBits']), sol = los(16), iv = los(12);
      const pryw = await S.encrypt({name: 'AES-GCM', iv}, await zHasla(h, sol), await S.exportKey('pkcs8', p.privateKey)), k = 'S1.' + b64(sklej(await S.exportKey('raw', p.publicKey), sol, iv, pryw));
      const kl = await wez(k, h); try { await baza('readwrite', s => s.put(kl, k)); } catch (e) {} return k; },
    async odblokuj(h, pamietaj) { wPamieci = await wez(KLUCZ, h); if (pamietaj) try { await baza('readwrite', s => s.put(wPamieci, KLUCZ)); } catch (e) {} },
    async klucz() { if (!KLUCZ) return null; if (!wPamieci) try { wPamieci = await baza('readonly', s => s.get(KLUCZ)) || null; } catch (e) {} return wPamieci; },
    async zamknij(o) { const e = await S.generateKey(EC, false, ['deriveBits']), ep = await S.exportKey('raw', e.publicKey), iv = los(12), pub = await S.importKey('raw', rozbierz(KLUCZ).pub, EC, false, []);
      return 'L1.' + b64(sklej(ep, iv, await S.encrypt({name: 'AES-GCM', iv}, await wspolny(e.privateKey, pub, ep), tekst.encode(JSON.stringify(o))))); },
    async otworz(t, pryw) { if (!t.startsWith('L1.')) throw 'list'; const u = z64(t.slice(3)), ep = u.slice(0, 65);
      return JSON.parse(new TextDecoder().decode(await S.decrypt({name: 'AES-GCM', iv: u.slice(65, 77)}, await wspolny(pryw, await S.importKey('raw', ep, EC, false, []), ep), u.slice(77)))); }
  };
})();
