const appScreens = {
  entrance: document.getElementById('entranceScreen'),
  welcome: document.getElementById('welcomeScreen'),
  interior: document.getElementById('interiorScreen')
};
const destinationScreens = [...document.querySelectorAll('.destination-screen')];
const validDestinations = new Set(['village', 'memories', 'letters', 'tree', 'constellation', 'arcade']);
const wonderlandAudio = document.getElementById('musicAudio');
const musicButtons = [...document.querySelectorAll('[data-music-toggle]')];
const securityAnswerInput = document.getElementById('securityAnswer');
const securityMessage = document.getElementById('securityMessage');
let unlocked = false;
let currentStage = 'entrance';

function writeRoute(route, replace = false) {
  const url = window.location.pathname + window.location.search + (route ? '#' + route : '');
  history[replace ? 'replaceState' : 'pushState'](null, '', url);
}

function syncMusicButtons() {
  const playing = !wonderlandAudio.paused;
  musicButtons.forEach((button) => {
    button.textContent = playing ? 'Ⅱ' : '▶';
    button.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  });
}

async function startWonderlandMusic() {
  try { await wonderlandAudio.play(); } catch { /* The visible play control remains available if autoplay is blocked. */ }
  syncMusicButtons();
}

function stopWonderlandMusic() {
  wonderlandAudio.pause();
  wonderlandAudio.currentTime = 0;
  syncMusicButtons();
}

function showDestination(destination = 'village') {
  const selected = validDestinations.has(destination) ? destination : 'village';
  destinationScreens.forEach((screen) => {
    const active = screen.id === selected;
    screen.hidden = !active;
    screen.classList.toggle('is-active', active);
  });
  const video = document.querySelector('.memory-video');
  if (video && selected !== 'memories') video.pause();
}

function showStage(stage, { route = true, replace = false } = {}) {
  if (stage !== 'entrance' && !unlocked) return;
  if (stage === 'entrance') {
    unlocked = false;
    stopWonderlandMusic();
    securityAnswerInput.value = '';
    securityMessage.textContent = 'Hint: Yk it naa bebeee. Go look for it!!!';
    securityMessage.classList.remove('error');
  }
  currentStage = stage;
  Object.entries(appScreens).forEach(([name, screen]) => { screen.hidden = name !== stage; });
  document.body.className = stage === 'welcome' ? 'personal-welcome-body' : stage === 'interior' ? 'interior-body' : 'entrance-body';
  if (route) writeRoute(stage === 'entrance' ? 'entrance' : stage === 'welcome' ? 'welcome' : 'village', replace);
  if (stage === 'interior') showDestination(window.location.hash.slice(1));
}

function unlockWonderland() {
  unlocked = true;
  showStage('welcome');
  startWonderlandMusic();
}

function routeFromHistory() {
  const route = window.location.hash.slice(1);
  if (!route || route === 'entrance') {
    showStage('entrance', { route: false });
    return;
  }
  if (!unlocked) {
    showStage('entrance', { route: true, replace: true });
    return;
  }
  if (route === 'welcome') {
    showStage('welcome', { route: false });
    return;
  }
  if (validDestinations.has(route)) {
    showStage('interior', { route: false });
    showDestination(route);
    return;
  }
  showStage('entrance', { route: true, replace: true });
}

document.addEventListener('click', (event) => {
  const entranceLink = event.target.closest('[data-go-entrance]');
  if (entranceLink) {
    event.preventDefault();
    showStage('entrance', { replace: true });
    return;
  }

  const enterVillage = event.target.closest('[data-enter-village]');
  if (enterVillage) {
    event.preventDefault();
    showStage('interior');
    return;
  }

  const backLink = event.target.closest('[data-history-back]');
  if (backLink) {
    event.preventDefault();
    if (currentStage !== 'interior' || window.location.hash === '#village') {
      showStage('welcome');
    } else {
      writeRoute('village');
      showDestination('village');
    }
    return;
  }

  const destinationLink = event.target.closest('.destination-link, .interior-wordmark');
  if (destinationLink) {
    event.preventDefault();
    const destination = destinationLink.getAttribute('href').slice(1);
    if (destination === 'village' || validDestinations.has(destination)) {
      writeRoute(destination);
      showStage('interior', { route: false });
      showDestination(destination);
    }
    return;
  }

  const musicToggle = event.target.closest('[data-music-toggle]');
  if (musicToggle) {
    if (wonderlandAudio.paused) startWonderlandMusic();
    else { wonderlandAudio.pause(); syncMusicButtons(); }
  }
});

wonderlandAudio.src = 'assets/music/Wham! - Last Christmas (Official Video).mp3';
wonderlandAudio.preload = 'auto';
wonderlandAudio.loop = true;
wonderlandAudio.addEventListener('playing', syncMusicButtons);
wonderlandAudio.addEventListener('pause', syncMusicButtons);
window.addEventListener('popstate', routeFromHistory);
history.replaceState(null, '', window.location.pathname + window.location.search);
showStage('entrance', { route: false });
syncMusicButtons();

const WONDERLAND_CONFIG = {
  securityQuestion: "How many stanzas does the poem 'Ikaw, Ang Sagot sa Aking mga Panalangin' have?",
  poemTitle: 'Ikaw, Ang Sagot sa Aking mga Panalangin',
  acceptedAnswer: '16'
};

const form = document.getElementById('securityForm');
const answerField = document.getElementById('securityAnswer');
const questionLabel = document.getElementById('securityQuestion');
const message = document.getElementById('securityMessage');

if (form && answerField && questionLabel && message) {
  const titleStart = WONDERLAND_CONFIG.securityQuestion.indexOf(WONDERLAND_CONFIG.poemTitle);
  if (titleStart >= 0) {
    const titleEnd = titleStart + WONDERLAND_CONFIG.poemTitle.length;
    const hasOpeningQuote = titleStart > 0 && WONDERLAND_CONFIG.securityQuestion[titleStart - 1] === "'";
    const hasClosingQuote = WONDERLAND_CONFIG.securityQuestion[titleEnd] === "'";
    const styledTitle = document.createElement('em');
    styledTitle.className = 'poem-title';
    styledTitle.textContent = `${hasOpeningQuote ? '‘' : ''}${WONDERLAND_CONFIG.poemTitle}${hasClosingQuote ? '’' : ''}`;
    questionLabel.replaceChildren(
      document.createTextNode(WONDERLAND_CONFIG.securityQuestion.slice(0, titleStart - Number(hasOpeningQuote))),
      styledTitle,
      document.createTextNode(WONDERLAND_CONFIG.securityQuestion.slice(titleEnd + Number(hasClosingQuote)))
    );
  } else {
    questionLabel.textContent = WONDERLAND_CONFIG.securityQuestion;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const answer = answerField.value.trim();
    const expected = WONDERLAND_CONFIG.acceptedAnswer.trim();

    if (!answer || (expected && answer.toLocaleLowerCase() !== expected.toLocaleLowerCase())) {
      message.textContent = answer ? 'Ehh check again naa mahal!! KAYA MO YAN!!!' : 'Add your answer to step into the village. ♡';
      message.classList.add('error');
      answerField.focus();
      return;
    }

    message.classList.remove('error');
    unlockWonderland();
  });
}


(() => {
// Edit this list to add, change, or remove tree notes. Keep each id unique.
// Position values are percentages of the tree artwork (x from left, y from top).
const TREE_NOTES = [
  { id: 1, type: 'star', title: 'For our someday', message: `Mahal na mahal ko ikaw bebee koo..
It's painful that I ain't there with you to celebrate that special occasion with you and spoil you with all my love. Someday, we will be together against all odds and make it work and do all the things of our bucketlist. Heaven knows, how much I lovee youu.. Ingat ka bebeee. Enjoy without me for now. I'll be there with you somedayyy....<3`, position: { x: 50, y: 3 } },
  { id: 2, type: 'candy-cane', title: 'My prettiest psychologist', message: `My prettiest psychologist, only you can fix me xD withh all your beauty, kindness, sweetness, care, patience to tolerate my boring stuff HAHAH.. Mahal na mahal ko ikaw palagii..

I am so so happy with you like a kid and so proud of youuu like a daddyy HAHAH. I lovee everything you dooo..

Happiest Christmas bebeee koooo...

May you get all the things you wish for. May our dreams come true. May we get rich soon to buy whatever we want HAHAH. Don't be upset for now. Somedayy, We will hang out everyday like my mama papa and do shopping all day!!! Can't wait to spoil my bebeee.. mwaahhh<3`, position: { x: 38, y: 39 } },
  { id: 3, type: 'snowflake', title: 'Everything I adore about you', message: `If I ever wanna write down everything I adore and appreciate about you, mahal.... I don't think I'd ever finish. Lemme mention somee.. Ahmm the most I love is your smile, your laugh (that day when u laughed out loud to my joke in audio call HAHAH cuteee), your random chikas (even if you find it nothing special but the thought of sharing w me is special to me), your little tampo moments HAHAH and all the silly clingyy maliit things you do that somehow make my day. Dyk girl, how much I love listening to you talk!!! even when I am just at uni standing in the mid of road HAHAH. I love to stare at you on vc even when we have nothing to say. Just your presence nyenye moments are special to me. I also love the way you make me feel included in your daily life and how grateful I am to be someone you share your days with. That's the feeling about closeness and loving each other to me. I am forever grateful for that and always LUCKYYY!!! (ik u r saying luckier but nahh dont fight!)`, position: { x: 64, y: 54 } },
  { id: 4, type: 'bell', title: 'All the names I call you', message: `Hey sunshine, my sweetheart, prettiest moon, peaceful tahanan, cutiepie, sarap crushie cake, lovieee koo, bagyo koo(ay nah we r the bagyo na iykyk mwehehe HAHAHAH), abunjing ko, bebeee koo, beloved darling, sweetest wifeyyy, my princess, queen of my heart, honeybunch, sugarplum, mochiee, momooo, moonlight, starlight, serendipidityy, musee, my constellation, my angellic bebeee,

I LOVE YOUU SOO MUCHIEEE
MAHAL NA MAHAL KO IKAWWW
AMI TOMAKE ONEK BHALOBASHIII`, position: { x: 51, y: 72 } }
];

const treeSection = document.getElementById('tree');
const treeStage = document.getElementById('treeStage');
const decorationsLayer = document.getElementById('treeDecorations');
const noteOverlay = document.getElementById('treeNoteOverlay');
const noteTitle = document.getElementById('treeNoteTitle');
const noteMessage = document.getElementById('treeNoteMessage');
const closeNoteButton = treeSection?.querySelector('[data-close-note]');

if (treeSection && decorationsLayer && noteOverlay && noteTitle && noteMessage && closeNoteButton) {
  let selectedDecoration = null;

  function closeNote() {
    if (noteOverlay.hidden) return;
    noteOverlay.hidden = true;
    selectedDecoration?.classList.remove('is-selected');
    selectedDecoration?.setAttribute('aria-pressed', 'false');
    selectedDecoration?.focus();
    selectedDecoration = null;
  }

  TREE_NOTES.forEach((note) => {
    if (!note || !Number.isFinite(note.id) || !note.position) return;
    const decoration = document.createElement('button');
    decoration.type = 'button';
    decoration.className = `tree-decoration tree-decoration--${note.type}`;
    decoration.style.setProperty('--decoration-x', `${note.position.x}%`);
    decoration.style.setProperty('--decoration-y', `${note.position.y}%`);
    decoration.setAttribute('aria-pressed', 'false');
    decoration.setAttribute('aria-label', `Open note ${note.id}: ${note.title || 'Your note'}`);

    decoration.addEventListener('click', () => {
      selectedDecoration?.classList.remove('is-selected');
      selectedDecoration?.setAttribute('aria-pressed', 'false');
      selectedDecoration = decoration;
      selectedDecoration.classList.add('is-selected');
      selectedDecoration.setAttribute('aria-pressed', 'true');
      noteTitle.textContent = note.title || '';
      noteMessage.textContent = note.message || '';
      noteOverlay.hidden = false;
      closeNoteButton.focus();
    });

    decorationsLayer.append(decoration);
  });

  closeNoteButton.addEventListener('click', closeNote);
  noteOverlay.addEventListener('click', (event) => {
    if (event.target === noteOverlay) closeNote();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNote();
  });
}

})();

(() => {
const MAILROOM_NOTES = [
  { title: 'If I Could Teleport', message: "I'd spend more time beside you than anywhere else. These miles are getting annoying AAAAAA." },
  { title: 'A Hug on Hold', message: "I still owe you so many hugs. Someday, I hope I won't have to imagine them anymoreeee..." },
  { title: 'Different Skies', message: "We're looking at different skies, but somehow wishing for the same things:(" },
  { title: 'Our Time Zones', message: 'I wish our clocks were kinder. I just want a little more time with you. Miss na miss kita, abunjing koo' },
  { title: 'One Ordinary Day', message: "I don't need a special occasion. I just want an ordinary day where I get to see you." },
  { title: 'My Favourite Notification', message: 'Even on the busiest day, seeing your name pop up feels special always.' },
  { title: 'A Little Prayer', message: "I hope life is gentle with you, especially on the days you don't feel like yourself." },
  { title: 'My First Thought', message: 'Somewhere between waking up and falling asleep, you always find your way into my thoughts.' },
  { title: 'March 20, 2026', message: "A date that made this 2026 so special that I'll always remember and will tell our kids." },
  { title: 'My Favourite Person', message: "Of all the random things life could have brought me, I'm glad it brought me you." },
  { title: 'Even on Busy Days', message: "Between classes and responsibilities even on the most tiring days, let's keep making little moments for each other." },
  { title: 'No Perfect Days Needed', message: "Even on the most uncertain days, I just want us to keep understanding each other." },
  { title: 'Your Little Rants', message: 'You never have to filter the little things with me. I want to hear about your random days too.' },
  { title: 'The Distance', message: "I don't love the distance, obviously. But I love what we're building despite it." },
  { title: 'Your Voice', message: 'Your voice always works like magic and heal me yk. I love it.' },
  { title: 'My Safe Place TAHANAN', message: 'Even through a screen, talking to you can make a long day feel lighter' },
  { title: 'Something to Look Forward To', message: "One day, we'll trade time zones and missed calls for new memories together in an unknown country far from everyone." },
  { title: 'Future Christmas', message: 'I wonder what our first Christmas together will look like. I hope we get to find out. I wanna spoil you' },
  { title: 'The Little Things', message: "I love all the silly jokes, random updates, sleepy talks, and all our maliit moments." },
  { title: 'My Promise', message: "I'll keep learning to love you better, understand you better, and be someone you can count on." },
  { title: 'Only You Know', message: "There are little things about me I don't explain to anyone else, but somehow you understand." },
  { title: 'My Filipina Girl', message: 'Who knew someone from the Philippines would become so important to someone in Bangladesh?' },
  { title: 'Until Then', message: "Until the distance becomes a memory, let's keep collecting little moments from wherever we are." },
  { title: 'Still Choosing Us', message: "Not every day has to be exciting. I still want the ordinary days with you." },
  { title: 'Someday', message: `Someday, all our "kaya natin 'to" will turn into "we made it, bebeee".` }
];

const mailroom = document.getElementById('letters');
const envelopeGrid = document.getElementById('mailroomEnvelopes');
const noteOverlay = document.getElementById('mailroomOverlay');
const noteTitle = document.getElementById('mailroomNoteTitle');
const noteMessage = document.getElementById('mailroomNoteMessage');
const closeButton = mailroom?.querySelector('[data-mailroom-close]');

if (mailroom && envelopeGrid && noteOverlay && noteTitle && noteMessage && closeButton) {
  let selectedEnvelope = null;

  function closeNote() {
    if (noteOverlay.hidden) return;
    noteOverlay.hidden = true;
    selectedEnvelope?.focus();
    selectedEnvelope = null;
  }

  MAILROOM_NOTES.forEach((note, index) => {
    const envelope = document.createElement('button');
    envelope.type = 'button';
    envelope.className = 'mail-envelope';
    envelope.setAttribute('aria-label', `Open note ${index + 1}: ${note.title}`);
    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    envelope.append(number);

    envelope.addEventListener('click', () => {
      selectedEnvelope = envelope;
      noteTitle.textContent = note.title;
      noteMessage.textContent = note.message;
      noteOverlay.hidden = false;
      closeButton.focus();
    });

    envelopeGrid.append(envelope);
  });

  closeButton.addEventListener('click', closeNote);
  noteOverlay.addEventListener('click', (event) => {
    if (event.target === noteOverlay) closeNote();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNote();
  });
}
})();

