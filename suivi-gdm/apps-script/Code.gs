/**
 * KERYGMA · Suivi des Groupes de Maison (version Google Apps Script)
 *
 * Ce script est lié au Google Sheet de données « Kerygma · App GdM (données) ».
 * Onglets utilisés :
 *   Store    : une ligne par donnée (chemin | contenu JSON | mis à jour)
 *   Comptes  : un compte par personne (uid | nom | empreinte du code | jeton | admin | créé le)
 * Le Google Sheet « Suivi GdM » (identifiant dans config/sheet) reçoit les présences des leaders.
 *
 * Déploiement : Déployer > Nouveau déploiement > Application Web,
 *   Exécuter en tant que : Moi ; Qui a accès : Tout le monde.
 */

var ROLES_COMPLETS = ['responsable', 'pasteur'];

/* ---------- page ---------- */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Kerygma · Groupes de maison')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ---------- installation (à lancer une fois depuis l'éditeur) ---------- */
function installer() {
  var ss = SpreadsheetApp.getActive();
  var store = ss.getSheetByName('Store');
  if (!store) {
    store = ss.getSheets()[0];
    store.setName('Store');
  }
  if (store.getLastRow() === 0) store.appendRow(['chemin', 'contenu', 'mis à jour']);
  var comptes = ss.getSheetByName('Comptes') || ss.insertSheet('Comptes');
  if (comptes.getLastRow() === 0) comptes.appendRow(['uid', 'nom', 'empreinte du code', 'jeton', 'admin', 'créé le']);
  var cfg = lireStore_().docs['config/sheet'];
  if (cfg && cfg.id) SpreadsheetApp.openById(cfg.id).getName(); // demande l'autorisation d'accès au Sheet Suivi GdM
  return 'Installation terminée : ' + Object.keys(lireStore_().docs).length + ' données trouvées.';
}

/* ---------- outils ---------- */
function sha_(texte) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texte, Utilities.Charset.UTF_8);
  return b.map(function (x) { return ('0' + (x & 0xff).toString(16)).slice(-2); }).join('');
}
function norm_(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function feuille_(nom) { return SpreadsheetApp.getActive().getSheetByName(nom); }

function lireStore_() {
  var sh = feuille_('Store'), v = sh.getDataRange().getValues(), docs = {}, lignes = {};
  for (var i = 1; i < v.length; i++) {
    var p = String(v[i][0] || '');
    if (!p) continue;
    try { docs[p] = JSON.parse(v[i][1]); lignes[p] = i + 1; } catch (e) { }
  }
  return { sh: sh, docs: docs, lignes: lignes };
}
function ecrireDoc_(S, chemin, data) {
  var json = JSON.stringify(data), now = new Date().toISOString();
  if (S.lignes[chemin]) S.sh.getRange(S.lignes[chemin], 1, 1, 3).setValues([[chemin, json, now]]);
  else { S.sh.appendRow([chemin, json, now]); S.lignes[chemin] = S.sh.getLastRow(); }
  S.docs[chemin] = data;
}
function supprimerDoc_(S, chemin) {
  if (!S.lignes[chemin]) return;
  S.sh.deleteRow(S.lignes[chemin]);
  var l = S.lignes[chemin];
  delete S.docs[chemin]; delete S.lignes[chemin];
  Object.keys(S.lignes).forEach(function (k) { if (S.lignes[k] > l) S.lignes[k]--; });
}
function lireComptes_() {
  var sh = feuille_('Comptes'), v = sh.getDataRange().getValues(), out = [];
  for (var i = 1; i < v.length; i++) if (v[i][0]) out.push({ ligne: i + 1, uid: String(v[i][0]), nom: String(v[i][1]), code: String(v[i][2]), jeton: String(v[i][3]), admin: v[i][4] === true || String(v[i][4]).toUpperCase() === 'TRUE' || String(v[i][4]).toUpperCase() === 'VRAI' });
  return out;
}
function compteParJeton_(jeton) {
  if (!jeton) return null;
  var c = lireComptes_().filter(function (x) { return x.jeton === jeton; });
  return c.length ? c[0] : null;
}

/* ---------- droits ---------- */
function acces_(compte, docs) {
  var m = docs['profils/' + compte.uid];
  if (compte.admin) return { role: 'admin', groupe: m && m.groupe || '' };
  if (!m) return { role: 'aucun' };
  var v = docs['validations/' + compte.uid];
  if (v) return v.role === 'bloque' ? { role: 'bloque' } : { role: v.role, groupe: v.role === 'leader' ? (v.groupe || m.groupe) : '' };
  if (m.role === 'leader') return { role: 'leader', groupe: m.groupe };
  var acc = docs['config/acces'] || {};
  if (ROLES_COMPLETS.indexOf(m.role) >= 0 && m.cle && m.cle === sha_(compte.uid + ':' + acc.role)) return { role: m.role };
  return { role: 'attente' };
}
function complet_(a) { return a.role === 'admin' || ROLES_COMPLETS.indexOf(a.role) >= 0; }

function peutLire_(a, uid, chemin, data) {
  if (chemin.indexOf('config/') === 0) return data;
  if (chemin === 'profils/' + uid || chemin === 'validations/' + uid) return data;
  if (complet_(a)) return data;
  var gid = chemin.split('/')[1];
  if (chemin.indexOf('groupes/') === 0) {
    if (a.role === 'leader' && gid === a.groupe) return data;
    return { nom: data.nom, type: data.type, membres: [] }; // liste des groupes pour le profil, sans les membres
  }
  if (chemin.indexOf('reunions/') === 0 && a.role === 'leader' && data.groupe === a.groupe) return data;
  return undefined;
}
function peutEcrire_(a, compte, chemin, data, docs) {
  var seg = chemin.split('/'), gid = seg[1];
  if (chemin.indexOf('config/') === 0) return a.role === 'admin';
  if (chemin.indexOf('validations/') === 0) return a.role === 'admin' || a.role === 'responsable';
  if (chemin.indexOf('profils/') === 0) {
    if (a.role === 'admin') return true;
    if (gid !== compte.uid) return false;
    if (!data) return true;
    var v = docs['validations/' + compte.uid];
    if (ROLES_COMPLETS.indexOf(data.role) >= 0 && !(v && v.role === data.role)) {
      var acc = docs['config/acces'] || {};
      return data.cle === sha_(compte.uid + ':' + acc.role);
    }
    return true;
  }
  if (a.role === 'bloque' || a.role === 'attente' || a.role === 'aucun') return false;
  if (complet_(a)) return true;
  if (a.role === 'leader') {
    if (chemin.indexOf('groupes/') === 0) return gid === a.groupe;
    if (chemin.indexOf('reunions/') === 0) return gid.indexOf(a.groupe + '_') === 0 && (!data || data.groupe === a.groupe);
  }
  return false;
}

/* ---------- API publique (sans compte) ---------- */
function groupesPublics() {
  var docs = lireStore_().docs;
  return Object.keys(docs).filter(function (k) { return k.indexOf('groupes/') === 0; })
    .map(function (k) { return { id: k.split('/')[1], nom: docs[k].nom, type: docs[k].type }; });
}

function inscription(f) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var S = lireStore_(), acc = S.docs['config/acces'] || {};
    var nom = String(f.nom || '').trim(), role = String(f.role || ''), code = String(f.code || '').trim();
    if (!nom) throw new Error('Indiquez votre prénom et votre nom.');
    if (['leader', 'responsable', 'pasteur'].indexOf(role) < 0) throw new Error('Choisissez votre rôle.');
    if (role === 'leader' && !S.docs['groupes/' + f.groupe]) throw new Error('Choisissez votre groupe.');
    if (code.length < 4) throw new Error('Le code personnel doit faire au moins 4 caractères.');
    var pw = sha_('kgm:' + String(f.motDePasse || '').trim().toLowerCase());
    if (role === 'leader' && pw !== acc.inscription) throw new Error('Mot de passe leader incorrect.');
    if (role !== 'leader' && pw !== acc.role) throw new Error('Mot de passe Responsable / Pasteur incorrect.');
    var comptes = lireComptes_();
    if (comptes.some(function (c) { return norm_(c.nom) === norm_(nom); }))
      throw new Error('Un compte existe déjà à ce nom : connectez-vous, ou ajoutez une initiale pour vous distinguer.');
    var uid = 'u_' + Utilities.getUuid().replace(/-/g, '').slice(0, 16), jeton = Utilities.getUuid();
    feuille_('Comptes').appendRow([uid, nom, sha_(uid + ':' + code), jeton, false, new Date().toISOString()]);
    var now = new Date().toISOString();
    ecrireDoc_(S, 'profils/' + uid, { nom: nom, role: role, groupe: role === 'leader' ? f.groupe : '', cle: role === 'leader' ? '' : sha_(uid + ':' + acc.role), cree: now, maj: now });
    return { jeton: jeton };
  } finally { lock.releaseLock(); }
}

function connexion(f) {
  var nom = norm_(f.nom), code = String(f.code || '').trim();
  var c = lireComptes_().filter(function (x) { return norm_(x.nom) === nom && x.code === sha_(x.uid + ':' + code); });
  if (!c.length) throw new Error('Nom ou code personnel incorrect.');
  return { jeton: c[0].jeton };
}

/* ---------- API avec compte ---------- */
function api(jeton, action, p) {
  var compte = compteParJeton_(jeton);
  if (!compte) throw new Error('SESSION');
  if (action === 'etat') {
    var S = lireStore_(), a = acces_(compte, S.docs), out = [];
    Object.keys(S.docs).forEach(function (k) {
      var d = peutLire_(a, compte.uid, k, S.docs[k]);
      if (d !== undefined) out.push([k, d]);
    });
    return { uid: compte.uid, nom: compte.nom, admin: compte.admin, peutEcrire: a.role !== 'bloque', docs: out };
  }
  if (action === 'ecrire') {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var S2 = lireStore_(), a2 = acces_(compte, S2.docs), chemin = String(p.chemin || '');
      if (!/^[a-z]+\/[A-Za-z0-9_\-.:@+~]+$/.test(chemin)) throw new Error('Chemin invalide');
      var actuel = S2.docs[chemin];
      var data = p.op === 'delete' ? null : p.op === 'update' ? fusion_(actuel || {}, p.data) : p.data;
      if (p.op === 'update' && !actuel) throw new Error('Donnée introuvable');
      if (!peutEcrire_(a2, compte, chemin, data, S2.docs)) throw new Error('REFUS');
      if (a2.role === 'leader' && chemin.indexOf('groupes/') === 0) data = fusion_(actuel, { membres: data.membres }); // un leader ne change que les membres
      if (p.op === 'delete') supprimerDoc_(S2, chemin); else ecrireDoc_(S2, chemin, data);
      return true;
    } finally { lock.releaseLock(); }
  }
  if (action === 'sheets') return sheets_(compte, p.tool, p.input);
  throw new Error('Action inconnue');
}
function fusion_(a, b) {
  var o = JSON.parse(JSON.stringify(a || {}));
  Object.keys(b || {}).forEach(function (k) {
    if (b[k] === null) delete o[k];
    else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) o[k] = fusion_(o[k], b[k]);
    else o[k] = b[k];
  });
  return o;
}

/* ---------- Google Sheet « Suivi GdM » (lecture / écriture des présences) ---------- */
function sheets_(compte, tool, input) {
  var docs = lireStore_().docs, a = acces_(compte, docs);
  if (!complet_(a)) throw new Error('REFUS');
  var id = (docs['config/sheet'] || {}).id;
  if (!id || input.spreadsheetId !== id) throw new Error('Sheet non autorisé');
  var ss = SpreadsheetApp.openById(id);
  if (tool === 'get_values') return { values: ss.getRange(input.range).getDisplayValues() };
  if (tool === 'update_values') {
    var rg = ss.getRange(input.range), r0 = rg.getRow(), c0 = rg.getColumn(), sh = rg.getSheet();
    input.values.forEach(function (row, i) {
      if (row.every(function (x) { return x === null; })) return;
      if (row.every(function (x) { return x !== null; })) { sh.getRange(r0 + i, c0, 1, row.length).setValues([row]); return; }
      row.forEach(function (x, j) { if (x !== null) sh.getRange(r0 + i, c0 + j).setValue(x); });
    });
    return {};
  }
  if (tool === 'get_spreadsheet') {
    if (!input.includeGridData) return { sheets: ss.getSheets().map(function (s) { return { properties: { title: s.getName() } }; }) };
    return {
      sheets: (input.ranges || []).map(function (r) {
        var rg = ss.getRange(r), v = rg.getDisplayValues();
        return { properties: { title: rg.getSheet().getName() }, data: [{ rowData: v.map(function (row) { return { values: row.map(function (c) { return { formattedValue: c }; }) }; }) }] };
      })
    };
  }
  throw new Error('Outil inconnu');
}
