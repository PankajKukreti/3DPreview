// VERSION v34g
// parts.js: the switchboard. Every feature is one file in the parts folder and one line here.
// To take something away, write false. Its button and its work are both gone, and nothing else changes.
export const PARTS = {
  background:   { on: true, file: 'parts/background.js',  shows: ['#bgPart'] },
  downloads:    { on: true, file: 'parts/downloads.js',   shows: ['#acts'] },
  about:        { on: true, file: 'parts/about.js',       shows: ['#aboutPart'] },
  answer:       { on: false, file: 'parts/answer.js',     shows: ['#answerPart', '#heard', '#agree'] },          // Approve, Ask for a change. true brings them back
  feedback:     { on: true, file: 'parts/feedback.js',    shows: ['#feed'] },
  compare:      { on: true, file: 'parts/compare.js',     shows: ['[data-m=compare]'] },
  store:        { on: true, file: 'parts/onlinestore.js', shows: ['#storeLine'] },
  colourNote:   { on: true, file: 'index.html',           shows: ['#printNote'] },
  sideName:     { on: false, file: 'gallery.js',           shows: ['#sideName'] },
  waiting:      { on: false, file: 'parts/waiting.js',     shows: ['#changeTab'] },
  share:        { on: true, file: 'parts/share.js',       shows: ['#share'] },
  moreSettings: { on: true, file: 'parts/settings.js',    shows: ['#moreSet'] },
  invite:       { on: true, file: 'parts/invite.js',      shows: ['#inviteOpen'] },
  install:      { on: true, file: 'parts/install.js',     shows: ['#installOpen'] },
};
export const isOn = name => PARTS[name]?.on !== false;
export const hidden = () => Object.values(PARTS).filter(p => !p.on).flatMap(p => p.shows).map(s => s + '{display:none!important}').join('');
