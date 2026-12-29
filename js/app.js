import config from './config.js';
import features from './features/registry.js';
import { db, ready, run } from './core/db.js';
import { h, link, attempt } from './core/dom.js';
import { authView } from './core/auth.js';
const top = document.getElementById('top'), view = document.getElementById('view');
let ctx = null;
async function draw() {
  const active = features.find(f => '#' + f.id === location.hash) || features[0];
  top.replaceChildren(h('h1', {}, config.name), h('p', {}, config.tagline),
    h('nav', {}, ctx && features.map(f => h('a', { href: '#' + f.id, ariaCurrent: f === active ? 'page' : null }, f.title)),
      link(config.discordUrl, 'Join our Discord'),
      ctx && h('button', { onclick: attempt(async () => { await run(db.auth.signOut()); }) }, 'Sign out')));
  const box = h('section'); // fresh box, so a slow earlier page cannot overwrite this one
  view.replaceChildren(box);
  if (!ready) return box.append('Setup needed: add your Supabase URL and key in js/config.js.');
  if (!ctx) return box.append(h('h2', {}, config.motto), h('p', {}, config.mission),
    h('p', {}, h('strong', {}, 'Vision: '), config.vision), authView());
  if (!active) return box.append('All features are turned off in js/config.js.');
  try { await active.render(box, ctx); } catch (err) { box.replaceChildren(err.message); }
}
async function setSession(session) {
  if (session && ctx?.user.id === session.user.id) return; // token refresh: keep typed input
  if (!session) ctx = null;
  else {
    const profile = await run(db.from('profiles').select('role').eq('id', session.user.id).single());
    ctx = { user: session.user, admin: profile.role === 'admin' };
  }
  await draw();
}
window.addEventListener('hashchange', draw);
draw();
// setTimeout avoids calling Supabase from inside its own auth callback (deadlock).
db?.auth.onAuthStateChange((_event, s) => setTimeout(() => setSession(s).catch(e => view.replaceChildren(e.message))));
