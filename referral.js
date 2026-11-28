// SmartGrocer — Parrainage, fonction 1 : retenir le code du parrain.
// Quand un ami ouvre le lien smartgrocer.health?ref=SGXXXXXX, on garde le code
// du parrain dans le navigateur (clé « sg_referred_by ») jusqu'à son inscription.
// Cette fonction ne change rien à ce que voit l'utilisateur et n'envoie rien au serveur.
// Referral, function 1: remember the referrer's code from the shared link.
// Nothing is shown to the user and nothing is sent to a server.
(function (root) {
  // Un code valide = « SG » + 6 caractères A-Z / 0-9 (voir la création du code dans beta.html)
  var CODE_RE = /^SG[A-Z0-9]{6}$/;

  function sgParseReferral(search) {
    try {
      var raw = new URLSearchParams(String(search || '')).get('ref');
      if (!raw) return '';
      var code = String(raw).trim().toUpperCase();
      return CODE_RE.test(code) ? code : '';
    } catch (e) { return ''; }
  }

  // Retourne true seulement si un nouveau code de parrain a été retenu.
  function sgCaptureReferral(search, storage) {
    try {
      var code = sgParseReferral(search);
      if (!code) return false;
      if (storage.getItem('smartgrocer_data')) return false; // compte déjà existant : le parrainage est pour les nouveaux
      if (storage.getItem('sg_referred_by')) return false;   // le premier parrain est conservé
      storage.setItem('sg_referred_by', code);
      storage.setItem('sg_referred_at', new Date().toISOString());
      return true;
    } catch (e) { return false; }
  }

  root.sgParseReferral = sgParseReferral;
  root.sgCaptureReferral = sgCaptureReferral;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { sgParseReferral: sgParseReferral, sgCaptureReferral: sgCaptureReferral };
  }
  try { if (root.location && root.localStorage) sgCaptureReferral(root.location.search, root.localStorage); } catch (e) {}
})(typeof window !== 'undefined' ? window : this);
