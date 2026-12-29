import { crud } from '../core/crud.js';
export default crud({ id: 'news', title: 'Announcements', table: 'announcements', adminOnly: true,
  fields: [{ name: 'title', label: 'Title' }, { name: 'body', label: 'Message', type: 'textarea' }] });
