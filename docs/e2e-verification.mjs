// Parcours de bout en bout de StageHub (Chrome réel via playwright-core).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:4200';
const API = 'http://localhost:3000';
const SHOTS = process.argv[2];
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const consoleErrors = [];
async function step(name, fn) {
  try {
    await fn();
    results.push(['PASS', name]);
    console.log('PASS', name);
  } catch (e) {
    results.push(['FAIL', name, e.message.split('\n')[0]]);
    console.log('FAIL', name, '→', e.message.split('\n').slice(0, 3).join(' | '));
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
const api = (p) => fetch(API + p).then((r) => r.json());

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));
const shot = (n, full = true) => page.screenshot({ path: path.join(SHOTS, n + '.png'), fullPage: full });
const snackText = async () => (await page.locator('mat-snack-bar-container').last().innerText()).trim();

// ---------------- Visiteur ----------------
await step('Accueil : chargement des offres et des statistiques', async () => {
  await page.goto(BASE + '/');
  await page.locator('app-offre-card').first().waitFor();
  const n = await page.locator('app-offre-card').count();
  assert(n === 6, `6 cartes attendues, ${n}`);
  await shot('01-accueil');
});

await step('F1 : liste complète (18 offres) + pagination', async () => {
  await page.goto(BASE + '/offres');
  await page.locator('app-offre-card').first().waitFor();
  const txt = await page.locator('.summary').innerText();
  assert(txt.includes('18'), 'compteur 18 attendu: ' + txt);
  assert((await page.locator('app-offre-card').count()) === 9, '9 cartes sur la page 1');
  assert(await page.locator('mat-paginator').isVisible(), 'paginator visible');
  await shot('02-liste-offres');
  await page.getByRole('button', { name: 'Page suivante' }).click();
  assert((await page.locator('app-offre-card').count()) === 9, '9 cartes sur la page 2');
});

await step('F1 : recherche par mot-clé « angular »', async () => {
  await page.goto(BASE + '/offres');
  await page.locator('app-offre-card').first().waitFor();
  await page.getByLabel('Rechercher une offre').fill('angular');
  await page.waitForTimeout(400);
  const n = await page.locator('app-offre-card').count();
  // offres 1, 2, 16 contiennent Angular
  assert(n === 3, `3 offres attendues, ${n}`);
});

await step('F1 : recherche insensible aux accents (« securite »)', async () => {
  await page.getByLabel('Rechercher une offre').fill('securite');
  await page.waitForTimeout(400);
  const titres = await page.locator('app-offre-card .title').allInnerTexts();
  await page.getByLabel('Rechercher une offre').fill('');
  await page.waitForTimeout(400);
  // « Sécurité web » (Pentesteur) + secteur « Cybersécurité » (Analyste SOC)
  assert(titres.length === 3 && titres.some((t) => t.includes('Pentesteur')), titres.join(','));
});

await step('F1 : filtre par type « Été »', async () => {
  await page.locator('mat-button-toggle', { hasText: 'Été' }).click();
  await page.waitForTimeout(400);
  const n = await page.locator('app-offre-card').count();
  assert(n === 4, `4 offres Été attendues, ${n}`);
  const types = await page.locator('app-offre-card .pill-type-ete').count();
  assert(types === n, 'toutes les cartes sont de type Été');
});

await step('F1 : filtre par ville « Rabat » + type PFE', async () => {
  await page.locator('mat-button-toggle', { hasText: 'PFE' }).click();
  await page.locator('mat-form-field', { hasText: 'Ville' }).locator('mat-select').click();
  await page.locator('mat-option', { hasText: 'Rabat' }).click();
  await page.waitForTimeout(400);
  const n = await page.locator('app-offre-card').count();
  assert(n === 3, `3 offres PFE à Rabat attendues (4, 5, 14), ${n}`);
  await shot('03-filtres');
});

await step('F1 : tri par date de publication (ancien → récent)', async () => {
  await page.getByRole('button', { name: /Réinitialiser les filtres/ }).first().click();
  await page.locator('mat-form-field', { hasText: 'Trier par' }).locator('mat-select').click();
  await page.locator('mat-option', { hasText: 'anciennes' }).click();
  await page.waitForTimeout(400);
  const first = await page.locator('app-offre-card .title').first().innerText();
  assert(first.includes('Développeur Back-end Node.js'), 'la plus ancienne (10/10) en premier: ' + first);
});

await step('F11 : pipe joursRestants affiche « Expirée » et « Expire dans N jours »', async () => {
  const txt = await page.locator('app-offre-card').first().innerText();
  assert(txt.includes('Expirée'), 'offre 8 expirée');
  await page.goto(BASE + '/offres/1');
  await page.locator('h1').waitFor();
  const deadline = await page.locator('.deadline').innerText();
  assert(/Expire dans \d+ jours/.test(deadline), deadline);
});

await step('F2 : détail /offres/1 (offre + entreprise + bouton Postuler)', async () => {
  assert((await page.locator('h1').innerText()).includes('Développeur Angular'), 'titre');
  assert(await page.getByText("À propos de l'entreprise").isVisible(), 'bloc entreprise');
  const postuler = page.locator('.apply a', { hasText: 'Postuler' });
  assert(await postuler.isVisible(), 'bouton postuler');
  await shot('04-detail-offre');
  await postuler.click();
  await page.waitForURL(/\/login\?returnUrl=/);
});

await step('F8 : détail d’une offre inexistante → message « Offre introuvable »', async () => {
  await page.goto(BASE + '/offres/999');
  await page.getByText('Offre introuvable').waitFor();
});

await step('F8 : page 404 sur une route inconnue', async () => {
  await page.goto(BASE + '/route/inexistante');
  await page.getByText('Page introuvable').waitFor();
  await shot('05-page-404', false);
});

await step('Guards : visiteur sur /mes-candidatures → /login avec returnUrl', async () => {
  await page.goto(BASE + '/mes-candidatures');
  await page.waitForURL(/\/login\?returnUrl=%2Fmes-candidatures/);
});

await step('Guards : visiteur sur /admin → /login', async () => {
  await page.goto(BASE + '/admin');
  await page.waitForURL(/\/login/);
});

// ---------------- Connexion ----------------
await step('F3 : validations du formulaire de connexion', async () => {
  await page.goto(BASE + '/login');
  await page.getByRole('button', { name: 'Se connecter' }).last().click();
  await page.getByText("L'adresse e-mail est obligatoire.").waitFor();
  await page.getByLabel('Adresse e-mail').fill('pasunemail');
  await page.getByLabel('Mot de passe', { exact: true }).fill('12');
  await page.getByLabel('Mot de passe', { exact: true }).blur();
  await page.getByText("Format d'adresse e-mail invalide.").waitFor();
  await page.getByText('Au moins 4 caractères.').waitFor();
  await shot('06-login-validation', false);
});

await step('F3 : identifiants incorrects → message d’erreur', async () => {
  await page.getByLabel('Adresse e-mail').fill('sara@esin.ma');
  await page.getByLabel('Mot de passe', { exact: true }).fill('mauvais');
  await page.locator('form button[type=submit]').click();
  await page.getByText('E-mail ou mot de passe incorrect.').waitFor();
});

await step('F3 : connexion étudiante (Sara) + menu étudiant', async () => {
  await page.goto(BASE + '/login?returnUrl=%2Fmes-candidatures');
  await page.getByLabel('Adresse e-mail').fill('sara@esin.ma');
  await page.getByLabel('Mot de passe', { exact: true }).fill('1234');
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/\/mes-candidatures/);
  const nav = await page.locator('nav.links').innerText();
  assert(nav.includes('Mes candidatures') && nav.includes('Favoris'), 'liens étudiant: ' + nav);
  assert(!nav.includes('Tableau de bord'), 'pas de lien admin');
});

await step('F5 : mes candidatures (3) avec badges colorés', async () => {
  await page.locator('.list .item').first().waitFor();
  assert((await page.locator('.list .item').count()) === 3, '3 candidatures');
  for (const cls of ['etat-entretien', 'etat-envoyee', 'etat-refusee']) {
    assert((await page.locator('.list app-etat-badge .' + cls).count()) === 1, 'badge ' + cls);
  }
  const bg = await page.locator('.list .etat-refusee').first().evaluate((e) => getComputedStyle(e).backgroundColor);
  assert(bg.includes('254, 226, 226'), 'fond rouge pour Refusée: ' + bg);
  await shot('07-mes-candidatures');
});

await step('Guards : étudiant sur /admin → redirigé vers /offres', async () => {
  await page.goto(BASE + '/admin');
  await page.waitForURL(/\/offres$/);
});

await step('F9 : ajout aux favoris + persistance localStorage après rechargement', async () => {
  await page.goto(BASE + '/offres');
  await page.locator('app-offre-card').first().waitFor();
  await page.locator('app-offre-card button.fav').nth(0).click();
  await page.locator('app-offre-card button.fav').nth(1).click();
  await page.waitForTimeout(200);
  const ls = await page.evaluate(() => localStorage.getItem('stagehub.favoris.1'));
  assert(JSON.parse(ls).length === 2, 'localStorage: ' + ls);
  await page.reload();
  await page.locator('app-offre-card').first().waitFor();
  assert((await page.locator('app-offre-card button.fav.active').count()) === 2, '2 favoris actifs après reload');
  assert((await page.locator('nav.links .count').innerText()) === '2', 'compteur navbar');
  await page.goto(BASE + '/favoris');
  await page.locator('app-offre-card').first().waitFor();
  assert((await page.locator('app-offre-card').count()) === 2, '2 cartes dans /favoris');
  await shot('08-favoris');
  await page.locator('app-offre-card button.fav').first().click();
  await page.waitForTimeout(200);
  assert((await page.locator('app-offre-card').count()) === 1, 'retrait immédiat');
});

await step('F2/F4 : offre déjà postulée → « Vous avez postulé »', async () => {
  await page.goto(BASE + '/offres/1');
  await page.getByText(/Vous avez postulé le/).waitFor();
});

await step('F4 : offre expirée → candidatures closes', async () => {
  await page.goto(BASE + '/offres/8');
  await page.getByRole('button', { name: /Candidatures closes/ }).waitFor();
});

await step('F4 : validations (lettre < 100 caractères, conditions)', async () => {
  await page.goto(BASE + '/offres/7/postuler');
  await page.locator('textarea').waitFor();
  await page.locator('form button[type=submit]').click();
  await page.getByText('La lettre de motivation est obligatoire.').waitFor();
  await page.getByText('Vous devez accepter les conditions pour postuler.').waitFor();
  await page.locator('textarea').fill('Trop court pour être valide.');
  await page.locator('textarea').blur();
  await page.getByText(/Encore \d+ caractère\(s\)/).waitFor();
  await page.locator('textarea').fill(' '.repeat(120));
  await page.locator('textarea').blur();
  await page.getByText(/Encore 100 caractère\(s\)/).waitFor();
  await shot('09-postuler-validation');
});

let nbAvant = 0;
await step('F4 : envoi d’une candidature valide', async () => {
  nbAvant = (await api('/candidatures')).length;
  const lettre =
    "Passionnée par le développement mobile, j'ai réalisé une application Flutter de gestion de budget. " +
    'Rejoindre MarocPay serait une opportunité idéale pour progresser.';
  await page.locator('textarea').fill(lettre);
  await page.getByText('Longueur minimale atteinte').waitFor();
  await page.locator('mat-checkbox label').click();
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/\/mes-candidatures/);
  assert((await snackText()).includes('bien été envoyée'), 'snackbar succès');
  await page.locator('.list .item').first().waitFor();
  assert((await page.locator('.list .item').count()) === 4, '4 candidatures maintenant');
  const db = await api('/candidatures?offreId=7&userId=1');
  assert(db.length === 1 && db[0].etat === 'Envoyée', 'enregistrée en base, état Envoyée');
});

await step('F4 : impossible de postuler deux fois à la même offre', async () => {
  await page.goto(BASE + '/offres/7/postuler');
  await page.getByText('Vous avez déjà postulé à cette offre').waitFor();
  assert((await page.locator('textarea').count()) === 0, 'formulaire masqué');
  const db = await api('/candidatures');
  assert(db.length === nbAvant + 1, 'une seule candidature ajoutée');
});

await step('Garde de sortie : quitter un formulaire modifié demande confirmation', async () => {
  await page.goto(BASE + '/offres/9/postuler');
  await page.locator('textarea').fill('Brouillon');
  await page.locator('a', { hasText: 'Annuler' }).click();
  await page.getByText('Quitter sans enregistrer ?').waitFor();
  await page.getByRole('button', { name: 'Rester' }).click();
  await page.locator('mat-dialog-container').waitFor({ state: 'detached' });
  assert(page.url().includes('/postuler'), 'reste sur la page');
  await page.locator('a', { hasText: 'Annuler' }).click();
  await page.getByRole('button', { name: 'Quitter la page' }).click();
  await page.waitForURL(/\/offres\/9$/);
});

await step('F3 : déconnexion', async () => {
  await page.locator('button.user').click();
  await page.getByRole('menuitem', { name: /Se déconnecter/ }).click();
  await page.waitForURL(BASE + '/');
  assert(await page.locator('a', { hasText: 'Se connecter' }).first().isVisible(), 'bouton connexion revenu');
  assert((await page.evaluate(() => localStorage.getItem('stagehub.session'))) === null, 'session effacée');
});

// ---------------- Administrateur ----------------
await step('F3 : connexion admin → tableau de bord + menu admin', async () => {
  await page.goto(BASE + '/login');
  await page.locator('.demo-account', { hasText: 'Administrateur' }).click();
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/\/admin$/);
  const nav = await page.locator('nav.links').innerText();
  assert(nav.includes('Tableau de bord') && nav.includes('Gérer les offres'), nav);
});

await step('F10 : indicateurs + 2 graphiques Chart.js', async () => {
  await page.locator('app-stat-card').first().waitFor();
  assert((await page.locator('app-stat-card').count()) === 4, '4 KPI');
  assert((await page.locator('app-chart canvas').count()) === 2, '2 graphiques');
  const kpi = await page.locator('app-stat-card').nth(1).innerText();
  assert(kpi.includes('11'), '11 candidatures (10 + 1 créée): ' + kpi);
  const rank = await page.locator('.ranking li').first().innerText();
  assert(rank.includes('Développeur Angular') && rank.includes('3'), 'offre la plus demandée: ' + rank);
  await page.waitForTimeout(600);
  await shot('10-dashboard-admin');
});

let idCree = 0;
await step('F6 : création d’une offre (validations + enregistrement)', async () => {
  await page.goto(BASE + '/admin/offres/nouvelle');
  await page.getByLabel("Titre de l'offre").waitFor();
  await page.locator('form button[type=submit]').click();
  await page.getByText('Le titre est obligatoire.').waitFor();
  await page.getByText('Ajoutez au moins une compétence.').waitFor();
  await page.getByLabel("Titre de l'offre").fill('Développeur Vue.js');
  await page.locator('mat-form-field', { hasText: 'Entreprise' }).locator('mat-select').click();
  await page.locator('mat-option', { hasText: 'SecuNet' }).click();
  assert((await page.getByLabel('Ville').inputValue()) === 'Rabat', 'ville préremplie');
  await page.getByLabel('Durée (mois)').fill('4');
  await page.getByLabel('Description').fill('Développement d’un portail client en Vue 3 et TypeScript, avec tests Vitest.');
  const chip = page.getByPlaceholder('Ajouter puis Entrée…');
  await chip.fill('Vue.js');
  await chip.press('Enter');
  await chip.fill('TypeScript');
  await chip.press('Enter');
  await page.getByLabel('Date de publication').fill('2026-11-22');
  await page.getByLabel('Date limite de candidature').fill('2026-11-01');
  await page.getByLabel('Date limite de candidature').blur();
  await page.getByText('La date limite doit être postérieure').waitFor();
  await page.getByLabel('Date limite de candidature').fill('2027-01-31');
  const apercu = await page.locator('.preview app-offre-card').innerText();
  assert(apercu.includes('Développeur Vue.js') && apercu.includes('SecuNet'), 'aperçu en direct');
  await shot('11-formulaire-offre');
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/\/admin\/offres$/);
  const db = await api('/offres?titre=Développeur Vue.js');
  assert(db.length === 1 && db[0].competences.length === 2, 'offre créée en base');
  idCree = db[0].id;
});

await step('F6 : modification de l’offre', async () => {
  await page.goto(`${BASE}/admin/offres/${idCree}/modifier`);
  const titre = page.getByLabel("Titre de l'offre");
  await titre.waitFor();
  assert((await titre.inputValue()) === 'Développeur Vue.js', 'formulaire pré-rempli');
  await titre.fill('Développeur Vue.js / Nuxt');
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/\/admin\/offres$/);
  const o = await api('/offres/' + idCree);
  assert(o.titre === 'Développeur Vue.js / Nuxt' && o.entrepriseId === 6, 'mise à jour en base');
  assert(!('entreprise' in o), 'pas d’objet entreprise imbriqué stocké');
});

await step('F6 : suppression avec confirmation (annuler puis confirmer)', async () => {
  await page.locator('table').waitFor();
  await page.getByLabel('Filtrer les offres').fill('Nuxt');
  await page.waitForTimeout(200);
  await shot('12-gestion-offres', false);
  await page.getByRole('button', { name: "Supprimer l'offre" }).click();
  await page.getByText("Supprimer l'offre ?").waitFor();
  await page.getByRole('button', { name: 'Annuler' }).click();
  assert((await api('/offres/' + idCree)).id === idCree, 'toujours présente après annulation');
  await page.getByRole('button', { name: "Supprimer l'offre" }).click();
  await page.locator('mat-dialog-container button', { hasText: 'Supprimer' }).click();
  await page.getByText('Aucune offre ne correspond au filtre.').waitFor();
  const r = await fetch(API + '/offres/' + idCree);
  assert(r.status === 404, 'supprimée en base');
});

await step('F7 : liste de toutes les candidatures + changement d’état', async () => {
  await page.goto(BASE + '/admin/candidatures');
  await page.locator('table tr.mat-mdc-row').first().waitFor();
  assert((await page.locator('table tr.mat-mdc-row').count()) === 10, '10 lignes (page de 10)');
  await page.getByLabel('Rechercher').fill('MarocPay Sara');
  await page.waitForTimeout(200);
  await page.getByLabel('Rechercher').fill('Flutter');
  await page.waitForTimeout(200);
  // candidature de Sara sur l’offre 7 (Flutter), créée plus haut
  const row = page.locator('tr.mat-mdc-row', { hasText: 'Sara' });
  await row.locator('mat-select').click();
  await page.locator('mat-option', { hasText: 'Entretien' }).click();
  await page.locator('mat-snack-bar-container').waitFor();
  assert((await snackText()).includes('Entretien'), 'snackbar');
  const db = await api('/candidatures?offreId=7&userId=1');
  assert(db[0].etat === 'Entretien', 'état mis à jour en base: ' + db[0].etat);
  await page.getByLabel('Rechercher').fill('');
  await page.locator('.chip', { hasText: 'Entretien' }).click();
  await page.waitForTimeout(200);
  assert((await page.locator('table tr.mat-mdc-row').count()) === 4, '4 en entretien');
  await page.locator('.chip', { hasText: 'Toutes' }).click();
  await page.getByRole('button', { name: 'Lire la lettre de motivation' }).first().click();
  await page.getByText('Lettre de motivation', { exact: true }).waitFor();
  await shot('13-lettre-dialog', false);
  await page.locator('mat-dialog-container').getByRole('button', { name: 'Fermer' }).click();
  await page.waitForTimeout(300);
  await shot('14-candidatures-admin');
});

await step('Mode sombre : bascule + persistance', async () => {
  await page.goto(BASE + '/admin');
  await page.locator('app-stat-card').first().waitFor();
  await page.getByRole('button', { name: 'Activer le mode sombre' }).click();
  await page.waitForTimeout(600);
  assert(await page.evaluate(() => document.documentElement.classList.contains('dark')), 'classe dark');
  await shot('15-dashboard-sombre');
  await page.goto(BASE + '/offres');
  await page.locator('app-offre-card').first().waitFor();
  assert(await page.evaluate(() => document.documentElement.classList.contains('dark')), 'persisté');
  await shot('16-offres-sombre', false);
  await page.getByRole('button', { name: 'Activer le mode clair' }).click();
});

// ---------------- Mobile ----------------
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const m = await mobile.newPage();
m.on('pageerror', (e) => consoleErrors.push('mobile pageerror: ' + e.message));
for (const [route, name, wait] of [
  ['/', '17-mobile-accueil', 'app-offre-card'],
  ['/offres', '18-mobile-offres', 'app-offre-card'],
  ['/offres/1', '19-mobile-detail', 'h1'],
  ['/login', '20-mobile-login', 'form'],
]) {
  await step(`Mobile 390px : ${route} sans débordement horizontal`, async () => {
    await m.goto(BASE + route);
    await m.locator(wait).first().waitFor();
    await m.waitForTimeout(300);
    const { sw, iw } = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    assert(sw <= iw, `scrollWidth ${sw} > ${iw}`);
    await m.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: route !== '/' });
  });
}
await step('Mobile : menu burger affiche les liens', async () => {
  await m.goto(BASE + '/offres');
  assert(!(await m.locator('nav.links').isVisible()), 'liens desktop masqués');
  await m.getByRole('button', { name: 'Ouvrir le menu de navigation' }).click();
  await m.getByRole('menuitem', { name: /Offres/ }).waitFor();
  await m.waitForTimeout(500);
  await m.screenshot({ path: path.join(SHOTS, '21-mobile-menu.png') });
});
await step('Tablette 820px : /offres sans débordement', async () => {
  const t = await browser.newContext({ viewport: { width: 820, height: 1180 } });
  const tp = await t.newPage();
  await tp.goto(BASE + '/offres');
  await tp.locator('app-offre-card').first().waitFor();
  const { sw, iw } = await tp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  assert(sw <= iw, `scrollWidth ${sw} > ${iw}`);
  await tp.screenshot({ path: path.join(SHOTS, '22-tablette-offres.png') });
  await t.close();
});

await step('Aucune erreur JavaScript dans la console', async () => {
  const reelles = consoleErrors.filter((e) => !e.includes('[HTTP 404]') && !e.includes('404 (Not Found)'));
  assert(reelles.length === 0, reelles.slice(0, 5).join(' || '));
});

await browser.close();
const fails = results.filter((r) => r[0] === 'FAIL');
console.log(`\n=== ${results.length - fails.length}/${results.length} vérifications réussies ===`);
fails.forEach((f) => console.log('ÉCHEC :', f[1], '→', f[2]));
process.exit(fails.length ? 1 : 0);
