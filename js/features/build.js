import { crud } from '../core/crud.js';
export default crud({ id: 'build', title: 'Build board', table: 'projects',
  fields: [{ name: 'title', label: 'Project or task' }, { name: 'details', label: 'Details', type: 'textarea' },
    { name: 'status', label: 'Status', options: ['idea', 'building', 'done'], editable: true }] });
