// Test de l'écran « Ajouter une carte » du portefeuille (jsdom).
// Installer d'abord l'outil de test (une fois) : npm i --no-save jsdom
// Lancer : node --test tests/wallet.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

function loadApp() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'beta.html'), 'utf8');
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errs.push(String(e.message)));
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', url: 'https://smartgrocer.health/beta.html', virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(win) { // bibliothèques externes absentes pendant le test
      win.emailjs = { init() {}, send() { return Promise.resolve(); } };
      win.URL.createObjectURL = () => 'blob:x'; win.URL.revokeObjectURL = () => {};
    }
  });
  return new Promise((r) => setTimeout(() => r({ w: dom.window, d: dom.window.document, errs }), 1200));
}

test('écran simplifié : scanner + photo seulement, plus de pastilles ni « autre carte »', async () => {
  const { w, d, errs } = await loadApp();
  const idle = d.getElementById('w-scan-idle');
  assert.strictEqual(idle.querySelectorAll('.store-chip').length, 0);
  assert.ok(idle.innerHTML.includes('startCardScan()'));
  assert.ok(idle.innerHTML.includes('card-photo-input'));
  assert.ok(!/Autre carte|Other card|manuellement|manually/i.test(idle.textContent));
  assert.strictEqual(errs.length, 0, errs.join('\n'));
  w.close();
});
test('le lien de secours est caché au départ et apparaît après un échec', async () => {
  const { w, d } = await loadApp();
  const link = d.getElementById('w-manual-link');
  assert.strictEqual(link.style.display, 'none');
  w.showManualCardLink();
  assert.strictEqual(link.style.display, '');
  w.close();
});
test('saisie à la main : ouvre l\'écran « Nom de la carte? » avec le numéro', async () => {
  const { w, d } = await loadApp();
  w.prompt = () => '1234567890123';
  w.enterCardNumberManually();
  assert.notStrictEqual(d.getElementById('w-name-modal').style.display, 'none');
  assert.ok(d.getElementById('w-scanned-code').textContent.includes('1234567890123'));
  w.close();
});
test('saisie annulée ou vide : rien ne se passe', async () => {
  const { w, d } = await loadApp();
  for (const v of [null, '', '   ']) {
    w.prompt = () => v; w.enterCardNumberManually();
    assert.strictEqual(d.getElementById('w-name-modal').style.display, 'none');
  }
  w.close();
});
test('textes présents en français ET en anglais', async () => {
  const { w } = await loadApp();
  for (const lang of ['fr', 'en']) {
    w.currentLang = lang;
    for (const k of ['wallet_enter_manual', 'wallet_photo_none', 'wallet_photo_err', 'wallet_manual_prompt']) {
      assert.notStrictEqual(w.t(k), k, lang + ' : ' + k);
    }
  }
  assert.notStrictEqual(w.translations.fr.wallet_photo_none, w.translations.en.wallet_photo_none);
  w.close();
});
