// VERSION v35
// words.js: the words and dates every screen shares. Read each one aloud: would a normal person say it?
export const longDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const safeName = (...parts) => parts.filter(Boolean).join(' - ').replace(/[^\p{L}\p{M}\d ._-]/gu, ' ').replace(/\s+/g, ' ').trim();
import { card } from './kinds.js';
export const thing = shape => ({ box: 'box', can: 'can', bottle: 'bottle', booth: 'booth', book: 'book', drum: 'drum', bucket: 'bucket' })[shape || 'box'] || card(shape).word || 'product';      // a booth is not a pack

// on a phone the products are one row that slides sideways: the open one is always in view
export const intoView = b => { const row = b?.closest('ul'); if (row && row.scrollWidth > row.clientWidth) row.scrollLeft += b.getBoundingClientRect().left - row.getBoundingClientRect().left - 40; };
