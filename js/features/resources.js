import { crud } from '../core/crud.js';
export default crud({ id: 'resources', title: 'Resources', table: 'resources', adminOnly: true,
  fields: [{ name: 'title', label: 'Title' }, { name: 'url', label: 'Link (https)', type: 'url' },
    { name: 'pillar', label: 'Pillar', options: ['learn','build','secure'] }] });
