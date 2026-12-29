import { db, run } from './db.js';
import { h, attempt } from './dom.js';
// Supabase Auth hashes passwords (bcrypt) and manages session tokens.
export function authView() {
  const name = h('input', { maxLength: 50, autocomplete: 'name' });
  const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
  const password = h('input', { type: 'password', required: true, minLength: 8, autocomplete: 'current-password' });
  const submit = attempt(async e => {
    const creds = { email: email.value.trim(), password: password.value };
    if (e.submitter.value === 'up') {
      const data = await run(db.auth.signUp({ ...creds, options: { data: { name: name.value.trim() } } }));
      if (!data.session) alert('Check your email to confirm your account.');
    } else await run(db.auth.signInWithPassword(creds));
  });
  return h('form', { onsubmit: submit },
    h('label', {}, 'Email', email),
    h('label', {}, 'Password (8+ characters)', password),
    h('label', {}, 'Name (new accounts)', name),
    h('button', { value: 'in' }, 'Sign in'),
    h('button', { value: 'up' }, 'Create account'));
}
