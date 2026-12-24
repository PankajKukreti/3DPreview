// words.js: the words and dates every screen shares. Read each one aloud: would a normal person say it?
export const longDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const safeName = (...parts) => parts.filter(Boolean).join(' - ').replace(/[^\p{L}\p{M}\d ._-]/gu, ' ').replace(/\s+/g, ' ').trim();
export const thing = shape => ({ box: 'box', can: 'can', bottle: 'bottle', booth: 'booth' })[shape || 'box'] || 'product';      // a booth is not a pack
