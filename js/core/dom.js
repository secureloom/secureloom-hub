// Strings are always added as text nodes, never parsed as HTML (prevents XSS).
export function h(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children.flat().filter(c => c !== null && c !== false));
  return el;
}
// Run an action and show any failure to the user.
export const attempt = fn => async e => {
  e?.preventDefault();
  try { await fn(e); } catch (err) { alert(err.message); }
};
export const link = (url, text) =>
  /^https:\/\//i.test(url) ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text) : null;
