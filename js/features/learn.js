import { db, run } from '../core/db.js';
import { h, attempt } from '../core/dom.js';
async function render(el, ctx) {
  const [lessons, done] = await Promise.all([
    run(db.from('lessons').select('*').order('position')),
    run(db.from('progress').select('lesson_id'))]);
  const ids = new Set(done.map(d => d.lesson_id));
  const count = lessons.filter(l => ids.has(l.id)).length;
  const toggle = lesson => attempt(async e => {
    await run(e.target.checked
      ? db.from('progress').insert({ lesson_id: lesson.id })
      : db.from('progress').delete().eq('lesson_id', lesson.id).eq('user_id', ctx.user.id));
    await render(el, ctx);
  });
  el.replaceChildren(h('h2', {}, 'Learning path'),
    h('p', {}, `${count} of ${lessons.length} complete`),
    h('progress', { max: lessons.length || 1, value: count }),
    ...lessons.map(l => h('article', {}, h('h3', {}, l.title), h('p', {}, `${l.pillar}: ${l.summary}`),
      h('input', { type: 'checkbox', id: `l${l.id}`, checked: ids.has(l.id), onchange: toggle(l) }),
      h('label', { htmlFor: `l${l.id}`, style: 'display:inline' }, ' Completed'))));
}
export default { id: 'learn', title: 'Learn', render };
