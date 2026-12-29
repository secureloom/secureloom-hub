import { db, run } from './db.js';
import { h, attempt, link } from './dom.js';
// Builds a list + add form feature from a short description.
// fields: {name, label, type?: 'url'|'textarea', options?: [], editable?: true}
export function crud({ id, title, table, fields, adminOnly = false }) {
  async function render(el, ctx) {
    const reload = () => render(el, ctx);
    const rows = await run(db.from(table).select('*').order('created_at', { ascending: false }).limit(100));
    const inputs = fields.map(f => f.options
      ? h('select', { name: f.name }, f.options.map(o => h('option', { value: o }, o)))
      : h(f.type === 'textarea' ? 'textarea' : 'input', {
          name: f.name, required: true, maxLength: f.type ? 2000 : 120,
          ...(f.type === 'url' && { type: 'url', pattern: 'https://.*' }) }));
    const save = attempt(async () => {
      await run(db.from(table).insert(Object.fromEntries(inputs.map(i => [i.name, i.value.trim()]))));
      await reload();
    });
    const card = row => {
      const own = ctx.admin || row.created_by === ctx.user.id;
      return h('article', {}, fields.map((f, i) => {
        if (f.type === 'url') return h('p', {}, link(row[f.name], row[f.name]));
        if (f.editable && own) return h('select', {
          ariaLabel: f.label,
          onchange: attempt(async e => { await run(db.from(table).update({ [f.name]: e.target.value }).eq('id', row.id)); })
        }, f.options.map(o => h('option', { value: o, selected: o === row[f.name] }, o)));
        return h(i ? 'p' : 'h3', {}, row[f.name]);
      }), own && h('button', { onclick: attempt(async () => {
        if (!confirm('Delete this item?')) return;
        await run(db.from(table).delete().eq('id', row.id));
        await reload();
      }) }, 'Delete'));
    };
    el.replaceChildren(h('h2', {}, title),
      ...(!adminOnly || ctx.admin ? [h('form', { onsubmit: save },
        fields.map((f, i) => h('label', {}, f.label, inputs[i])), h('button', {}, 'Add'))] : []),
      ...(rows.length ? rows.map(card) : [h('p', {}, 'Nothing here yet.')]));
  }
  return { id, title, render };
}
