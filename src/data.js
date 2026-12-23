import tree from './pics/tree.webp';
import monkey from './pics/monkey.webp';
import parrot from './pics/parrot.webp';
import snake from './pics/snake.webp';
import banana from './pics/banana.webp';
import leaf from './pics/leaf.webp';
import flower from './pics/flower.webp';
import frog from './pics/frog.webp';
import elephant from './pics/elephant.webp';
import tiger from './pics/tiger.webp';
import butterfly from './pics/butterfly.webp';
import mushroom from './pics/mushroom.webp';
import gorilla from './pics/gorilla.webp';
import lizard from './pics/lizard.webp';
import pineapple from './pics/pineapple.webp';
// Same words and sentences as the jungle world of the original game.
export const WORDS = [ { "en": "tree", "he": "עץ" }, { "en": "monkey", "he": "קוף" }, { "en": "parrot", "he": "תוכי" }, { "en": "snake", "he": "נחש" }, { "en": "banana", "he": "בננה" }, { "en": "leaf", "he": "עלה" }, { "en": "flower", "he": "פרח" }, { "en": "frog", "he": "צפרדע" }, { "en": "elephant", "he": "פיל" }, { "en": "tiger", "he": "טיגריס" }, { "en": "butterfly", "he": "פרפר" }, { "en": "mushroom", "he": "פטרייה" }, { "en": "gorilla", "he": "גורילה" }, { "en": "lizard", "he": "לטאה" }, { "en": "pineapple", "he": "אננס" }
];
export const PICS = { tree, monkey, parrot, snake, banana, leaf, flower, frog, elephant, tiger, butterfly, mushroom, gorilla, lizard, pineapple };
export const GRAMMAR = [
 { "s": "The monkey ___ bananas.", "ok": "eats", "bad": [ "eat", "eating" ]
 },
 { "s": "The parrot ___ very loudly.", "ok": "talks", "bad": [ "talk", "talkes" ]
 },
 { "s": "___ elephants live in the jungle?", "ok": "Do", "bad": [ "Does", "Is" ]
 },
 { "s": "The frog ___ into the water.", "ok": "jumps", "bad": [ "jump", "jumpes" ]
 },
 { "s": "A butterfly ___ from flower to flower.", "ok": "flies", "bad": [ "flys", "fly" ]
 },
 { "s": "The snake ___ have legs.", "ok": "doesn't", "bad": [ "don't", "isn't" ]
 },
 { "s": "___ the tiger sleep in the day?", "ok": "Does", "bad": [ "Do", "Are" ]
 },
 { "s": "The gorilla ___ the tree.", "ok": "climbs", "bad": [ "climb", "climbes" ]
 },
 { "s": "My sister ___ jungle animals.", "ok": "loves", "bad": [ "love", "lovs" ]
 }
];
