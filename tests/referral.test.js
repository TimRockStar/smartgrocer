// Test de la fonction 1 du parrainage. Lancer : node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const { sgParseReferral, sgCaptureReferral } = require('../referral.js');

function fakeStorage(initial) {
  const m = Object.assign({}, initial || {});
  return {
    getItem: (k) => (k in m ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    dump: () => m
  };
}

test('lit un code valide dans le lien', () => {
  assert.strictEqual(sgParseReferral('?ref=SGAB12CD'), 'SGAB12CD');
});
test('accepte les minuscules et les espaces autour', () => {
  assert.strictEqual(sgParseReferral('?ref=%20sgab12cd%20'), 'SGAB12CD');
});
test('ignore un code invalide ou absent', () => {
  assert.strictEqual(sgParseReferral(''), '');
  assert.strictEqual(sgParseReferral('?ref='), '');
  assert.strictEqual(sgParseReferral('?ref=HELLO'), '');
  assert.strictEqual(sgParseReferral('?ref=SGAB12C'), '');
  assert.strictEqual(sgParseReferral('?ref=SGAB12CDE'), '');
  assert.strictEqual(sgParseReferral('?ref=<script>'), '');
  assert.strictEqual(sgParseReferral('?premium=success'), '');
});
test('retient le code d\'un nouvel utilisateur', () => {
  const s = fakeStorage();
  assert.strictEqual(sgCaptureReferral('?ref=SGAB12CD', s), true);
  assert.strictEqual(s.getItem('sg_referred_by'), 'SGAB12CD');
  assert.ok(s.getItem('sg_referred_at'));
});
test('garde le premier parrain, pas le dernier', () => {
  const s = fakeStorage({ sg_referred_by: 'SGAAAAAA' });
  assert.strictEqual(sgCaptureReferral('?ref=SGBBBBBB', s), false);
  assert.strictEqual(s.getItem('sg_referred_by'), 'SGAAAAAA');
});
test('ignore le parrainage si le compte existe déjà', () => {
  const s = fakeStorage({ smartgrocer_data: '{}' });
  assert.strictEqual(sgCaptureReferral('?ref=SGAB12CD', s), false);
  assert.strictEqual(s.getItem('sg_referred_by'), null);
});
test('ne plante pas si le stockage est bloqué', () => {
  const broken = { getItem() { throw new Error('bloqué'); }, setItem() { throw new Error('bloqué'); } };
  assert.strictEqual(sgCaptureReferral('?ref=SGAB12CD', broken), false);
});
test('le code généré par l\'app est toujours accepté', () => {
  for (let i = 0; i < 2000; i++) {
    const code = 'SG' + Math.random().toString(36).substring(2, 8).toUpperCase();
    if (/^SG[A-Z0-9]{6}$/.test(code)) assert.strictEqual(sgParseReferral('?ref=' + code), code);
  }
});
