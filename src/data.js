// Words and sentences of all nine worlds, taken from the original game.
import p0 from './pics/ice_snow.webp';
import p1 from './pics/ice_ice.webp';
import p2 from './pics/ice_penguin.webp';
import p3 from './pics/ice_polar-bear.webp';
import p4 from './pics/ice_snowman.webp';
import p5 from './pics/ice_cold.webp';
import p6 from './pics/ice_scarf.webp';
import p7 from './pics/ice_gloves.webp';
import p8 from './pics/ice_ski.webp';
import p9 from './pics/ice_mountain.webp';
import p10 from './pics/ice_seal.webp';
import p11 from './pics/ice_fish.webp';
import p12 from './pics/ice_coat.webp';
import p13 from './pics/ice_sled.webp';
import p14 from './pics/ice_wind.webp';
import p15 from './pics/jungle_tree.webp';
import p16 from './pics/jungle_monkey.webp';
import p17 from './pics/jungle_parrot.webp';
import p18 from './pics/jungle_snake.webp';
import p19 from './pics/jungle_banana.webp';
import p20 from './pics/jungle_leaf.webp';
import p21 from './pics/jungle_flower.webp';
import p22 from './pics/jungle_frog.webp';
import p23 from './pics/jungle_elephant.webp';
import p24 from './pics/jungle_tiger.webp';
import p25 from './pics/jungle_butterfly.webp';
import p26 from './pics/jungle_mushroom.webp';
import p27 from './pics/jungle_gorilla.webp';
import p28 from './pics/jungle_lizard.webp';
import p29 from './pics/jungle_pineapple.webp';
import p30 from './pics/river_water.webp';
import p31 from './pics/river_boat.webp';
import p32 from './pics/river_duck.webp';
import p33 from './pics/river_crocodile.webp';
import p34 from './pics/river_rain.webp';
import p35 from './pics/river_bridge.webp';
import p36 from './pics/river_turtle.webp';
import p37 from './pics/river_shell.webp';
import p38 from './pics/river_swan.webp';
import p39 from './pics/river_otter.webp';
import p40 from './pics/river_rock.webp';
import p41 from './pics/river_fishing-rod.webp';
import p42 from './pics/river_beaver.webp';
import p43 from './pics/river_umbrella.webp';
import p44 from './pics/river_cloud.webp';
import p45 from './pics/city_bus.webp';
import p46 from './pics/city_car.webp';
import p47 from './pics/city_taxi.webp';
import p48 from './pics/city_house.webp';
import p49 from './pics/city_school.webp';
import p50 from './pics/city_hospital.webp';
import p51 from './pics/city_bicycle.webp';
import p52 from './pics/city_traffic-light.webp';
import p53 from './pics/city_train.webp';
import p54 from './pics/city_shop.webp';
import p55 from './pics/city_pizza.webp';
import p56 from './pics/city_phone.webp';
import p57 from './pics/city_ambulance.webp';
import p58 from './pics/city_building.webp';
import p59 from './pics/city_dog.webp';
import p60 from './pics/space_moon.webp';
import p61 from './pics/space_star.webp';
import p62 from './pics/space_sun.webp';
import p63 from './pics/space_rocket.webp';
import p64 from './pics/space_planet.webp';
import p65 from './pics/space_astronaut.webp';
import p66 from './pics/space_alien.webp';
import p67 from './pics/space_earth.webp';
import p68 from './pics/space_comet.webp';
import p69 from './pics/space_telescope.webp';
import p70 from './pics/space_satellite.webp';
import p71 from './pics/space_robot.webp';
import p72 from './pics/space_flying-saucer.webp';
import p73 from './pics/space_galaxy.webp';
import p74 from './pics/space_light.webp';
import p75 from './pics/surf_wave.webp';
import p76 from './pics/surf_beach.webp';
import p77 from './pics/surf_surfer.webp';
import p78 from './pics/surf_shark.webp';
import p79 from './pics/surf_dolphin.webp';
import p80 from './pics/surf_whale.webp';
import p81 from './pics/surf_crab.webp';
import p82 from './pics/surf_octopus.webp';
import p83 from './pics/surf_sunglasses.webp';
import p84 from './pics/surf_island.webp';
import p85 from './pics/surf_palm-tree.webp';
import p86 from './pics/surf_ice-cream.webp';
import p87 from './pics/surf_coconut.webp';
import p88 from './pics/surf_anchor.webp';
import p89 from './pics/surf_swimsuit.webp';
import p90 from './pics/escape_key.webp';
import p91 from './pics/escape_door.webp';
import p92 from './pics/escape_lock.webp';
import p93 from './pics/escape_clock.webp';
import p94 from './pics/escape_map.webp';
import p95 from './pics/escape_box.webp';
import p96 from './pics/escape_candle.webp';
import p97 from './pics/escape_puzzle.webp';
import p98 from './pics/escape_magnifying-glass.webp';
import p99 from './pics/escape_book.webp';
import p100 from './pics/escape_ladder.webp';
import p101 from './pics/escape_window.webp';
import p102 from './pics/escape_chair.webp';
import p103 from './pics/escape_envelope.webp';
import p104 from './pics/escape_mirror.webp';
import p105 from './pics/sports_ball.webp';
import p106 from './pics/sports_basketball.webp';
import p107 from './pics/sports_tennis.webp';
import p108 from './pics/sports_medal.webp';
import p109 from './pics/sports_trophy.webp';
import p110 from './pics/sports_runner.webp';
import p111 from './pics/sports_swimmer.webp';
import p112 from './pics/sports_goal.webp';
import p113 from './pics/sports_skates.webp';
import p114 from './pics/sports_bowling.webp';
import p115 from './pics/sports_volleyball.webp';
import p116 from './pics/sports_boxing-glove.webp';
import p117 from './pics/sports_racket.webp';
import p118 from './pics/sports_cap.webp';
import p119 from './pics/sports_sneakers.webp';
import p120 from './pics/golf_ball.webp';
import p121 from './pics/golf_flag.webp';
import p122 from './pics/golf_hole.webp';
import p123 from './pics/golf_grass.webp';
import p124 from './pics/golf_sand.webp';
import p125 from './pics/golf_lake.webp';
import p126 from './pics/golf_club.webp';
import p127 from './pics/golf_bag.webp';
import p128 from './pics/golf_tree.webp';
import p129 from './pics/golf_cart.webp';
import p130 from './pics/golf_cap.webp';
import p131 from './pics/golf_sun.webp';
import p132 from './pics/golf_win.webp';
import p133 from './pics/golf_hit.webp';
import p134 from './pics/golf_golf.webp';
export const BANK = {
 "ice": {
  "words": [ { "en": "snow", "he": "שלג", "pic": p0 }, { "en": "ice", "he": "קרח", "pic": p1 }, { "en": "penguin", "he": "פינגווין", "pic": p2 }, { "en": "polar bear", "he": "דוב קוטב", "pic": p3 }, { "en": "snowman", "he": "איש שלג", "pic": p4 }, { "en": "cold", "he": "קר", "pic": p5 }, { "en": "scarf", "he": "צעיף", "pic": p6 }, { "en": "gloves", "he": "כפפות", "pic": p7 }, { "en": "ski", "he": "סקי", "pic": p8 }, { "en": "mountain", "he": "הר", "pic": p9 }, { "en": "seal", "he": "כלב ים", "pic": p10 }, { "en": "fish", "he": "דג", "pic": p11 }, { "en": "coat", "he": "מעיל", "pic": p12 }, { "en": "sled", "he": "מזחלת", "pic": p13 }, { "en": "wind", "he": "רוח", "pic": p14 }
  ],
  "grammar": [ { "s": "The penguin ___ on the ice every morning.", "ok": "walks", "bad": [ "walk", "walking" ] }, { "s": "It ___ a lot in the winter here.", "ok": "snows", "bad": [ "snow", "snowing" ] }, { "s": "___ you like cold weather?", "ok": "Do", "bad": [ "Does", "Is" ] }, { "s": "My brother ___ his scarf every day.", "ok": "wears", "bad": [ "wear", "wearing" ] }, { "s": "The polar bear ___ fish.", "ok": "catches", "bad": [ "catchs", "catch" ] }, { "s": "We ___ build a snowman in summer.", "ok": "don't", "bad": [ "doesn't", "isn't" ] }, { "s": "___ the seal swim fast?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "She ___ hot cocoa when she is cold.", "ok": "drinks", "bad": [ "drink", "drinking" ] }, { "s": "The wind ___ very hard at night.", "ok": "blows", "bad": [ "blow", "blowes" ] }
  ]
 },
 "jungle": {
  "words": [ { "en": "tree", "he": "עץ", "pic": p15 }, { "en": "monkey", "he": "קוף", "pic": p16 }, { "en": "parrot", "he": "תוכי", "pic": p17 }, { "en": "snake", "he": "נחש", "pic": p18 }, { "en": "banana", "he": "בננה", "pic": p19 }, { "en": "leaf", "he": "עלה", "pic": p20 }, { "en": "flower", "he": "פרח", "pic": p21 }, { "en": "frog", "he": "צפרדע", "pic": p22 }, { "en": "elephant", "he": "פיל", "pic": p23 }, { "en": "tiger", "he": "טיגריס", "pic": p24 }, { "en": "butterfly", "he": "פרפר", "pic": p25 }, { "en": "mushroom", "he": "פטרייה", "pic": p26 }, { "en": "gorilla", "he": "גורילה", "pic": p27 }, { "en": "lizard", "he": "לטאה", "pic": p28 }, { "en": "pineapple", "he": "אננס", "pic": p29 }
  ],
  "grammar": [ { "s": "The monkey ___ bananas.", "ok": "eats", "bad": [ "eat", "eating" ] }, { "s": "The parrot ___ very loudly.", "ok": "talks", "bad": [ "talk", "talkes" ] }, { "s": "___ elephants live in the jungle?", "ok": "Do", "bad": [ "Does", "Is" ] }, { "s": "The frog ___ into the water.", "ok": "jumps", "bad": [ "jump", "jumpes" ] }, { "s": "A butterfly ___ from flower to flower.", "ok": "flies", "bad": [ "flys", "fly" ] }, { "s": "The snake ___ have legs.", "ok": "doesn't", "bad": [ "don't", "isn't" ] }, { "s": "___ the tiger sleep in the day?", "ok": "Does", "bad": [ "Do", "Are" ] }, { "s": "The gorilla ___ the tree.", "ok": "climbs", "bad": [ "climb", "climbes" ] }, { "s": "My sister ___ jungle animals.", "ok": "loves", "bad": [ "love", "lovs" ] }
  ]
 },
 "river": {
  "words": [ { "en": "water", "he": "מים", "pic": p30 }, { "en": "boat", "he": "סירה", "pic": p31 }, { "en": "duck", "he": "ברווז", "pic": p32 }, { "en": "crocodile", "he": "תנין", "pic": p33 }, { "en": "rain", "he": "גשם", "pic": p34 }, { "en": "bridge", "he": "גשר", "pic": p35 }, { "en": "turtle", "he": "צב", "pic": p36 }, { "en": "shell", "he": "צדף", "pic": p37 }, { "en": "swan", "he": "ברבור", "pic": p38 }, { "en": "otter", "he": "לוטרה", "pic": p39 }, { "en": "rock", "he": "סלע", "pic": p40 }, { "en": "fishing rod", "he": "חכה", "pic": p41 }, { "en": "beaver", "he": "בונה", "pic": p42 }, { "en": "umbrella", "he": "מטרייה", "pic": p43 }, { "en": "cloud", "he": "ענן", "pic": p44 }
  ],
  "grammar": [ { "s": "The duck ___ on the river.", "ok": "swims", "bad": [ "swim", "swimes" ] }, { "s": "The river ___ to the sea.", "ok": "goes", "bad": [ "gos", "go" ] }, { "s": "___ you see the turtle?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "Dad ___ in the river on Saturdays.", "ok": "fishes", "bad": [ "fishs", "fish" ] }, { "s": "The beaver ___ a home from wood.", "ok": "builds", "bad": [ "build", "buildes" ] }, { "s": "Crocodiles ___ eat flowers.", "ok": "don't", "bad": [ "doesn't", "isn't" ] }, { "s": "___ it rain a lot here?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "The otter ___ with a rock.", "ok": "plays", "bad": [ "plaies", "play" ] }, { "s": "The boat ___ under the bridge.", "ok": "passes", "bad": [ "passs", "pass" ] }
  ]
 },
 "city": {
  "words": [ { "en": "bus", "he": "אוטובוס", "pic": p45 }, { "en": "car", "he": "מכונית", "pic": p46 }, { "en": "taxi", "he": "מונית", "pic": p47 }, { "en": "house", "he": "בית", "pic": p48 }, { "en": "school", "he": "בית ספר", "pic": p49 }, { "en": "hospital", "he": "בית חולים", "pic": p50 }, { "en": "bicycle", "he": "אופניים", "pic": p51 }, { "en": "traffic light", "he": "רמזור", "pic": p52 }, { "en": "train", "he": "רכבת", "pic": p53 }, { "en": "shop", "he": "חנות", "pic": p54 }, { "en": "pizza", "he": "פיצה", "pic": p55 }, { "en": "phone", "he": "טלפון", "pic": p56 }, { "en": "ambulance", "he": "אמבולנס", "pic": p57 }, { "en": "building", "he": "בניין", "pic": p58 }, { "en": "dog", "he": "כלב", "pic": p59 }
  ],
  "grammar": [ { "s": "The bus ___ at eight o'clock.", "ok": "leaves", "bad": [ "leave", "leavs" ] }, { "s": "My mom ___ in a big building.", "ok": "works", "bad": [ "work", "workes" ] }, { "s": "___ your dad drive a taxi?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "The baby ___ when the ambulance is loud.", "ok": "cries", "bad": [ "crys", "cry" ] }, { "s": "He ___ his bike to school.", "ok": "rides", "bad": [ "ride", "ridees" ] }, { "s": "We ___ have a car.", "ok": "don't", "bad": [ "doesn't", "aren't" ] }, { "s": "The train ___ very fast.", "ok": "goes", "bad": [ "gos", "go" ] }, { "s": "___ they walk to school?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "She ___ her phone after school.", "ok": "checks", "bad": [ "check", "checkes" ] }
  ]
 },
 "space": {
  "words": [ { "en": "moon", "he": "ירח", "pic": p60 }, { "en": "star", "he": "כוכב", "pic": p61 }, { "en": "sun", "he": "שמש", "pic": p62 }, { "en": "rocket", "he": "חללית", "pic": p63 }, { "en": "planet", "he": "כוכב לכת", "pic": p64 }, { "en": "astronaut", "he": "אסטרונאוט", "pic": p65 }, { "en": "alien", "he": "חייזר", "pic": p66 }, { "en": "earth", "he": "כדור הארץ", "pic": p67 }, { "en": "comet", "he": "שביט", "pic": p68 }, { "en": "telescope", "he": "טלסקופ", "pic": p69 }, { "en": "satellite", "he": "לוויין", "pic": p70 }, { "en": "robot", "he": "רובוט", "pic": p71 }, { "en": "flying saucer", "he": "צלחת מעופפת", "pic": p72 }, { "en": "galaxy", "he": "גלקסיה", "pic": p73 }, { "en": "light", "he": "אור", "pic": p74 }
  ],
  "grammar": [ { "s": "The moon ___ around the earth.", "ok": "moves", "bad": [ "move", "movs" ] }, { "s": "The astronaut ___ in a rocket.", "ok": "flies", "bad": [ "flys", "fly" ] }, { "s": "___ aliens live on Mars?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "The sun ___ every day.", "ok": "shines", "bad": [ "shine", "shinees" ] }, { "s": "My teacher ___ about the planets.", "ok": "teaches", "bad": [ "teachs", "teach" ] }, { "s": "The robot ___ need food.", "ok": "doesn't", "bad": [ "don't", "isn't" ] }, { "s": "___ the comet have a tail?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "She ___ the stars with a telescope.", "ok": "watches", "bad": [ "watchs", "watch" ] }, { "s": "Astronauts ___ walk on the sun.", "ok": "don't", "bad": [ "doesn't", "aren't" ] }
  ]
 },
 "surf": {
  "words": [ { "en": "wave", "he": "גל", "pic": p75 }, { "en": "beach", "he": "חוף", "pic": p76 }, { "en": "surfer", "he": "גולש", "pic": p77 }, { "en": "shark", "he": "כריש", "pic": p78 }, { "en": "dolphin", "he": "דולפין", "pic": p79 }, { "en": "whale", "he": "לווייתן", "pic": p80 }, { "en": "crab", "he": "סרטן", "pic": p81 }, { "en": "octopus", "he": "תמנון", "pic": p82 }, { "en": "sunglasses", "he": "משקפי שמש", "pic": p83 }, { "en": "island", "he": "אי", "pic": p84 }, { "en": "palm tree", "he": "עץ דקל", "pic": p85 }, { "en": "ice cream", "he": "גלידה", "pic": p86 }, { "en": "coconut", "he": "קוקוס", "pic": p87 }, { "en": "anchor", "he": "עוגן", "pic": p88 }, { "en": "swimsuit", "he": "בגד ים", "pic": p89 }
  ],
  "grammar": [ { "s": "The surfer ___ the big wave.", "ok": "rides", "bad": [ "ride", "ridees" ] }, { "s": "The dolphin ___ out of the water.", "ok": "jumps", "bad": [ "jump", "jumpes" ] }, { "s": "___ you swim in the sea?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "The crab ___ on the sand.", "ok": "walks", "bad": [ "walk", "walkes" ] }, { "s": "My uncle ___ to the beach every summer.", "ok": "goes", "bad": [ "gos", "go" ] }, { "s": "The whale ___ live in a river.", "ok": "doesn't", "bad": [ "don't", "isn't" ] }, { "s": "___ the octopus have eight arms?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "The ice cream ___ in the hot sun.", "ok": "melts", "bad": [ "melt", "meltes" ] }, { "s": "He ___ his surfboard after school.", "ok": "washes", "bad": [ "washs", "wash" ] }
  ]
 },
 "escape": {
  "words": [ { "en": "key", "he": "מפתח", "pic": p90 }, { "en": "door", "he": "דלת", "pic": p91 }, { "en": "lock", "he": "מנעול", "pic": p92 }, { "en": "clock", "he": "שעון", "pic": p93 }, { "en": "map", "he": "מפה", "pic": p94 }, { "en": "box", "he": "קופסה", "pic": p95 }, { "en": "candle", "he": "נר", "pic": p96 }, { "en": "puzzle", "he": "פאזל", "pic": p97 }, { "en": "magnifying glass", "he": "זכוכית מגדלת", "pic": p98 }, { "en": "book", "he": "ספר", "pic": p99 }, { "en": "ladder", "he": "סולם", "pic": p100 }, { "en": "window", "he": "חלון", "pic": p101 }, { "en": "chair", "he": "כיסא", "pic": p102 }, { "en": "envelope", "he": "מעטפה", "pic": p103 }, { "en": "mirror", "he": "מראה", "pic": p104 }
  ],
  "grammar": [ { "s": "The key ___ the door.", "ok": "opens", "bad": [ "open", "openes" ] }, { "s": "She ___ the map carefully.", "ok": "studies", "bad": [ "studys", "study" ] }, { "s": "___ you know the code?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "The clock ___ every second.", "ok": "ticks", "bad": [ "tick", "tickes" ] }, { "s": "He ___ for the hidden key.", "ok": "searches", "bad": [ "searchs", "search" ] }, { "s": "The door ___ open from inside.", "ok": "doesn't", "bad": [ "don't", "isn't" ] }, { "s": "___ the box have a lock?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "My friend ___ every puzzle.", "ok": "solves", "bad": [ "solve", "solvs" ] }, { "s": "We ___ have much time.", "ok": "don't", "bad": [ "doesn't", "aren't" ] }
  ]
 },
 "sports": {
  "words": [ { "en": "ball", "he": "כדור", "pic": p105 }, { "en": "basketball", "he": "כדורסל", "pic": p106 }, { "en": "tennis", "he": "טניס", "pic": p107 }, { "en": "medal", "he": "מדליה", "pic": p108 }, { "en": "trophy", "he": "גביע", "pic": p109 }, { "en": "runner", "he": "רץ", "pic": p110 }, { "en": "swimmer", "he": "שחיין", "pic": p111 }, { "en": "goal", "he": "שער", "pic": p112 }, { "en": "skates", "he": "מחליקיים", "pic": p113 }, { "en": "bowling", "he": "באולינג", "pic": p114 }, { "en": "volleyball", "he": "כדורעף", "pic": p115 }, { "en": "boxing glove", "he": "כפפת אגרוף", "pic": p116 }, { "en": "racket", "he": "מחבט", "pic": p117 }, { "en": "cap", "he": "כובע מצחייה", "pic": p118 }, { "en": "sneakers", "he": "נעלי ספורט", "pic": p119 }
  ],
  "grammar": [ { "s": "The goalkeeper ___ the ball.", "ok": "catches", "bad": [ "catchs", "catch" ] }, { "s": "She ___ tennis on Mondays.", "ok": "plays", "bad": [ "plaies", "play" ] }, { "s": "___ you like basketball?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "The runner ___ very fast.", "ok": "runs", "bad": [ "run", "runes" ] }, { "s": "My coach ___ us every day.", "ok": "helps", "bad": [ "help", "helpes" ] }, { "s": "He ___ like losing.", "ok": "doesn't", "bad": [ "don't", "isn't" ] }, { "s": "___ your team win a lot?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "The swimmer ___ every morning.", "ok": "trains", "bad": [ "train", "traines" ] }, { "s": "The fans ___ when the team scores.", "ok": "cheer", "bad": [ "cheers", "cheering" ] }
  ]
 },
 "golf": {
  "words": [ { "en": "ball", "he": "כדור", "pic": p120 }, { "en": "flag", "he": "דגל", "pic": p121 }, { "en": "hole", "he": "חור", "pic": p122 }, { "en": "grass", "he": "דשא", "pic": p123 }, { "en": "sand", "he": "חול", "pic": p124 }, { "en": "lake", "he": "אגם", "pic": p125 }, { "en": "club", "he": "מקל", "pic": p126 }, { "en": "bag", "he": "תיק", "pic": p127 }, { "en": "tree", "he": "עץ", "pic": p128 }, { "en": "cart", "he": "עגלה", "pic": p129 }, { "en": "cap", "he": "כובע", "pic": p130 }, { "en": "sun", "he": "שמש", "pic": p131 }, { "en": "win", "he": "ניצחון", "pic": p132 }, { "en": "hit", "he": "מכה", "pic": p133 }, { "en": "golf", "he": "גולף", "pic": p134 }
  ],
  "grammar": [ { "s": "Capy ___ the ball very far.", "ok": "hits", "bad": [ "hit", "hites" ] }, { "s": "The ball ___ into the hole.", "ok": "rolls", "bad": [ "roll", "rolles" ] }, { "s": "___ you play golf on Sunday?", "ok": "Do", "bad": [ "Does", "Are" ] }, { "s": "My grandpa ___ golf every week.", "ok": "plays", "bad": [ "play", "plaies" ] }, { "s": "The bird ___ over the green.", "ok": "flies", "bad": [ "flys", "fly" ] }, { "s": "She ___ like the sand trap.", "ok": "doesn't", "bad": [ "don't", "isn't" ] }, { "s": "___ the flag stand in the hole?", "ok": "Does", "bad": [ "Do", "Is" ] }, { "s": "He ___ his club in a bag.", "ok": "carries", "bad": [ "carrys", "carry" ] }, { "s": "We ___ lose the ball in the lake.", "ok": "don't", "bad": [ "doesn't", "aren't" ] }
  ]
 }
};
