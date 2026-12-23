/** The page of an address with nothing in it. */
import { geode } from './geode.js';
import { dress, swap } from './i18n.js';

geode(document.querySelector('#geode'));
document.querySelector('.lang').addEventListener('click', swap);
dress();
document.documentElement.classList.add('ready');
