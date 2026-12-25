// feedback.js: Send feedback opens the email of the phone or computer, with the product and its link already written.
import { ICON } from '../icons.js';
export const FEEDBACK = `<section id="feedPart"><button id="feed" class="btn">${ICON.mail}Send feedback</button><p id="byLine">Design by <a target="_blank" rel="noopener"></a></p></section>`;
const MAIL = 'hi@pankajkukreti.com';

// give = { product() its full name, link(), maker() { name, site }, say(text) }
export function makeFeedback($, give) {
  $('feed').onclick = () => {
    const name = give.product(), body = `Hi Pankaj,\nHere is my feedback for ${name}:\n\n\n\n${give.link()}`;
    let left = false; const gone = () => { left = true; }; addEventListener('blur', gone, { once: true }); document.addEventListener('visibilitychange', gone, { once: true });
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Feedback: ' + name)}&body=${encodeURIComponent(body)}`;
    setTimeout(async () => { if (left) return; try { await navigator.clipboard.writeText(MAIL); give.say('Email address copied'); } catch { give.say(MAIL); } }, 1500);
  };
  return { fill() { const m = give.maker(), a = $('byLine').firstElementChild; a.textContent = m.name; if (m.site) a.href = 'https://' + m.site.replace(/^https?:\/\//, ''); } };
}
