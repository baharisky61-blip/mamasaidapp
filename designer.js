'use strict';
// Mama Said card designer — one page (Oct 2026).
// Everything a customer makes stays in their own browser (IndexedDB): words, picture, sound, and My Cards.
(() => {
  const $ = id => document.getElementById(id);
  const card = $('card');

  /* ---------- Data ---------- */
  const styles = [
    {id:'lotus', name:'Lotus on water', bg:"url('assets/lotus-water.png')", ink:'dark', full:false},
    {id:'pearl', name:'Pearl silk', bg:'linear-gradient(135deg,#fffaf2 0%,#efe2cf 38%,#fffdf8 62%,#e7d6bf 100%)', ink:'dark', full:true},
    {id:'ocean', name:'Deep ocean', bg:'radial-gradient(circle at 28% 18%,#2a8199 0%,#0b4057 52%,#06283a 100%)', ink:'light', full:true},
    {id:'gold', name:'Soft gold', bg:'linear-gradient(135deg,#b4843f 0%,#f0d49a 38%,#c4954f 68%,#f6e4bb 100%)', ink:'dark', full:true},
    {id:'ivory', name:'Ivory white', bg:'radial-gradient(circle at 50% 40%,#ffffff 0%,#f6f1e9 60%,#ebe2d4 100%)', ink:'dark', full:true},
    {id:'royal', name:'Royal blue', bg:'radial-gradient(circle at 72% 62%,#8dbbff 0%,#2350b9 45%,#0c2163 100%)', ink:'light', full:true}
  ];
  const cardPictures = [
    ['lotus-grandma-card','Lotus grandma',true],['family-smiles','Family smiles'],['sunset-family','Sunset family'],['candlelight-couple','Candlelight couple'],['candlelit-table','Candlelit table'],['cookout','Cookout'],['grandparents-couch','Grandparents'],['three-generations','Three generations'],['comfort-embrace','Comfort'],['white-lilies','White lilies'],['peaceful-beach','Peaceful beach'],['cozy-fireplace','Cozy fireplace'],['cozy-couch','Cozy couch'],['sunny-living-room','Sunny living room'],['garden-retreat','Garden retreat'],['candle-branch','Candle and branch'],['candle-window','Candle by the window'],['bride-roses','Bride in roses'],['bride-garden','Bride in the garden'],['flower-arch','White flower arch'],['wedding-cake','Wedding cake'],['candlelit-canopy','Candlelit canopy'],['garden-party-lights','Garden party'],['golden-hour-beauty','Golden hour beauty'],['golden-mermaid','Golden mermaid'],['silver-mermaid','Silver mermaid'],['space-queen','Space queen'],['cuddle-candlelight','Cuddle by candlelight'],['flowers-for-you','Flowers for you'],['i-love-you-roses','I love you roses'],['wildflower-path','Wildflower path'],['happy-friends','Happy friends'],['jelly-buddies','Jelly buddies'],['just-checking-in','Just checking in'],['grandma-tea-window','Grandma with tea'],['tea-with-friends','Tea with friends'],['warm-tea-hands','Warm tea'],['held-in-comfort','Held in comfort'],['helping-hand','Helping hand'],['royal-blue-couple','Royal blue couple'],['elegant-evening','Elegant evening'],['glowing-rose','Glowing rose'],['golden-goddess','Golden goddess'],['royal-couple','Royal couple'],['golden-years-love','Golden years love'],['slow-dance','Slow dance'],['sunset-embrace','Sunset embrace'],['paris-evening','Paris evening'],['lantern-walk','Lantern walk'],['golden-field-walk','Golden field walk'],['starry-camp','Starry campout'],['candlelit-bath','Candlelit bath'],['doves-birdbath','Doves in love'],['doves-branch','Doves on a branch'],['doves-lantern','Doves by lantern'],['red-roses','Red roses'],['ring-box','Ring box'],['two-mugs','Two mugs'],['porch-rockers','Porch rockers'],['sistas-laughing','Sistas laughing'],['morning-park','Morning park'],['golden-afro-combs','Golden afro combs'],['golden-bloom','Golden bloom'],['jeweled-mandala','Jeweled mandala'],['starry-night','Starry night'],['football-field','Football field'],['stadium-lights','Stadium lights'],['baseball-diamond','Baseball diamond'],['ballpark-grass','Ballpark'],['basketball-sunset','Basketball sunset'],['neighborhood-court','Neighborhood court'],['star-gold','Gold star'],['star-silver','Silver star'],['star-pink','Pink star'],['star-soft-pink','Soft pink star'],['star-red','Red star'],['star-purple','Purple star'],['star-blue','Blue star'],['star-sky-blue','Sky blue star'],['star-green','Green star']
  ].map(([file,name,art]) => ({file,name,art:!!art}));
  // Ready-made cards in Mama's voice, built from Nelcea's own sayings. No holidays.
  const quickCards = [
    {group:'Encouragement', title:"You've Got This, Baby", message:"Honey, you got all that experience. There's got to be something in there you can do. Your brain already knows what you need. Go on, baby. I believe in you."},
    {group:'Encouragement', title:'Keep Going', message:"We don't fail, we just experience them. Then we look back and decide what to do different. Every day you wake up with new thoughts, so use them."},
    {group:'Appreciation', title:'I Appreciate You', message:"I appreciate you. You good peoples, and I see everything you do. Nobody can be mad at your gratitude, so here's mine."},
    {group:'Appreciation', title:'Thank You, Sistah', message:"Thank you for the heart you pour into everything you do. I know that's right! I appreciate you more than you know."},
    {group:'Proud of You', title:'Let Your Light Shine', message:"Let your light shine, baby! Look what you were able to do. I'm so proud of you, and I'm so thankful."},
    {group:'Proud of You', title:'Celebrate You', message:"Let's get it! You did that. Celebrate you today, because you earned it."},
    {group:'New Beginnings', title:'A Fresh Start', message:"Every day you wake up with new thoughts, so use them. Piece by piece, you're building something beautiful."},
    {group:'New Beginnings', title:'Let It Go', message:"Let it go, baby. Move on. What's ahead of you is better than what's behind you, and I'll be there cheering you on."},
    {group:'Family', title:'Grandma Loves You', message:"Grandma loves you so much, baby. You make my heart so happy. I'll be there for you, always."},
    {group:'Family', title:'Family Is Everything', message:"My brother, my sister, my cousin. Family is everything. I appreciate you, and I'll be there."},
    {group:'Friendship', title:'You Good Peoples', message:"Girl, you know you my sistah. You good peoples, and I appreciate you. I'll be there, always."},
    {group:'Friendship', title:"What's Going On?", message:"What's going on? Talk to me about that. I'm here, and I'll be there."},
    {group:'Thinking of You', title:'Thinking of You', message:"You were on my mind today, baby. I just wanted you to know somebody loves you."},
    {group:"You're Not Alone", title:"You're Not Alone", message:"Loneliness is part of life. But when you're sad, get around people. A walk in the mall, a funny podcast, dancing by yourself breaks the spell. And call me. I'll be there."},
    {group:'Just Because', title:'Just Because', message:"No reason. Just because. I appreciate you, baby. Celebrate you."},
    {group:'Just Because', title:'Stay Humble', message:"Stay humble, keep your energy right, and protect your boundaries. You're doing better than you think."}
  ];
  const readyMade = window.MAMA_READY_CARDS || []; // the list lives in ready-cards.js
  const music = window.MAMA_MUSIC || []; // Inspirational Music, same file
  const suggestions = [
    {name:'Encouragement', words:"Honey, you got all that experience. There's got to be something in there you can do. Your brain already knows what you need. But first, you have to accept that you need it."},
    {name:'Proud of You', words:"Let your light shine, baby! Look what you were able to do. I'm so proud of you, and I'm so thankful."},
    {name:'New Beginnings', words:"We don't fail, we just experience them. Then we look back and decide what to do different. Every day you wake up with new thoughts, so use them."},
    {name:'Just Because', words:"No reason. Just because. I appreciate you, baby. Celebrate you."},
    {name:'Thinking of You', words:"You were on my mind today, baby. When you're feeling low, get around people. A walk in the mall, a funny podcast, dancing by yourself breaks the spell."},
    {name:"You're Not Alone", words:"Loneliness is part of life. But when you're sad, get around people. And call me. I'll be there."},
    {name:'Gratitude', words:"I appreciate you. Nobody can be mad at your gratitude, so here's mine."},
    {name:'Family', words:"I was thinking about my family today, and you came right to my heart. I appreciate you, and I'll be there."},
    {name:'Friendship', words:"What's going on? Talk to me about that. You good peoples, and I'll be there."},
    {name:'Good News', words:"Let your light shine, baby! Look what you were able to do. I'm so thankful, and I'm celebrating you."}
  ];

  /* ---------- Draft ---------- */
  const fresh = () => ({version:3, title:'A note for you', message:'', closing:'Love,', signName:'', style:'lotus', image:null, imageName:'', pictureIndex:-1, art:false, ink:'dark', size:'normal', place:'bottom', wordX:0, wordY:0, mama:false, sound:null, soundName:'', soundKind:'',
    font:'script', color:'', picFit:'fill', picZoom:100, picX:100, picY:50, picBg:'#fbf6ec', volume:100, bright:0, trim:''});
  const fonts = [
    {id:'script', name:'Fancy script', sample:"'Great Vibes',cursive"},
    {id:'classic', name:'Classic', sample:"'Cormorant Garamond',Georgia,serif"},
    {id:'elegant', name:'Elegant', sample:"'Playfair Display',Georgia,serif"},
    {id:'handwritten', name:'Handwritten', sample:"'Dancing Script',cursive"},
    {id:'modern', name:'Simple', sample:"'Nunito',system-ui,sans-serif"}
  ];
  const wordColors = [
    {id:'', name:'Mama picks', hex:'linear-gradient(135deg,#14262f 50%,#fffcf5 50%)'},
    {id:'black', name:'Black', hex:'#151515', tone:'dark'},
    {id:'white', name:'White', hex:'#ffffff', tone:'light'},
    {id:'gold', name:'Gold', hex:'#d6a84a', tone:'light'},
    {id:'blue', name:'Blue', hex:'#123f73', tone:'dark'},
    {id:'red', name:'Deep red', hex:'#7d1128', tone:'dark'}
  ];
  const picBackgrounds = ['#fbf6ec','#ffffff','#111111','#0b2f4a','#d8b46a','#6e1022','#f3d6d2'];
  const picBgNames = ['Cream','White','Black','Deep blue','Gold','Burgundy','Blush'];
  const trims = [
    {id:'', name:'No trim'},
    {id:'gold', name:'Gold line', color:'#c99a45'},
    {id:'gold-double', name:'Double gold', color:'#c99a45'},
    {id:'gold-wide', name:'Wide gold', color:'#c99a45'},
    {id:'white', name:'White line', color:'#ffffff'},
    {id:'white-wide', name:'Wide white', color:'#ffffff'},
    {id:'blue', name:'Deep blue', color:'#0b4057'},
    {id:'burgundy', name:'Burgundy', color:'#6e1022'}
  ];
  let draft = fresh();
  let db = null;
  const MAX_IMAGE = 10 * 1024 * 1024, MAX_SOUND = 15 * 1024 * 1024;
  const say = (id, text) => { const el = $(id); if (el.textContent !== text) el.textContent = text; };

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('mama-said-card-designer', 2);
      const timer = setTimeout(() => reject(Error('timeout')), 5000);
      request.onupgradeneeded = () => {
        const store = request.result;
        if (!store.objectStoreNames.contains('drafts')) store.createObjectStore('drafts');
        if (!store.objectStoreNames.contains('saved')) store.createObjectStore('saved', {keyPath:'id'});
      };
      request.onsuccess = () => { clearTimeout(timer); resolve(request.result); };
      request.onerror = request.onblocked = () => { clearTimeout(timer); reject(Error('unavailable')); };
    });
  }
  const tx = (store, mode, work) => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode); const result = work(t.objectStore(store));
    t.oncomplete = () => resolve(result && 'result' in result ? result.result : undefined);
    t.onerror = t.onabort = () => reject(t.error || Error('failed'));
  });

  // Older drafts (the four-step designer) keep their words, picture, and Mama setting.
  function readStored(value) {
    if (!value || typeof value !== 'object') return null;
    const d = fresh();
    if (typeof value.title === 'string') d.title = value.title.slice(0, 80);
    if (typeof value.message === 'string') d.message = value.message.slice(0, 500);
    if (typeof value.closing === 'string') d.closing = value.closing.slice(0, 40);
    if (typeof value.signName === 'string') d.signName = value.signName.slice(0, 40);
    if (value.image instanceof Blob && value.image.size <= MAX_IMAGE) { d.image = value.image; d.imageName = typeof value.imageName === 'string' ? value.imageName : 'Your picture'; }
    if (typeof value.mama === 'boolean') d.mama = value.version === 3 ? value.mama : false;
    if (value.version === 3) {
      if (styles.some(s => s.id === value.style)) d.style = value.style;
      if (Number.isInteger(value.pictureIndex)) d.pictureIndex = value.pictureIndex;
      d.art = !!value.art && !!d.image;
      if (['dark','light'].includes(value.ink)) d.ink = value.ink;
      if (['small','normal','large'].includes(value.size)) d.size = value.size;
      if (fonts.some(f => f.id === value.font)) d.font = value.font;
      if (wordColors.some(c => c.id === value.color)) d.color = value.color;
      if (['fill','fit'].includes(value.picFit)) d.picFit = value.picFit;
      const num = (v, lo, hi, dflt) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt;
      d.picZoom = num(value.picZoom, 50, 250, 100); d.picX = num(value.picX, 0, 100, 100); d.picY = num(value.picY, 0, 100, 50);
      d.volume = num(value.volume, 10, 100, 100);
      if (picBackgrounds.includes(value.picBg)) d.picBg = value.picBg;
      d.bright = num(value.bright, -50, 50, 0); if (trims.some(t => t.id === value.trim)) d.trim = value.trim;
      if (['left','right','bottom'].includes(value.place)) d.place = value.place;
      d.wordX = num(value.wordX, -100, 100, 0); d.wordY = num(value.wordY, -100, 100, 0);
      if (value.sound instanceof Blob && value.sound.size <= MAX_SOUND) { d.sound = value.sound; d.soundName = String(value.soundName || 'Your sound'); d.soundKind = value.soundKind === 'voice' ? 'voice' : 'music'; }
    } else {
      const map = {ocean:'ocean', turquoise:'ocean', plum:'royal', gold:'gold', champagne:'gold', pearl:'pearl', ivory:'ivory', blush:'pearl', rosewood:'gold'};
      d.style = value.artwork === 'lotus' ? 'lotus' : (map[value.color] || 'lotus');
      d.ink = styles.find(s => s.id === d.style).ink;
    }
    return d;
  }

  /* ---------- Who has the card right now: the person or Mama ---------- */
  // The person always comes first. Touching or typing on the card holds Mama back for a few seconds; "Let me do it" holds her until they ask her back.
  let lastTouch = 0, holding = false, mamaBusy = 0, tellTimer = null, told = null, mamaState = 'idle';
  const mamaTalk = () => { try { if (window.parent !== window && window.parent.MamaTalk) return window.parent.MamaTalk; } catch {} return window.MamaTalk || null; };
  const personHasIt = () => holding || Date.now() - lastTouch < 7000;
  function handsOn() { lastTouch = Date.now(); const m = mamaTalk(); if (m && m.busy) m.busy(); }
  const look = () => ({title: draft.title, message: draft.message, closing: draft.signName ? `${draft.closing} ${draft.signName}` : '', picture: draft.image ? draft.imageName : '', background: draft.image ? '' : draft.style,
    place: [draft.picX, draft.picY, draft.picZoom, draft.picFit].join(), words: [draft.wordX, draft.wordY, draft.place, draft.size, draft.font, draft.color].join(), sound: draft.soundName});
  // After the person changes something, Mama hears what it was, so she works with it and doesn't put it back.
  function personChanged() {
    handsOn(); clearTimeout(tellTimer);
    tellTimer = setTimeout(() => {
      const now = look(), names = {title: 'the title', message: 'the message', closing: 'the signature', picture: 'the picture', background: 'the background', place: 'where the picture sits or its size', words: 'how or where the words look', sound: 'the sound'};
      const what = Object.keys(names).filter(k => !told || told[k] !== now[k]).map(k => names[k]); told = now;
      const m = mamaTalk(); if (!what.length || !m || !m.tell) return;
      m.tell(`The visitor just changed ${what.join(' and ')} on the card by hand. Keep it the way they made it unless they ask you to change it. You do not need to say anything about it. The card now: ${JSON.stringify({title: now.title, message: now.message, signature: now.closing, picture: now.picture, background: now.background})}`);
    }, 1500);
  }

  let saveTimer = null, saving = Promise.resolve();
  function save(auto = false) {
    if (auto === true || mamaBusy) told = look(); else personChanged();
    render();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!db) { say('save-status', 'Your card is on this page only. This browser is not saving drafts.'); return; }
      const snapshot = {...draft};
      saving = saving.then(() => tx('drafts', 'readwrite', s => s.put(snapshot, 'current')))
        .then(() => say('save-status', 'Draft saved in this browser.'))
        .catch(() => say('save-status', 'Your draft could not be saved in this browser. Keep this page open.'));
    }, 250);
  }

  // Pressing Back or Home right after typing must not lose anything. The words are kept the instant the page closes.
  const LAST_WORDS = 'mama-last-words', wordFields = ['title', 'message', 'closing', 'signName'];
  window.addEventListener('pagehide', () => { try { sessionStorage.setItem(LAST_WORDS, JSON.stringify(wordFields.map(f => draft[f] || ''))); } catch {} });
  function lastWords(d) {
    try {
      const kept = JSON.parse(sessionStorage.getItem(LAST_WORDS)); sessionStorage.removeItem(LAST_WORDS);
      if (d && Array.isArray(kept)) { wordFields.forEach((f, i) => { if (typeof kept[i] === 'string') d[f] = kept[i]; }); d = readStored(d) || d; }
    } catch {}
    return d;
  }

  /* ---------- Drawing the card ---------- */
  let imageURL = null, soundURL = null;
  function splitTitle(title) {
    const words = title.trim().split(/\s+/).filter(Boolean);
    if (words.length < 3) return ['', words.join(' ')];
    const cut = Math.floor(words.length / 2);
    return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
  }
  function render() {
    const style = styles.find(s => s.id === draft.style) || styles[0];
    const picture = !!draft.image;
    const [top, script] = splitTitle(draft.title || 'A note for you');
    $('card-top').textContent = top;
    $('card-script').textContent = script;
    $('card-message-text').textContent = draft.message || 'Your message will appear here, right on the card.';
    $('card-message-text').classList.toggle('placeholder', !draft.message);
    // "Love, Nelcea" — shows once she types her name.
    const closing = draft.closing.trim(), name = draft.signName.trim();
    $('card-from').hidden = !name;
    $('card-from').textContent = name ? (closing ? `${/[,.!:;-]$/.test(closing) ? closing : closing + ','} ${name}` : name) : '';
    document.querySelectorAll('.closing-pick').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.closing === draft.closing)));
    card.style.backgroundImage = picture ? `url("${imageURL}")` : style.bg;
    if (picture) {
      // The picture's size and place are written as plain percentages, so the saved card matches the screen.
      const cardRatio = 8 / 7, r = imgRatio || cardRatio;
      const fill = draft.picFit === 'fill';
      const base = fill ? (r > cardRatio ? r / cardRatio * 100 : 100) : (r > cardRatio ? 100 : r / cardRatio * 100);
      card.style.backgroundSize = `${(base * draft.picZoom / 100).toFixed(2)}% auto`;
      card.style.backgroundPosition = `${draft.picX}% ${draft.picY}%`;
      card.style.backgroundColor = draft.picBg;
    } else { card.style.backgroundSize = ''; card.style.backgroundPosition = ''; card.style.backgroundColor = ''; }
    const wc = wordColors.find(c => c.id === draft.color && c.id);
    card.style.setProperty('--wc', wc ? wc.hex : '');
    card.className = ['card', `ink-${draft.ink}`, `size-${draft.size}`, `place-${draft.place}`, `font-${draft.font}`, wc ? `wc wc-${wc.tone}` : '', !picture && style.full ? 'full-style' : '', picture ? 'has-picture' : '', picture && draft.art ? 'art-card' : ''].join(' ').replace(/\s+/g, ' ').trim();
    // Brighter or darker, and the trim. Both are plain layers on the card, so the saved picture and video match the screen.
    $('card-light').style.background = draft.bright ? `rgba(${draft.bright > 0 ? '255,255,255' : '0,0,0'},${(Math.abs(draft.bright) / 100).toFixed(2)})` : 'none';
    const trim = trims.find(t => t.id === draft.trim) || trims[0];
    $('card-trim').hidden = !trim.id; $('card-trim').className = `card-trim ${trim.id ? 'trim-' + trim.id : ''}`; $('card-trim').style.color = trim.color || '';
    $('card-bright').value = draft.bright;
    document.querySelectorAll('.trim-pick').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.trim === draft.trim)));
    document.querySelectorAll('.tune').forEach(li => { const on = !!draft.sound && draft.soundName === `${li.dataset.name}.mp3`; li.classList.toggle('on', on); li.querySelector('.tune-use').textContent = on ? 'On your card' : 'Use this'; });
    $('picture-controls').hidden = !picture; $('picture-quick').hidden = !picture;
    document.querySelectorAll('[data-fit]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fit === draft.picFit)));
    $('pic-zoom').value = draft.picZoom; $('pic-x').value = draft.picX; $('pic-y').value = draft.picY;
    document.querySelectorAll('.pic-bg').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bg === draft.picBg)));
    document.querySelectorAll('.font-choice').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.font === draft.font)));
    document.querySelectorAll('.word-color').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === draft.color)));
    $('sound-volume').value = draft.volume;
    $('card-mama').hidden = !draft.mama;
    $('card-sound-chip').hidden = !draft.sound;
    updateSendHint();
    $('show-mama').checked = draft.mama;
    document.querySelectorAll('.style-tile').forEach(tile => tile.setAttribute('aria-checked', String(!picture && tile.dataset.style === draft.style)));
    document.querySelectorAll('.picture-tile').forEach(tile => tile.setAttribute('aria-pressed', String(picture && Number(tile.dataset.index) === draft.pictureIndex)));
    document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === draft.size)));
    document.querySelectorAll('[data-place]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.place === draft.place)));
    say('title-count', `${draft.title.length}/80`);
    say('message-count', `${draft.message.length}/500`);
    say('image-name', draft.image && draft.pictureIndex < 0 ? draft.imageName : 'No file chosen');
    card.querySelector('.card-words').style.transform = (draft.wordX || draft.wordY) ? `translate(${(draft.wordX * card.clientWidth / 100).toFixed(1)}px, ${(draft.wordY * card.clientWidth / 100).toFixed(1)}px)` : '';
    $('words-reset').hidden = !(draft.wordX || draft.wordY);
    card.setAttribute('aria-label', `Card preview: ${draft.title || 'A note for you'}. ${draft.message}`);
    fitWords();
  }
  // Long messages get a little smaller so every word stays on the card.
  function fitWords() {
    const words = card.querySelector('.card-words'), message = $('card-message-text'), title = $('card-script');
    message.style.fontSize = ''; title.style.fontSize = '';
    const tooBig = () => words.scrollHeight > words.clientHeight + 1 || title.scrollWidth > title.clientWidth + 1;
    // A long title shrinks first (so it is never cut off), then the message.
    let t = parseFloat(getComputedStyle(title).fontSize), tFloor = card.clientWidth * 0.045;
    const titleLong = () => title.scrollWidth > title.clientWidth + 1 || title.getClientRects().length && title.offsetHeight > t * 2.3;
    while ((titleLong() || tooBig()) && t > tFloor) { t -= 0.5; title.style.fontSize = `${t}px`; }
    let size = parseFloat(getComputedStyle(message).fontSize), floor = card.clientWidth * 0.022;
    while (tooBig() && size > floor) { size -= 0.5; message.style.fontSize = `${size}px`; }
  }
  let imageWide = false, imgRatio = 0;
  // When a new photo goes on the card, pick light or dark words to match the picture where the words sit.
  function setImageURL(chooseInk = false) {
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = draft.image ? URL.createObjectURL(draft.image) : null;
    imageWide = false; imgRatio = 0;
    if (imageURL) { const probe = new Image(); const url = imageURL; probe.onload = () => {
      if (url !== imageURL) return;
      imgRatio = probe.naturalWidth / probe.naturalHeight;
      imageWide = imgRatio > 8 / 7;
      if (chooseInk && !draft.art) {
        try {
          const c = document.createElement('canvas'); c.width = 40; c.height = 35; const g = c.getContext('2d');
          g.drawImage(probe, 0, 0, 40, 35);
          const area = draft.place === 'bottom' ? [0, 22, 40, 13] : draft.place === 'right' ? [20, 0, 20, 35] : [0, 0, 20, 35];
          const d = g.getImageData(...area).data; let sum = 0;
          for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
          draft.ink = sum / (d.length / 4) < 0.58 ? 'light' : 'dark'; save(true);
        } catch {}
      }
      render(); }; probe.src = url; }
  }
  function setSound() {
    if (soundURL) URL.revokeObjectURL(soundURL);
    soundURL = draft.sound ? URL.createObjectURL(draft.sound) : null;
    $('sound-box').hidden = !draft.sound;
    $('sound-player').volume = draft.volume / 100;
    if (draft.sound) { $('sound-player').src = soundURL; say('sound-name', `${draft.soundKind === 'voice' ? '🎙 Your voice' : '♪ Your music'}: ${draft.soundName}`); }
    else $('sound-player').removeAttribute('src');
  }
  function populate() {
    $('card-title').value = draft.title;
    $('card-message').value = draft.message;
    $('card-closing').value = draft.closing; $('card-name').value = draft.signName;
    setImageURL(); setSound(); render();
  }

  /* ---------- Controls ---------- */
  $('card-title').addEventListener('input', e => { draft.title = e.target.value; save(); });
  $('card-message').addEventListener('input', e => { draft.message = e.target.value; save(); });
  $('card-closing').addEventListener('input', e => { draft.closing = e.target.value; save(); });
  $('card-name').addEventListener('input', e => { draft.signName = e.target.value; save(); });
  document.querySelectorAll('.closing-pick').forEach(b => b.addEventListener('click', () => { draft.closing = b.dataset.closing; $('card-closing').value = draft.closing; save(); if (!draft.signName) $('card-name').focus(); }));
  $('show-mama').addEventListener('change', e => { draft.mama = e.target.checked; save(); });
  // Step 1: move and size the picture
  // Pictures start in the middle. (Card art with room left for words on one side stays to the right, the way it was drawn.)
  const resetPicture = () => { draft.picFit = 'fill'; draft.picZoom = 100; draft.picX = draft.art ? 100 : 50; draft.picY = 50; };
  document.querySelectorAll('[data-fit]').forEach(b => b.addEventListener('click', () => { draft.picFit = b.dataset.fit; if (draft.picFit === 'fit') { draft.picX = 50; draft.picY = 50; } save(); }));
  [['pic-zoom','picZoom'],['pic-x','picX'],['pic-y','picY']].forEach(([id, key]) => $(id).addEventListener('input', e => { draft[key] = Number(e.target.value); save(); }));
  $('pic-center').addEventListener('click', () => { draft.picZoom = 100; draft.picX = 50; draft.picY = 50; save(); say('card-status', 'Your picture is centered.'); });
  /* Drag the picture with a finger or the mouse. How big it is compared with the card decides how far it can go. */
  const pictureSize = () => {
    const w = card.clientWidth || 1, h = card.clientHeight || 1, r = imgRatio || 8 / 7;
    const W = parseFloat(card.style.backgroundSize) / 100 * w;
    return {w, h, W, H: W / r};
  };
  // A picture that fits the card exactly has nowhere to go, so give it a little room first.
  function makeRoom() {
    const tight = () => { const p = pictureSize(); return Math.abs(p.W - p.w) < p.w * 0.12 || Math.abs(p.H - p.h) < p.h * 0.12; };
    const by = draft.picFit === 'fill' ? 2 : -2;
    while (tight() && draft.picZoom + by <= 250 && draft.picZoom + by >= 50) { draft.picZoom += by; render(); }
  }
  (() => {
    let start = null;
    card.addEventListener('pointerdown', e => {
      if (e.button > 0 || start || !draft.image || !imgRatio || e.target.closest('.card-words, button')) return;
      e.preventDefault();
      start = {x: e.clientX, y: e.clientY, id: e.pointerId, moved: false};
      try { card.setPointerCapture(e.pointerId); } catch {}
      handsOn();
    });
    card.addEventListener('pointermove', e => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        start.moved = true; makeRoom(); start.px = draft.picX; start.py = draft.picY; card.classList.add('moving-picture');
      }
      const p = pictureSize(), keep = n => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
      draft.picX = keep(start.px + dx / (p.w - p.W) * 100); draft.picY = keep(start.py + dy / (p.h - p.H) * 100);
      card.style.backgroundPosition = `${draft.picX}% ${draft.picY}%`;
      handsOn();
    });
    const end = e => { if (!start || e.pointerId !== start.id) return; const moved = start.moved; start = null; card.classList.remove('moving-picture'); if (moved) { save(); say('card-status', 'Picture moved. Tap "Center" to put it back in the middle.'); } };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  })();
  const resize = by => { draft.picZoom = Math.min(250, Math.max(50, draft.picZoom + by)); if (draft.picZoom < 100 && draft.picFit === 'fill' && by < 0) say('card-status', 'The color behind the picture shows around it now. You can change it under "Move and size your picture."'); save(); };
  $('pic-bigger').addEventListener('click', () => resize(10));
  $('pic-smaller').addEventListener('click', () => resize(-10));
  $('pic-center-quick').addEventListener('click', () => $('pic-center').click());

  /* Write right under the card: tap the words, or the Write button. Same words as Step 2. */
  function openWriting(field) {
    $('write-box').hidden = false; $('write-title').value = draft.title; $('write-message').value = draft.message;
    $('write-open').setAttribute('aria-expanded', 'true');
    $(field || 'write-message').focus(); handsOn();
  }
  const closeWriting = () => { $('write-box').hidden = true; $('write-open').setAttribute('aria-expanded', 'false'); };
  $('write-open').addEventListener('click', () => $('write-box').hidden ? openWriting() : closeWriting());
  $('write-done').addEventListener('click', () => { closeWriting(); $('write-open').focus(); });
  [['write-title', 'card-title', 'title'], ['write-message', 'card-message', 'message']].forEach(([id, twin, key]) => $(id).addEventListener('input', e => { draft[key] = e.target.value; $(twin).value = e.target.value; save(); }));

  picBackgrounds.forEach(hex => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch pic-bg'; b.dataset.bg = hex; b.style.background = hex;
    b.setAttribute('aria-label', `Color behind the picture: ${hex}`); b.title = 'Color behind the picture';
    b.addEventListener('click', () => { draft.picBg = hex; if (draft.picFit === 'fill' && draft.picZoom >= 100) draft.picFit = 'fit'; save(); });
    $('pic-bg-row').append(b);
  });
  // Step 2: writing style and word color
  fonts.forEach(f => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'font-choice'; b.dataset.font = f.id;
    b.innerHTML = `<span style="font-family:${f.sample}">Love</span><small>${f.name}</small>`;
    b.addEventListener('click', () => { draft.font = f.id; save(); });
    $('font-row').append(b);
  });
  wordColors.forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch word-color'; b.dataset.color = c.id; b.style.background = c.hex;
    b.setAttribute('aria-label', c.name); b.title = c.name;
    const tag = document.createElement('small'); tag.textContent = c.name;
    const wrap = document.createElement('span'); wrap.className = 'swatch-wrap'; wrap.append(b, tag);
    b.addEventListener('click', () => { draft.color = c.id; save(); });
    $('color-row').append(wrap);
  });
  document.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => { draft.size = b.dataset.size; save(); }));

  // Press and drag the words to move them anywhere on the card. Saved as a share of the card's width, so it matches on every screen.
  (() => {
    const words = card.querySelector('.card-words');
    let start = null;
    words.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      e.preventDefault();
      start = {x: e.clientX, y: e.clientY, wx: draft.wordX, wy: draft.wordY, id: e.pointerId, moved: false, title: !!e.target.closest('.card-top, .card-script')}; handsOn();
      try { words.setPointerCapture(e.pointerId); } catch {}
    });
    words.addEventListener('pointermove', e => {
      if (!start || e.pointerId !== start.id) return;
      if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return;
      start.moved = true; words.classList.add('dragging'); handsOn();
      const w = card.clientWidth || 1;
      let nx = start.wx + (e.clientX - start.x) / w * 100, ny = start.wy + (e.clientY - start.y) / w * 100;
      // Keep the words on the card.
      words.style.transform = '';
      const c = card.getBoundingClientRect(), r = words.getBoundingClientRect();
      const minX = (c.left - r.left) / w * 100, maxX = (c.right - r.right) / w * 100;
      const minY = (c.top - r.top) / w * 100, maxY = (c.bottom - r.bottom) / w * 100;
      nx = Math.min(Math.max(nx, Math.min(minX, 0)), Math.max(maxX, 0));
      ny = Math.min(Math.max(ny, Math.min(minY, 0)), Math.max(maxY, 0));
      draft.wordX = Math.round(nx * 10) / 10; draft.wordY = Math.round(ny * 10) / 10;
      words.style.transform = `translate(${(draft.wordX * w / 100).toFixed(1)}px, ${(draft.wordY * w / 100).toFixed(1)}px)`;
    });
    const end = e => { if (!start || e.pointerId !== start.id) return; const {moved, title} = start; start = null; words.classList.remove('dragging'); if (!moved) { if (e.type === 'pointerup') openWriting(title ? 'write-title' : 'write-message'); return; } render(); save(); say('card-status', 'Words moved. Tap "Put words back" to undo.'); };
    words.addEventListener('pointerup', end); words.addEventListener('pointercancel', end);
    $('words-reset').addEventListener('click', () => { draft.wordX = 0; draft.wordY = 0; render(); save(); });
    window.addEventListener('resize', () => render());
  })();
  document.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => { draft.place = b.dataset.place; draft.wordX = 0; draft.wordY = 0; if (draft.image && !draft.art) setImageURL(true); save(); }));

  $('card-bright').addEventListener('input', e => { draft.bright = Number(e.target.value); save(); });
  $('bright-reset').addEventListener('click', () => { draft.bright = 0; save(); });
  trims.forEach(t => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'trim-pick'; b.dataset.trim = t.id; b.setAttribute('aria-pressed', 'false');
    const box = document.createElement('i'); box.className = t.id ? `trim-sample trim-${t.id}` : 'trim-sample'; box.style.color = t.color || ''; box.append(document.createElement('i'));
    b.append(box, document.createTextNode(t.name)); b.addEventListener('click', () => { draft.trim = t.id; save(); });
    $('trim-row').append(b);
  });

  styles.forEach(style => {
    const tile = document.createElement('button');
    tile.type = 'button'; tile.className = 'style-tile'; tile.dataset.style = style.id;
    tile.setAttribute('role', 'radio'); tile.setAttribute('aria-label', style.name); tile.title = style.name;
    tile.style.backgroundImage = style.bg;
    tile.addEventListener('click', () => { draft.style = style.id; draft.image = null; draft.imageName = ''; draft.pictureIndex = -1; draft.art = false; draft.ink = style.ink; setImageURL(); save(); });
    $('style-tiles').append(tile);
  });

  function pictureButton(picture, index) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'picture-tile'; button.dataset.index = index;
    button.setAttribute('aria-label', `Use the ${picture.name} picture`);
    const img = document.createElement('img'); img.src = `assets/cards/${picture.file}.jpg`; img.alt = ''; img.loading = 'lazy';
    const label = document.createElement('span'); label.textContent = picture.name;
    button.append(img, label);
    button.addEventListener('click', () => usePicture(index));
    return button;
  }
  let pictureVersion = 0;
  async function usePicture(index, quiet = false, auto = false) {
    const picture = cardPictures[(index + cardPictures.length) % cardPictures.length];
    index = cardPictures.indexOf(picture);
    const version = ++pictureVersion;
    try {
      const response = await fetch(`assets/cards/${picture.file}.jpg`);
      if (!response.ok) throw Error('missing');
      const blob = await response.blob();
      if (version !== pictureVersion) return;
      draft.image = new Blob([blob], {type:'image/jpeg'}); draft.imageName = picture.name; draft.pictureIndex = index; draft.art = picture.art; draft.ink = 'dark'; resetPicture();
      setImageURL(true); save(auto);
      if (!quiet) say('card-status', `${picture.name} is on your card.`);
    } catch { if (!quiet) say('card-status', 'That picture could not load. Please try again.'); }
  }
  cardPictures.slice(0, 6).forEach((picture, index) => $('picture-grid').append(pictureButton(picture, index)));
  $('previous-picture').addEventListener('click', () => usePicture(draft.pictureIndex < 0 ? cardPictures.length - 1 : draft.pictureIndex - 1));
  $('next-picture').addEventListener('click', () => usePicture(draft.pictureIndex < 0 ? 0 : draft.pictureIndex + 1));

  $('card-image').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type) || file.size > MAX_IMAGE) { say('card-status', 'Please choose a JPEG, PNG, WebP, or GIF picture of 10 MB or less.'); return; }
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      pictureVersion++;
      draft.image = file; draft.imageName = file.name; draft.pictureIndex = -1; draft.art = false; resetPicture(); draft.picX = 50;
      setImageURL(true); save(); say('card-status', 'Your picture is on your card.');
    } catch { say('card-status', 'That picture could not be read. Please choose another.'); }
    finally { URL.revokeObjectURL(url); }
  });

  /* ---------- Sound: their own music or their own voice ---------- */
  $('card-sound').addEventListener('change', e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const isAudio = file.type.startsWith('audio/') || ['mp3','m4a','aac','wav','ogg','oga','flac','aif','aiff','caf','mp4'].includes(ext);
    if (!isAudio) { say('sound-status', 'That file is not music. Please choose a song file (like .mp3 or .m4a).'); return; }
    if (file.size > MAX_SOUND) { say('sound-status', 'That song is too big. Please choose one that is 15 MB or less.'); return; }
    draft.sound = file; draft.soundName = file.name; draft.soundKind = 'music';
    setSound(); save(); say('sound-status', 'Your music is on your card.');
  });
  (function () {
    const chip = $('card-sound-chip'), player = $('sound-player');
    const label = () => { chip.textContent = player.paused ? '\u25B6 Play sound' : '\u275A\u275A Pause'; };
    chip.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (!player.src) return;
      if (player.paused) player.play().catch(() => {}); else player.pause();
    });
    ['play','pause','ended','emptied'].forEach(ev => player.addEventListener(ev, label));
  })();
  // Inspirational Music: listen first, then put it on any card.
  async function useMusic(tune) {
    const r = await fetch(`assets/music/${tune.file}.mp3`); if (!r.ok) throw Error('music');
    draft.sound = new Blob([await r.arrayBuffer()], {type: 'audio/mpeg'}); draft.soundName = `${tune.name}.mp3`; draft.soundKind = 'music';
    setSound(); save();
  }
  const listen = new Audio(); let listening = null;
  const stopListening = () => { listen.pause(); if (listening) { listening.textContent = '\u25B6 Listen'; listening = null; } };
  listen.addEventListener('ended', stopListening);
  music.forEach(tune => {
    const li = document.createElement('li'); li.className = 'tune'; li.dataset.name = tune.name;
    li.innerHTML = `<span class="tune-name"><strong></strong><small></small></span><button type="button" class="outline tune-play">\u25B6 Listen</button><button type="button" class="primary tune-use">Use this</button>`;
    li.querySelector('strong').textContent = tune.name; li.querySelector('small').textContent = tune.feel;
    const [play, use] = li.querySelectorAll('button');
    play.setAttribute('aria-label', `Listen to ${tune.name}`); 
    play.addEventListener('click', () => { const same = listening === play; stopListening(); if (same) return; $('sound-player').pause(); listen.src = `assets/music/${tune.file}.mp3`; listening = play; play.textContent = '\u275A\u275A Stop'; listen.play().catch(stopListening); });
    use.addEventListener('click', async () => { stopListening(); try { await useMusic(tune); say('sound-status', `${tune.name} is on your card. It plays when you send it.`); } catch { say('sound-status', 'That music could not open just now. Please try again.'); } });
    $('music-list').append(li);
  });

  let recorder = null, recordTimer = null;
  $('record-voice').addEventListener('click', async () => {
    const button = $('record-voice');
    if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
    if (!window.MediaRecorder || !navigator.mediaDevices) { say('sound-status', 'This browser cannot record. Try Chrome or Safari, or upload a sound instead.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      const type = ['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const chunks = [];
      recorder = new MediaRecorder(stream, type ? {mimeType:type} : undefined);
      recorder.ondataavailable = ev => { if (ev.data.size) chunks.push(ev.data); };
      recorder.onstop = () => {
        clearInterval(recordTimer); stream.getTracks().forEach(t => t.stop());
        button.classList.remove('recording'); button.textContent = '● Record My Voice';
        const blob = new Blob(chunks, {type: recorder.mimeType || 'audio/webm'});
        if (!blob.size) { say('sound-status', 'Nothing was recorded. Please try again.'); return; }
        const ext = blob.type.includes('mp4') ? 'm4a' : 'webm';
        draft.sound = blob; draft.soundName = `my-voice.${ext}`; draft.soundKind = 'voice';
        setSound(); save(); say('sound-status', 'Your voice is on your card. Press play to listen.');
      };
      recorder.start();
      let seconds = 0;
      button.classList.add('recording'); button.textContent = '■ Stop Recording';
      say('sound-status', 'Recording… speak from your heart. Tap Stop Recording when you are done.');
      recordTimer = setInterval(() => { seconds++; say('sound-status', `Recording… ${seconds} seconds. Tap Stop Recording when you are done.`); if (seconds >= 120) recorder.stop(); }, 1000);
    } catch { say('sound-status', 'Please allow the microphone to record your voice, then try again.'); }
  });
  $('sound-volume').addEventListener('input', e => { draft.volume = Number(e.target.value); $('sound-player').volume = draft.volume / 100; save(); });
  $('remove-sound').addEventListener('click', () => { draft.sound = null; draft.soundName = ''; draft.soundKind = ''; setSound(); save(); say('sound-status', 'Sound removed.'); });
  const fileName = (suffix = '') => ((draft.title.trim() || 'mama-said-card').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'mama-said-card') + suffix;
  function downloadBlob(blob, name) {
    const link = document.createElement('a'); link.download = name; link.href = URL.createObjectURL(blob);
    document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  }
  const soundFile = () => draft.sound ? new File([draft.sound], `${fileName(draft.soundKind === 'voice' ? '-my-voice' : '-music')}.${(draft.soundName.split('.').pop() || 'mp3').toLowerCase()}`, {type: draft.sound.type || 'audio/mpeg'}) : null;
  $('save-sound').addEventListener('click', () => { const file = soundFile(); if (file) { downloadBlob(file, file.name); say('sound-status', 'Your sound was saved. Look in your Downloads folder.'); } });

  /* ---------- Mama's Suggestions ---------- */
  let chosen = '';
  suggestions.forEach(s => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'suggestion'; button.textContent = s.name; button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => offer(s, button));
    $('suggestion-list').append(button);
  });
  function offer(s, button) {
    const box = $('suggestion-offer');
    // Tapping the same one again closes it.
    if (button && button.getAttribute('aria-pressed') === 'true' && !box.hidden) { box.hidden = true; button.setAttribute('aria-pressed', 'false'); return; }
    chosen = s.words; $('suggestion-words').textContent = s.words; box.hidden = false;
    // Mama's words open right under the button that was tapped.
    if (button) button.after(box);
    document.querySelectorAll('.suggestion').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    box.scrollIntoView({block:'nearest', behavior:'smooth'});
  }
  function addWords(words, where = 'card-status') {
    const next = draft.message + (draft.message ? '\n\n' : '') + words;
    if (next.length > 500) { say(where, 'Your message is full. Shorten it first, then add more.'); return false; }
    draft.message = next; $('card-message').value = next; save(); say(where, 'Added to your card. You can change any word.');
    return true;
  }
  $('add-suggestion').addEventListener('click', () => { if (chosen) addWords(chosen); });
  $('get-inspiration').addEventListener('click', () => {
    const buttons = [...document.querySelectorAll('.suggestion')];
    const pick = Math.floor(Math.random() * suggestions.length);
    offer(suggestions[pick], buttons[pick]);
    $('suggestion-offer').scrollIntoView({block:'nearest', behavior:'smooth'});
  });

  /* ---------- Drawers: Sayings, Occasions, Pictures, My Cards, Search ---------- */
  const drawer = $('drawer');
  let sayings = null, sayingsMeta = [];
  async function loadSayings() {
    if (sayings) return sayings;
    const response = await fetch('sayings.json', {cache:'no-cache'});
    const data = await response.json();
    if (!Array.isArray(data.sayings) || data.sayings.length !== 99) throw Error('incomplete');
    sayings = data.sayings; sayingsMeta = Array.isArray(data.metadata) ? data.metadata : [];
    return sayings;
  }
  function item(html) { const li = document.createElement('li'); li.className = 'drawer-item'; li.innerHTML = html; return li; }
  const esc = text => text.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function sayingItem(text, index) {
    const note = sayingsMeta[index]?.spellingNote;
    const li = item(`<small>Saying ${index + 1}${note ? ` · Note: ${esc(note)}` : ''}</small><p>${esc(text)}</p><button type="button" class="primary">Add to Card</button><span class="status" role="status"></span>`);
    li.querySelector('button').addEventListener('click', () => { const ok = addWords(text, 'card-status'); li.querySelector('.status').textContent = ok ? 'Added to your card.' : 'Your message is full.'; });
    return li;
  }
  function quickItem(q) {
    const li = item(`<small>${esc(q.group)}</small><h3>${esc(q.title)}</h3><p>${esc(q.message)}</p><button type="button" class="primary">Use This Card</button>`);
    li.querySelector('button').addEventListener('click', () => {
      if ((draft.message || (draft.title && draft.title !== 'A note for you')) && !confirm('Use this card? It replaces your title and message. Your picture stays.')) return;
      draft.title = q.title; draft.message = q.message; populate(); save(); closeDrawer(); say('card-status', `"${q.title}" is on your card.`);
    });
    return li;
  }
  function readyItem(c) {
    const src = `assets/ready/${c.file}`;
    const li = item(`<h3>${esc(c.name)}</h3><video class="ready-video" controls playsinline preload="none" poster="${src}-small.jpg" src="${src}.mp4" aria-label="${esc(c.name)}, a moving card with music. ${esc(c.words)}"></video><div class="ready-actions"><button type="button" class="primary wide">Send the Moving Card</button><button type="button" class="outline wide">Send the Still Card</button></div><p class="status" role="status" aria-live="polite"></p>`);
    li.dataset.ready = c.file;
    const video = li.querySelector('video'), buttons = li.querySelectorAll('button'), status = li.querySelector('.status');
    const send = async moving => {
      video.pause(); buttons.forEach(b => { b.disabled = true; }); status.textContent = 'Getting your card ready…';
      try {
        // Watching is for everybody. Sending is for members, once sign-in is on.
        const user = await whoIsHere();
        if (user.ready && !user.member) {
          status.textContent = user.signedIn ? 'Start your free week to send this card. ' : 'Members can send this card. ';
          const a = document.createElement('a'); a.href = user.signedIn ? 'index.html#pricing' : 'signin.html'; a.textContent = user.signedIn ? 'See how to join.' : 'Sign in or start your free week.'; status.append(a); return;
        }
        const r = await fetch(`${src}.${moving ? 'mp4' : 'jpg'}`); if (!r.ok) throw Error('card');
        const blob = new Blob([await r.arrayBuffer()], {type: moving ? 'video/mp4' : 'image/jpeg'});
        status.textContent = ''; closeDrawer(); await showPhoneSave(blob, moving, [], false, `${c.name.replace(/[^A-Za-z0-9]+/g, '-')}-Card`, `${src}.jpg`);
      } catch { status.textContent = 'This card could not open just now. Please try again.'; }
      finally { buttons.forEach(b => { b.disabled = false; }); }
    };
    buttons[0].addEventListener('click', () => send(true)); buttons[1].addEventListener('click', () => send(false));
    return li;
  }
  const views = {
    async sayings(body) {
      body.innerHTML = '<label for="sayings-search">Search Mama\'s Sayings</label><input id="sayings-search" type="search" autocomplete="off"><p class="status" id="sayings-count" role="status"></p><ul class="drawer-list" id="sayings-list"></ul>';
      try {
        await loadSayings();
        const show = () => {
          const q = $('sayings-search').value.toLowerCase();
          const list = $('sayings-list'); list.replaceChildren();
          sayings.forEach((text, i) => { if (`${i + 1} ${text}`.toLowerCase().includes(q)) list.append(sayingItem(text, i)); });
          $('sayings-count').textContent = `${list.children.length} of 99 sayings`;
        };
        $('sayings-search').addEventListener('input', show); show();
      } catch { body.innerHTML = '<p class="empty-note">Mama\'s Sayings could not open just now. Please close and try again.</p>'; }
      return "Mama's Sayings";
    },
    occasions(body) {
      const list = document.createElement('ul'); list.className = 'drawer-list';
      let group = '';
      quickCards.forEach(q => { if (q.group !== group) { group = q.group; const h = document.createElement('li'); h.className = 'drawer-group'; h.textContent = group; list.append(h); } list.append(quickItem(q)); });
      body.replaceChildren(list);
      return 'Occasions';
    },
    'ready-made'(body) {
      const intro = document.createElement('p'); intro.className = 'empty-note'; intro.textContent = 'These cards are already made, with music and video. Pick one and send it.';
      const list = document.createElement('ul'); list.className = 'drawer-list';
      let group = '';
      readyMade.forEach(c => { if (c.group !== group) { group = c.group; const h = document.createElement('li'); h.className = 'drawer-group'; h.textContent = group; list.append(h); } list.append(readyItem(c)); });
      body.replaceChildren(intro, list);
      return 'Ready-Made Cards';
    },
    pictures(body) {
      const grid = document.createElement('div'); grid.className = 'picture-grid';
      cardPictures.forEach((p, i) => { const b = pictureButton(p, i); b.addEventListener('click', closeDrawer); grid.append(b); });
      body.replaceChildren(grid); render();
      return `Card Pictures (${cardPictures.length})`;
    },
    async 'my-cards'(body) {
      const user = await whoIsHere();
      const here = db ? (await tx('saved', 'readonly', s => s.getAll())).sort((a, b) => b.savedAt - a.savedAt) : [];
      const parts = [], note = text => { const p = document.createElement('p'); p.className = 'empty-note'; p.textContent = text; parts.push(p); return p; };
      const list = cards => { const ul = document.createElement('ul'); ul.className = 'drawer-list'; cards.forEach(c => ul.append(c)); parts.push(ul); };
      if (!user.signedIn) {
        if (user.ready) { const p = note('These cards are only on this device. '); const a = document.createElement('a'); a.href = 'signin.html'; a.textContent = 'Sign in to keep them in your account.'; p.append(a); }
        if (!db) note('This browser is not saving cards, so My Cards is empty.');
        else if (!here.length) note('No saved cards yet. Tap "Save to My Cards" under your card to keep it here.');
        else list(here.map(c => savedItem(c, false)));
        body.replaceChildren(...parts); return 'My Cards';
      }
      // Cards made on this device before signing in. Always ask, because the device may be shared.
      if (here.length && user.member) {
        const p = note(`${here.length === 1 ? '1 card is' : `${here.length} cards are`} saved on this device only. If ${here.length === 1 ? "it's" : "they're"} yours, add ${here.length === 1 ? 'it' : 'them'} to your account so you can open ${here.length === 1 ? 'it' : 'them'} anywhere.`);
        const add = document.createElement('button'); add.type = 'button'; add.className = 'primary'; add.id = 'add-device-cards'; add.textContent = here.length === 1 ? 'Add This Card' : 'Add These Cards';
        const status = document.createElement('p'); status.className = 'status'; status.setAttribute('role', 'status');
        add.addEventListener('click', async () => {
          add.disabled = true; let done = 0, trouble = '';
          for (const card of [...here].reverse()) {
            status.textContent = `Adding ${done + 1} of ${here.length}…`;
            try { await MamaAccount.saveCard(card); done++; } catch (e) { trouble = e.message; if (e.status !== 413 && e.status !== 415) break; }
          }
          // Take a card off this device only after the account shows it is safely there.
          try { const safe = new Set((await MamaAccount.cards()).map(c => c.id)); for (const card of here) if (safe.has(card.id)) await tx('saved', 'readwrite', s => s.delete(card.id)); } catch {}
          if (trouble) { add.disabled = false; status.textContent = `${done} of ${here.length} added. ${trouble} The rest are still safe on this device.`; }
          else { const title = await views['my-cards'](body); $('drawer-title').textContent = title; }
        });
        parts.push(add, status);
      }
      try {
        const cards = await MamaAccount.cards();
        if (cards.length) list(cards.map(c => savedItem(c, true)));
        else note(here.length ? 'No cards in your account yet.' : 'No saved cards yet. Tap "Save to My Cards" under your card to keep it here.');
      } catch (e) { note(e.message); }
      if (!parts.some(p => p.tagName === 'UL')) {
        const go = document.createElement('button'); go.type = 'button'; go.className = 'primary'; go.textContent = 'Make a Card'; go.addEventListener('click', closeDrawer); parts.push(go);
      }
      const who = note(`Signed in as ${user.email}. `), out = document.createElement('a'); out.href = 'signin.html'; out.textContent = 'Account / Sign Out'; who.append(out);
      body.replaceChildren(...parts);
      return 'My Cards';
    },
    async search(body, query) {
      const q = query.trim().toLowerCase();
      const list = document.createElement('ul'); list.className = 'drawer-list';
      const heading = text => { const h = document.createElement('li'); h.className = 'drawer-group'; h.textContent = text; list.append(h); };
      const occ = quickCards.filter(c => `${c.group} ${c.title} ${c.message}`.toLowerCase().includes(q));
      if (occ.length) { heading('Occasions'); occ.forEach(c => list.append(quickItem(c))); }
      const pics = cardPictures.map((p, i) => [p, i]).filter(([p]) => p.name.toLowerCase().includes(q));
      if (pics.length) { heading('Pictures'); const grid = document.createElement('li'); grid.className = 'picture-grid'; pics.forEach(([p, i]) => { const b = pictureButton(p, i); b.addEventListener('click', closeDrawer); grid.append(b); }); list.append(grid); }
      try { await loadSayings(); const found = sayings.map((t, i) => [t, i]).filter(([t]) => t.toLowerCase().includes(q)); if (found.length) { heading("Mama's Sayings"); found.forEach(([t, i]) => list.append(sayingItem(t, i))); } } catch {}
      if (!list.children.length) body.innerHTML = '<p class="empty-note">Nothing matched. Try other words, like "family" or "proud".</p>';
      else { body.replaceChildren(list); render(); }
      return `Search: "${query.trim()}"`;
    }
  };
  // Who is signed in right now. If sign-in is off or unreachable, cards stay on this device like always.
  const whoIsHere = () => window.MamaAccount ? MamaAccount.ready : Promise.resolve({ready:false});
  function savedItem(saved, account) {
    const li = item(`<div class="saved-card"><span class="thumb"></span><div><h3>${esc(String(saved.draft.title || 'A note for you'))}</h3><small>Saved ${new Date(saved.savedAt).toLocaleDateString()}</small><div class="actions"><button type="button" class="primary">Save or Send</button><button type="button" class="outline">Open</button><button type="button" class="outline">Delete</button></div></div></div>`);
    const thumb = li.querySelector('.thumb'), [out, open, remove] = li.querySelectorAll('button');
    const picture = blob => { thumb.style.backgroundImage = `url("${URL.createObjectURL(blob)}")`; };
    thumb.style.backgroundImage = (styles.find(s => s.id === saved.draft.style) || styles[0]).bg;
    let image = null;
    if (account && saved.image) { image = MamaAccount.part(saved.id, 'image'); image.then(picture).catch(() => {}); }
    else if (!account && saved.draft.image) picture(saved.draft.image);
    const openCard = async then => {
      open.disabled = out.disabled = true;
      try {
        const full = {...saved.draft};
        if (account && saved.image) full.image = await image.catch(() => MamaAccount.part(saved.id, 'image'));
        if (account && saved.sound) full.sound = await MamaAccount.part(saved.id, 'sound');
        draft = readStored(full) || fresh(); populate(); save(); keptKey = cardKey(draft); closeDrawer(); say('card-status', `"${draft.title}" is open.`); if (then) setTimeout(then, 0);
      } catch { say('card-status', 'This card could not be opened. Please try again.'); open.textContent = 'Try Again'; }
      finally { open.disabled = out.disabled = false; }
    };
    open.addEventListener('click', () => openCard());
    out.addEventListener('click', () => openCard(async () => { for (let i = 0; i < 40 && draft.image && !imgRatio; i++) await new Promise(ok => setTimeout(ok, 50)); $('send-card').click(); }));
    remove.addEventListener('click', async () => {
      if (!confirm('Delete this saved card? This cannot be undone.')) return;
      remove.disabled = true;
      try { if (account) await MamaAccount.deleteCard(saved.id); else await tx('saved', 'readwrite', s => s.delete(saved.id)); li.remove(); }
      catch { remove.disabled = false; remove.textContent = 'Try Again'; }
    });
    return li;
  }
  let lastOpener = null;
  async function openDrawer(name, arg, opener) {
    lastOpener = opener || document.activeElement;
    const body = $('drawer-body'); body.replaceChildren();
    $('drawer-title').textContent = 'Opening…';
    if (!drawer.open) drawer.showModal();
    $('drawer-title').textContent = await views[name](body, arg);
    (body.querySelector('input') || $('close-drawer')).focus();
  }
  function closeDrawer() { if (drawer.open) drawer.close(); }
  drawer.addEventListener('close', () => { drawer.querySelectorAll('video').forEach(v => v.pause()); if (lastOpener && lastOpener.focus) lastOpener.focus(); });
  drawer.addEventListener('click', e => { if (e.target === drawer) closeDrawer(); });
  $('close-drawer').addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.open, null, b)));
  $('search-form').addEventListener('submit', e => { e.preventDefault(); const q = $('site-search').value; if (q.trim()) openDrawer('search', q, $('site-search')); });

  // Puts the card in My Cards: the account for members, this device for everybody else. The same card is never kept twice.
  let keptKey = '', keeping = null;
  const cardKey = d => JSON.stringify({...d, image: d.image ? `${d.image.size} ${d.imageName}` : '', sound: d.sound ? `${d.sound.size} ${d.soundName}` : ''});
  async function keepCard() {
    const key = cardKey(draft), where = $('save-card-status');
    const answer = (saved, note = '') => { where.textContent = note; if (saved) keptKey = key; return {saved, note}; };
    if (key === keptKey) return {saved: true, note: ''};
    const kept = {id: `${Date.now()}`, savedAt: Date.now(), draft: {...draft}};
    let user = {ready: false};
    try {
      user = await whoIsHere();
      if (user.signedIn && user.member) { await MamaAccount.saveCard(kept); return answer(true, 'It is in My Cards. You can open it on any device.'); }
      if (!db) return answer(false, 'This browser is not keeping cards, so save it to your device now.');
      const all = await tx('saved', 'readonly', s => s.getAll());
      if (all.length >= 30) return answer(false, 'My Cards is full (30 cards), so save it to your device now.');
      await tx('saved', 'readwrite', s => s.put(kept)); return answer(true, user.ready ? 'It is in My Cards on this device only.' : 'It is in My Cards.');
    } catch (e) { return answer(false, user.signedIn && e.message ? `It is not in My Cards yet. ${e.message}` : 'It is not in My Cards yet, so save it to your device now.'); }
  }

  /* ---------- Zoom and Fit ---------- */
  function setZoom(on) { document.body.classList.toggle('zoomed', on); $('zoom-card').setAttribute('aria-pressed', String(on)); requestAnimationFrame(fitWords); }
  $('zoom-card').addEventListener('click', () => setZoom(!document.body.classList.contains('zoomed')));
  $('fit-card').addEventListener('click', () => { setZoom(false); $('card-stage').scrollIntoView({block:'center', behavior:'smooth'}); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('zoomed')) setZoom(false); });
  window.addEventListener('resize', () => requestAnimationFrame(fitWords));

  /* ---------- Download (phones get the Save or Send screen) ---------- */
  let pictureLibrary = null;
  const loadPictureLibrary = () => window.html2canvas ? Promise.resolve() : (pictureLibrary ||= new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = 'assets/html2canvas.min.js'; s.onload = resolve; s.onerror = () => { pictureLibrary = null; reject(Error('library')); }; document.head.append(s);
  }));
  const isPhone = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  async function cardPicture() {
    await loadPictureLibrary(); await document.fonts.ready;
    const zoomed = document.body.classList.contains('zoomed');
    if (zoomed) setZoom(false);
    card.classList.add('exporting');
    // The picture maker can't draw moved words, so pin them in place with plain positions while it works.
    const words = card.querySelector('.card-words'), moved = !!words.style.transform;
    if (moved) {
      const c = card.getBoundingClientRect(), r = words.getBoundingClientRect(), b = parseFloat(getComputedStyle(card).borderLeftWidth) || 0;
      words.style.cssText += `;transform:none;inset:auto;margin:0;top:${r.top - c.top - b}px;left:${r.left - c.left - b}px;width:${r.width}px;height:${r.height}px;max-height:none`;
    }
    try {
      // Phones have memory limits, so if a big picture fails, try smaller sizes (and JPEG) before giving up.
      let lastError = null;
      for (const [size, kind] of [[1600, 'image/png'], [1100, 'image/png'], [800, 'image/jpeg']]) {
        try {
          const canvas = await window.html2canvas(card, {scale: size / card.clientWidth, backgroundColor: kind === 'image/jpeg' ? '#ffffff' : null, useCORS: true, logging: false});
          const blob = await new Promise(resolve => canvas.toBlob(resolve, kind, 0.92));
          canvas.width = canvas.height = 0;
          if (blob && blob.size) return blob;
        } catch (e) { lastError = e; }
      }
      throw lastError || Error('no picture');
    } finally { card.classList.remove('exporting'); if (moved) { words.removeAttribute('style'); render(); } if (zoomed) setZoom(true); }
  }
  /* "Your card has been saved": one page, two choices. Save to My Device, or Send. */
  const phoneSave = $('phone-save');
  const isApple = () => /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent);
  const EMAIL = {subject: 'I made this card for you', body: 'I made this card for you with Mama Said.\n\nThe card is attached.'};
  let readyStill = '', mainFile = null, sideFiles = [], phoneURL = null, taken = null;
  const takeFiles = () => { taken = mainFile; downloadBlob(mainFile, mainFile.name); sideFiles.forEach(f => downloadBlob(f, f.name)); };
  async function showPhoneSave(blob, video = false, extras = null, videoFailed = false, readyName = '', still = '') {
    readyStill = still ? new URL(still, location.href).href : '';
    const kept = readyName ? {saved: false, note: ''} : await (keeping || keepCard()); keeping = null;
    const ext = video ? (blob.type.includes('mp4') ? 'mp4' : 'webm') : (blob.type === 'image/jpeg' ? 'jpg' : 'png');
    mainFile = new File([blob], `${readyName || fileName(video ? '-video' : '')}.${ext}`, {type: blob.type || (video ? 'video/mp4' : 'image/png')});
    sideFiles = extras || (video ? [] : [soundFile()].filter(Boolean));
    if (phoneURL) URL.revokeObjectURL(phoneURL);
    phoneURL = URL.createObjectURL(blob);
    $('phone-save-image').hidden = video; $('phone-save-video').hidden = !video;
    if (video) { $('phone-save-video').src = phoneURL; $('phone-save-image').removeAttribute('src'); }
    else { $('phone-save-image').src = phoneURL; $('phone-save-video').removeAttribute('src'); }
    $('phone-save-title').textContent = kept.saved ? 'Your card has been saved.' : 'Your card is ready.';
    $('phone-save-lead').textContent = 'Please save it to your device, or send it.';
    $('phone-save-help').textContent = [videoFailed ? (sideFiles.length ? "This phone couldn't make a video, so your card is a picture, and the sound goes with it when you send it." : "This phone couldn't make a video, so your card is a picture.") : '', kept.note].filter(Boolean).join(' ');
    if (!phoneSave.open) phoneSave.showModal();
    phoneSave.scrollTop = 0;
  }
  const help = text => { $('phone-save-help').textContent = text; $('phone-save-help').scrollIntoView({block: 'nearest'}); };
  const canShare = files => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({files})); } catch { return false; } };
  // Opens the phone's own list (Messages, Mail, Save Image…). Returns 'done', 'closed', or 'no'.
  async function phoneList(files) {
    if (!canShare(files)) return 'no';
    const failed = e => e && e.name === 'AbortError' ? 'closed' : 'no';
    try { await navigator.share({files}); return 'done'; }
    catch (e) {
      if (failed(e) === 'closed') return 'closed';
      // When this page is showing on top of another one, some phones only let the page underneath open the list.
      try { if (window.parent !== window && window.parent.navigator.share) { await window.parent.navigator.share({files}); return 'done'; } } catch (e2) { return failed(e2); }
      return 'no';
    }
  }
  const holdHelp = () => isApple() ? 'Press and hold the picture above, then tap "Save to Photos."' : 'Press and hold the picture above, then tap "Download image."';
  $('save-device').addEventListener('click', async () => {
    const video = !$('phone-save-video').hidden;
    $('phone-save-video').pause();
    // iPhones only put pictures in Photos from the phone's own list. Only the card goes in, because "Save Image" disappears when a sound file is with it.
    if (isPhone() && isApple()) {
      help(video ? 'Tap "Save Video" in the list. It goes to your Photos.' : 'Tap "Save Image" in the list. It goes to your Photos.');
      const how = await phoneList([mainFile]);
      if (how === 'done') help('Done. If you tapped Save, look in your Photos.');
      else if (how === 'closed') help(`Not saved yet. Tap "Save to My Device" again, then "${video ? 'Save Video' : 'Save Image'}."`);
      else if (video) { downloadBlob(mainFile, mainFile.name); help('Your video went to your Files app, in Downloads.'); }
      else help(holdHelp());
      return;
    }
    takeFiles();
    help(isPhone() ? `Saved. Look in your ${video ? 'videos' : 'pictures'} or your Downloads.${video ? '' : ` Not there? ${holdHelp()}`}` : 'Saved. Look in your Downloads folder.');
  });
  $('send-out').addEventListener('click', async () => {
    $('phone-save-video').pause();
    if (isPhone()) {
      const all = [mainFile, ...sideFiles], how = await phoneList(canShare(all) ? all : [mainFile]);
      if (how === 'done') help('Your card is on its way.');
      else if (how === 'closed') help('Not sent yet. Tap "Send" again when you are ready.');
      else help('This phone would not open the send list here. Tap "Save to My Device" first, then send the card from your photos.');
      return;
    }
    // A website can't put a file in an email, so the card is downloaded and the email opens ready for it.
    if (taken !== mainFile) takeFiles();
    const q = `subject=${encodeURIComponent(EMAIL.subject)}&body=${encodeURIComponent(EMAIL.body)}`;
    const mail = document.createElement('a'); mail.href = `mailto:?${q}`; mail.target = '_top'; document.body.append(mail);
    setTimeout(() => { mail.click(); mail.remove(); }, 300);
    help(`Your email is opening. Click the paperclip and pick "${mainFile.name}" from your Downloads folder. `);
    const g = document.createElement('a'); g.href = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(EMAIL.subject)}&body=${encodeURIComponent(EMAIL.body)}`; g.target = '_blank'; g.rel = 'noopener'; g.textContent = 'Email did not open? Use Gmail.';
    $('phone-save-help').append(g);
  });
  const closeSaved = () => { $('phone-save-video').pause(); phoneSave.close(); };
  $('phone-save-done').addEventListener('click', closeSaved);

  /* Print: only the card, by itself, on one sheet. A moving card prints as its picture. */
  async function printCard(source) {
    // When this page is showing on top of another one, phones print the page underneath, so the card is put there.
    let win = window; try { if (window.top.document) win = window.top; } catch {}
    if (typeof win.print !== 'function') throw Error('print');
    const doc = win.document; doc.getElementById('mama-print')?.remove(); doc.getElementById('mama-print-style')?.remove();
    const url = typeof source === 'string' ? source : URL.createObjectURL(source);
    const style = doc.createElement('style'); style.id = 'mama-print-style';
    style.textContent = '#mama-print{display:none}@media print{@page{margin:12mm}html,body{background:#fff!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;overflow:visible!important}body>*:not(#mama-print){display:none!important}#mama-print{display:block!important;text-align:center}#mama-print img{max-width:100%;max-height:90vh;width:auto;height:auto;break-inside:avoid}}';
    const box = doc.createElement('div'); box.id = 'mama-print';
    const img = doc.createElement('img'); img.alt = 'Your card'; img.src = url; box.append(img);
    doc.head.append(style); doc.body.append(box);
    await img.decode();
    win.setTimeout(() => { if (box.isConnected) { box.remove(); style.remove(); } if (typeof source !== 'string') URL.revokeObjectURL(url); }, 120000);
    win.print();
  }
  document.querySelectorAll('[data-print-card]').forEach(b => b.addEventListener('click', async () => {
    const onSaved = phoneSave.contains(b), tell = t => onSaved ? help(t) : say('card-status', t);
    b.disabled = true; $('phone-save-video').pause(); tell('Getting your card ready to print…');
    try {
      await printCard(onSaved && readyStill ? readyStill : onSaved && $('phone-save-video').hidden ? mainFile : await cardPicture());
      tell('');
    } catch { tell('This phone would not open the print page. Save the card to your device, then print it from your photos.'); }
    finally { b.disabled = false; }
  }));
  $('download-card').addEventListener('click', async () => {
    const button = $('download-card'); button.disabled = true; say('card-status', 'Getting your card ready…');
    try {
      const blob = await cardPicture();
      await showPhoneSave(blob); say('card-status', '');
    } catch { say('card-status', 'The download did not work. Please try again.'); }
    finally { button.disabled = false; }
  });

  /* ---------- Mama reads the card (uses ElevenLabs credits, so the same words are kept and reused) ---------- */
  let voiceCache = {text:'', blob:null}, player = null;
  const cardWords = () => [draft.title.trim(), draft.message.trim()].filter(Boolean).join('. ');
  async function getMamaVoice() {
    const text = cardWords();
    if (!draft.message.trim()) throw Error('Write your message first, baby.');
    if (voiceCache.text === text && voiceCache.blob) return voiceCache.blob;
    const response = await fetch('/api/speak', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({text}), signal: AbortSignal.timeout(45000)});
    if (!response.ok) { let m = "Mama couldn't speak just now. Please try again."; try { m = (await response.json()).message || m; } catch {} throw Error(m); }
    const blob = await response.blob(); voiceCache = {text, blob}; updateSendHint(); return blob;
  }
  $('hear-mama').addEventListener('click', async () => {
    const label = $('hear-mama-label');
    if (player && !player.paused) { player.pause(); label.textContent = 'Hear Mama'; say('card-status', ''); return; }
    $('hear-mama').disabled = true; say('card-status', 'Mama is getting ready to read your card…');
    try {
      const blob = await getMamaVoice();
      if (player) URL.revokeObjectURL(player.src);
      player = new Audio(URL.createObjectURL(blob));
      player.addEventListener('ended', () => { label.textContent = 'Hear Mama'; say('card-status', ''); });
      await player.play(); label.textContent = 'Stop'; say('card-status', 'Mama is reading your card.');
    } catch (e) { say('card-status', e.message); }
    finally { $('hear-mama').disabled = false; }
  });
  $('save-mama-voice').addEventListener('click', async () => {
    say('card-status', 'Getting Mama\'s voice ready to save…');
    try { const blob = await getMamaVoice(); downloadBlob(blob, `${fileName('-mama-voice')}.mp3`); say('card-status', "Mama's voice was saved. Look in your Downloads folder."); }
    catch (e) { say('card-status', e.message); }
  });

  /* ---------- Start over, text size, start up ---------- */
  function clearCard(question) {
    if (!confirm(question)) return;
    if (player && !player.paused) player.pause();
    if (phoneSave.open) closeSaved();
    setZoom(false);
    draft = fresh(); populate(); usePicture(0, true); showStep(1);
    say('card-status', 'Your card is clear. Start with a picture.');
    $('card-stage').scrollIntoView({block: 'center', behavior: 'smooth'});
  }
  const CLEARS = 'This takes off your words, picture, and sound. Saved cards in My Cards stay.';
  document.querySelectorAll('[data-clear-card]').forEach(b => b.addEventListener('click', () => clearCard(`Clear this card? ${CLEARS}`)));
  $('start-over').addEventListener('click', () => clearCard(`Start another card? ${CLEARS}`));
  // After a ready-made card, go back to those cards and leave the card they were making alone.
  $('start-another').addEventListener('click', () => { if (readyStill) { closeSaved(); openDrawer('ready-made'); } else clearCard(`Start another card? ${CLEARS}`); });
  const sizeKey = 'mama-said-interface-text-size';
  const applySize = v => { const s = ['normal','large','extra-large'].includes(v) ? v : 'normal'; document.documentElement.dataset.textSize = s; $('interface-text-size').value = s; requestAnimationFrame(fitWords); };
  try { applySize(localStorage.getItem(sizeKey)); } catch { applySize('normal'); }
  $('interface-text-size').addEventListener('change', e => { applySize(e.target.value); try { localStorage.setItem(sizeKey, e.target.value); } catch {} });
  window.addEventListener('beforeunload', e => { if (recorder && recorder.state === 'recording') { e.preventDefault(); e.returnValue = ''; } });

  (async () => {
    let restored = null;
    try { db = await openDatabase(); restored = readStored(await tx('drafts', 'readonly', s => s.get('current'))); }
    catch { db = null; say('save-status', 'This browser is not saving drafts. Your card stays on this page.'); }
    restored = lastWords(restored);
    if (restored) { draft = restored; populate(); save(true); }
    else { populate(); await usePicture(0, true, true); } // First visit: the lotus grandma, like the design picture.
    document.fonts.ready.then(fitWords);
    // Fresh from signing in: show the saved cards, but only if there are some. "Open My Cards" always shows them.
    const cards = new URLSearchParams(location.search).get('cards');
    if (cards) {
      history.replaceState(null, '', 'designer.html');
      let any = cards === 'show';
      if (!any) try { any = (db && (await tx('saved', 'readonly', s => s.count())) > 0) || (await MamaAccount.cards()).length > 0; } catch {}
      if (any) openDrawer('my-cards', null, document.querySelector('[data-open="my-cards"]'));
      else say('card-status', "You're signed in. Let's make your first card.");
    }
  })();

  /* ---------- Video card: the card picture plus the card's sound (and Mama's voice if she already read it) ---------- */
  const VIDEO_MAX = 60;
  function videoType() {
    if (!window.MediaRecorder) return null;
    return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']
      .find(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }) || null;
  }
  function mamaReady() { return !!(voiceCache.blob && voiceCache.text === cardWords() && cardWords()); }
  function updateSendHint() {
    const hint = $('send-hint'); if (!hint) return;
    const music = !!draft.sound; let mama = false; try { mama = mamaReady(); } catch {}
    hint.textContent = music && mama ? "Sends a video with your music and Mama's voice."
      : music ? (window.MAMA_VOICE_ON ? "Sends a video with your music. Tap Hear Mama first to add her voice." : 'Sends a video with your music.')
      : mama ? "Sends a video with Mama's voice."
      : (window.MAMA_VOICE_ON ? 'Sends your card as a picture. Add music or tap Hear Mama to send a video.' : 'Sends your card as a picture. Add music to send a video.');
  }
  async function makeVideo(button) {
    const type = videoType();
    const canvasOK = !!HTMLCanvasElement.prototype.captureStream;
    if (!type || !canvasOK) return sendPicture(button, true);
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const audio = new Ctx(); // made right on the tap so phones allow sound
    button.disabled = true; say('card-status', 'Getting your video card ready…');
    let timer = null, drawTimer = null, cleanup = () => {}, failed = false;
    try {
      await Promise.race([audio.resume(), new Promise(ok => setTimeout(ok, 2500))]);
      if (audio.state !== 'running') throw Error('sound');
      const music = draft.sound ? await audio.decodeAudioData(await draft.sound.arrayBuffer()) : null;
      const textNow = cardWords();
      const mama = (voiceCache.blob && voiceCache.text === textNow) ? await audio.decodeAudioData(await voiceCache.blob.arrayBuffer()).catch(() => null) : null;
      if (!music && !mama) throw Error('nothing');
      const seconds = Math.min(VIDEO_MAX, Math.max(music ? music.duration : 0, mama ? mama.duration + 1.5 : 0));
      const pic = await cardPicture();
      const img = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = URL.createObjectURL(pic); });
      const width = 1080, height = Math.round(width * img.height / img.width / 2) * 2;
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      canvas.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
      document.body.appendChild(canvas); cleanup = () => canvas.remove();
      const c2 = canvas.getContext('2d');
      const draw = () => c2.drawImage(img, 0, 0, width, height);
      draw(); drawTimer = setInterval(draw, 100);
      const out = audio.createMediaStreamDestination();
      const vol = draft.volume / 100;
      const musicGain = audio.createGain(); musicGain.gain.value = vol;
      let m = null; if (music) { m = audio.createBufferSource(); m.buffer = music; m.connect(musicGain).connect(out); }
      const end = audio.currentTime + 0.3 + seconds;
      musicGain.gain.setValueAtTime(vol, end - 1.5); musicGain.gain.linearRampToValueAtTime(0, end);
      let v = null;
      if (mama) {
        musicGain.gain.setValueAtTime(0.35 * vol, audio.currentTime + 0.3);
        musicGain.gain.setValueAtTime(0.35 * vol, audio.currentTime + 0.3 + mama.duration);
        musicGain.gain.linearRampToValueAtTime(vol, audio.currentTime + 0.3 + mama.duration + 1);
        musicGain.gain.setValueAtTime(vol, end - 1.5); musicGain.gain.linearRampToValueAtTime(0, end);
        v = audio.createBufferSource(); v.buffer = mama; v.connect(out);
      }
      const stream = new MediaStream([...canvas.captureStream(10).getVideoTracks(), ...out.stream.getAudioTracks()]);
      const rec = new MediaRecorder(stream, {mimeType: type, videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000});
      const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const done = new Promise(resolve => { rec.onstop = resolve; });
      rec.start(1000);
      const t0 = audio.currentTime + 0.3; if (m) m.start(t0, 0, seconds); if (v) v.start(t0);
      let left = Math.ceil(seconds);
      say('card-status', `Making your video card… ${left} seconds left. Please keep this page open.`);
      timer = setInterval(() => { left = Math.max(0, left - 1); say('card-status', `Making your video card… ${left} seconds left. Please keep this page open.`); }, 1000);
      await new Promise(resolve => setTimeout(resolve, (seconds + 0.6) * 1000));
      try { rec.requestData(); } catch {}
      rec.stop(); await done;
      const blob = new Blob(chunks, {type: type.split(';')[0]});
      if (!blob.size) throw Error('empty');
      await showPhoneSave(blob, true); say('card-status', '');
    } catch (e) {
      failed = true;
    } finally {
      clearInterval(timer); clearInterval(drawTimer); cleanup(); audio.close().catch(() => {}); button.disabled = false;
    }
    if (failed) return sendPicture(button, true);
  }
  // Picture card. If a video could not be made on this phone, the picture is sent with the music and Mama's voice as extra files.
  async function sendPicture(button, videoFailed = false) {
    button.disabled = true; say('card-status', 'Getting your card ready…');
    try {
      const blob = await cardPicture();
      const extras = [];
      if (videoFailed) {
        const music = soundFile(); if (music) extras.push(music);
        if (mamaReady()) extras.push(new File([voiceCache.blob], `${fileName('-mama-voice')}.mp3`, {type: voiceCache.blob.type || 'audio/mpeg'}));
      }
      await showPhoneSave(blob, false, extras, videoFailed); say('card-status', '');
    } catch { say('card-status', 'Something went wrong making your card. Please tap Send My Card again.'); }
    finally { button.disabled = false; }
  }
  // Both buttons do the same thing: keep the card in My Cards, get it ready, then show the two choices.
  const finishCard = button => { keeping = keepCard(); return draft.sound || mamaReady() ? makeVideo(button) : sendPicture(button); };
  ['send-card', 'save-to-my-cards'].forEach(id => $(id).addEventListener('click', () => finishCard($(id))));
  updateSendHint();

  /* ---------- Speak My Message: the phone/computer's own speech-to-text (free, no ElevenLabs credits) ---------- */
  (function () {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = $('speak-message'), box = $('card-message');
    if (!Rec || !btn) return;
    btn.hidden = false;
    let rec = null, listening = false, base = '';
    const stop = () => { listening = false; btn.classList.remove('listening'); btn.textContent = '🎤 Speak My Message'; };
    btn.addEventListener('click', () => {
      if (listening && rec) { rec.stop(); return; }
      rec = new Rec(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
      base = box.value.trim(); let finals = '';
      rec.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) finals += (finals ? ' ' : '') + t.trim(); else interim += t;
        }
        let text = [base, finals, interim.trim()].filter(Boolean).join(' ');
        text = text.charAt(0).toUpperCase() + text.slice(1);
        box.value = text.slice(0, 500);
        box.dispatchEvent(new Event('input', {bubbles:true}));
      };
      rec.onerror = e => { say('speak-status', e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Please allow the microphone, then tap the button again.' : (e.error === 'no-speech' ? "I didn't hear anything. Tap and try again." : 'Listening stopped. Tap to try again.')); stop(); };
      rec.onend = () => { if (listening) say('speak-status', 'Done. You can change any word.'); stop(); };
      try { rec.start(); listening = true; btn.classList.add('listening'); btn.textContent = '■ Stop'; say('speak-status', 'Listening… talk now, then tap Stop.'); }
      catch { say('speak-status', 'Listening did not start. Please try again.'); stop(); }
    });
  })();

  /* ---------- In-app browsers (Google app, Facebook, Instagram…) often cannot save files: ask to open in Safari/Chrome ---------- */
  (function () {
    const ua = navigator.userAgent;
    if (!/GSA\/|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|musical_ly|TikTok|Pinterest|LinkedInApp|Twitter|MicroMessenger/i.test(ua)) return;
    const b = $('inapp-banner'); if (!b) return; b.hidden = false;
    $('inapp-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('https://www.mamasaidapp.com/designer.html'); $('inapp-copy').textContent = 'Copied! Paste it in Safari'; }
      catch { $('inapp-copy').textContent = 'www.mamasaidapp.com'; }
    });
  })();

  /* ---------- Four easy steps: Picture, Words, Sound, Send. The card stays in view the whole time. ---------- */
  const stepNames = ['Picture', 'Words', 'Sound', 'Send'];
  let step = 1;
  document.querySelectorAll('a[href="#suggestions-title"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); showStep(2, false); requestAnimationFrame(() => $('suggestions-title').scrollIntoView({block:'start', behavior:'smooth'})); }));
  function showStep(n, scroll = true) {
    step = Math.min(4, Math.max(1, n));
    document.querySelectorAll('.step').forEach(el => { el.hidden = Number(el.dataset.step) !== step; });
    // Mama's Sayings and Suggestions only show on the Words step.
    document.body.dataset.step = String(step);
    document.querySelectorAll('[data-goto]').forEach(b => {
      const k = Number(b.dataset.goto);
      b.setAttribute('aria-current', k === step ? 'step' : 'false');
      b.classList.toggle('done', k < step);
    });
    $('step-back').hidden = step === 1;
    $('step-next').hidden = step === 4;
    if (step < 4) $('step-next').textContent = `Next: ${stepNames[step]} ›`;
    $('step-back').textContent = step > 1 ? `‹ Back: ${stepNames[step - 2]}` : '‹ Back';
    try { sessionStorage.setItem('mama-said-step', String(step)); } catch {}
    if (scroll) {
      const phone = window.matchMedia('(max-width: 899px)').matches;
      (phone ? $('card-stage') : document.querySelector('.design-panel')).scrollIntoView({block:'start', behavior:'smooth'});
    }
    requestAnimationFrame(fitWords);
  }
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => showStep(Number(b.dataset.goto))));
  $('step-next').addEventListener('click', () => showStep(step + 1));
  $('step-back').addEventListener('click', () => showStep(step - 1));
  $('step-hear-mama').addEventListener('click', () => $('hear-mama').click());
  { let start = 1; try { start = Number(sessionStorage.getItem('mama-said-step')) || 1; } catch {} showStep(start, false); }

  /* ---------- Mama's hands: lets Mama (the voice agent) change the card while she talks ---------- */
  // mama-talk.js calls these when the ElevenLabs agent uses one of its five card tools.
  const plain = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const findBy = (list, wanted, ...keys) => {
    const w = plain(wanted);
    if (!w) return null;
    return list.find(x => keys.some(k => plain(x[k]) === w))
      || list.find(x => keys.some(k => plain(x[k]).includes(w) || w.includes(plain(x[k]))));
  };
  // The parts of the card page Mama can open for someone.
  const sectionNames = {
    'ready-made': ['Ready-Made Cards', 'These are finished cards with music and video. They press play to watch one, then tap "Send the Moving Card" or "Send the Still Card."'],
    inspiration: ['Inspiration', "These are Mama's Suggestions, ideas for words. They tap one, then tap Add to my card."],
    occasions: ['Occasions', 'These are cards with the words already written. They tap Use This Card.'],
    sayings: ["Mama's Sayings", 'These are the 99 sayings. They tap Add to Card.'],
    pictures: ['Card Pictures', 'These are all the pictures. They tap one to put it on the card.'],
    music: ['Inspirational Music', 'These are short pieces of music for any card. They tap Listen, then tap Use this. Or you can put one on for them with edit_card.'],
    'my-cards': ['My Cards', 'These are the cards they saved.']
  };
  const mamaCard = {
    async openSection(wanted, cardName) {
      const w = plain(wanted);
      let key = Object.keys(sectionNames).find(k => plain(k) === w || plain(sectionNames[k][0]) === w);
      if (!key && /ready|pre ?made|already made|finished/.test(w)) key = 'ready-made';
      if (!key) key = Object.keys(sectionNames).find(k => w && (plain(sectionNames[k][0]).includes(w) || w.includes(plain(k))));
      if (!key) return {ok: false, result: `No section called "${wanted}". Sections: ${Object.values(sectionNames).map(x => x[0]).join(', ')}.`};
      if (key === 'inspiration') { closeDrawer(); $('suggestions-title').scrollIntoView({block: 'center', behavior: 'smooth'}); return {ok: true, result: `${sectionNames[key][0]} is on the screen. ${sectionNames[key][1]} Ideas: ${suggestions.map(x => x.name).join(', ')}.`}; }
      if (key === 'music') { closeDrawer(); showStep(3); $('music-title').scrollIntoView({block: 'center', behavior: 'smooth'}); return {ok: true, result: `${sectionNames[key][0]} is on the screen. ${sectionNames[key][1]} Music: ${music.map(m => `${m.name} (${m.feel})`).join(', ')}.`}; }
      await openDrawer(key, null, document.querySelector(`[data-open="${key}"]`));
      let extra = '';
      if (key === 'ready-made') {
        extra = ` Cards here: ${readyMade.map(c => `${c.name} (${c.group})`).join(', ')}.`;
        const one = cardName && findBy(readyMade, cardName, 'name');
        if (one) { const el = document.querySelector(`[data-ready="${one.file}"]`); if (el) el.scrollIntoView({block: 'start', behavior: 'smooth'}); extra += ` ${one.name} is showing.`; }
      }
      return {ok: true, result: `${sectionNames[key][0]} is open. ${sectionNames[key][1]}${extra}`};
    },
    options() {
      return {
        backgrounds: styles.map(s => s.name),
        pictures: cardPictures.map(p => p.name),
        readyMadeCards: readyMade.map(c => ({name: c.name, group: c.group, words: c.words})),
        inspiration: suggestions.map(x => x.name),
        inspirationalMusic: music.map(m => ({name: m.name, feel: m.feel})),
        fonts: fonts.map(f => f.name), wordColors: wordColors.map(c => c.name), trims: trims.map(t => t.name), colorsBehindPicture: picBgNames,
        occasions: [...new Set(quickCards.map(q => q.group))],
        sections: Object.keys(sectionNames).map(k => sectionNames[k][0]),
        steps: stepNames,
        currentStep: stepNames[step - 1],
        card: {title: draft.title, message: draft.message, background: draft.image ? '' : (styles.find(s => s.id === draft.style) || {}).name, picture: draft.image ? draft.imageName : '',
          signed: draft.signName ? `${draft.closing} ${draft.signName}` : '', font: (fonts.find(f => f.id === draft.font) || {}).name, wordSize: draft.size === 'normal' ? 'medium' : draft.size, wordColor: (wordColors.find(c => c.id === draft.color) || {}).name,
          trim: (trims.find(t => t.id === draft.trim) || {}).name, brightness: draft.bright, music: draft.sound ? draft.soundName.replace(/\.mp3$/, '') : ''}
      };
    },
    setStyle(wanted) {
      closeDrawer(); // so the card is in view
      const style = findBy(styles, wanted, 'name', 'id');
      if (!style) return {ok: false, result: `No background called "${wanted}". Choices: ${styles.map(s => s.name).join(', ')}.`};
      showStep(1);
      draft.style = style.id; draft.image = null; draft.imageName = ''; draft.pictureIndex = -1; draft.art = false; draft.ink = style.ink;
      setImageURL(); save(); say('card-status', `${style.name} is on your card.`);
      return {ok: true, result: `The ${style.name} background is now on the card.`};
    },
    async setPicture(wanted) {
      closeDrawer(); // so the card is in view
      const picture = findBy(cardPictures, wanted, 'name', 'file');
      if (!picture) return {ok: false, result: `No picture called "${wanted}". Use get_card_options for the list of picture names.`};
      showStep(1);
      await usePicture(cardPictures.indexOf(picture));
      return {ok: draft.imageName === picture.name, result: draft.imageName === picture.name ? `The ${picture.name} picture is now on the card.` : 'That picture could not load. Ask the customer to try another.'};
    },
    setMessage(message, title) {
      closeDrawer(); // so the card is in view
      const words = String(message || '').trim().slice(0, 500), heading = String(title || '').trim().slice(0, 80);
      if (!words && !heading) return {ok: false, result: 'Nothing to write. Ask the customer what they want the card to say.'};
      showStep(2);
      if (heading) { draft.title = heading; $('card-title').value = heading; }
      // A title-only request keeps the message already on the card.
      if (words && !(heading && words === draft.message)) { draft.message = words; $('card-message').value = words; }
      save(); say('card-status', words ? 'Mama wrote your message on the card.' : 'Mama put your title on the card.');
      return {ok: true, result: `The card's title is "${draft.title || '(none)'}" and its message is "${draft.message || '(none yet)'}".`};
    },
    // Everything a person can change by hand, Mama can change too. She sends only what they asked for.
    async editCard(p) {
      closeDrawer();
      const done = [], no = [];
      const pick = (list, wanted, what, use) => { const x = findBy(list, wanted, 'name', 'id'); if (x) { use(x); done.push(`${what}: ${x.name}`); } else no.push(`no ${what} called "${wanted}" (choices: ${list.map(i => i.name).join(', ')})`); };
      const has = k => p[k] !== undefined && p[k] !== null && String(p[k]).trim() !== '';
      if (has('font')) pick(fonts, p.font, 'writing style', f => { draft.font = f.id; });
      if (has('word_color')) pick(wordColors, p.word_color, 'word color', c => { draft.color = c.id; });
      if (has('word_size')) {
        const order = ['small', 'normal', 'large'], w = plain(p.word_size), now = order.indexOf(draft.size);
        const n = /big|up|larger/.test(w) ? now + 1 : /smaller|down/.test(w) ? now - 1 : /medium|normal|regular/.test(w) ? 1 : /small/.test(w) ? 0 : /large/.test(w) ? 2 : now;
        if (n > 2) no.push('the words are already as big as they go'); else if (n < 0) no.push('the words are already as small as they go');
        else { draft.size = order[n]; done.push(`word size: ${['small', 'medium', 'large'][n]}`); }
      }
      if (has('words_place')) { const w = plain(p.words_place), place = ['left', 'right', 'bottom'].find(x => w.includes(x)); if (place) { draft.place = place; draft.wordX = 0; draft.wordY = 0; done.push(`words: ${place}`); if (draft.image && !draft.art) setImageURL(true); } else no.push('words can go left, right or bottom'); }
      if (has('sign_name')) { draft.signName = String(p.sign_name).trim().slice(0, 40); $('card-name').value = draft.signName; done.push(`signed: ${draft.signName}`); }
      if (has('closing')) { draft.closing = String(p.closing).trim().slice(0, 40); $('card-closing').value = draft.closing; done.push(`closing: ${draft.closing}`); }
      if (has('picture')) {
        const w = plain(p.picture);
        if (!draft.image) no.push('there is no picture on the card yet, only a background');
        else {
          const nudge = (key, by) => { makeRoom(); const z = pictureSize(), over = key === 'picX' ? z.W > z.w : z.H > z.h; draft[key] = Math.min(100, Math.max(0, draft[key] + (over ? -by : by))); };
          let did = true;
          if (/center|middle/.test(w)) { draft.picZoom = 100; draft.picX = 50; draft.picY = 50; }
          else if (/big|closer|zoom in/.test(w)) draft.picZoom = Math.min(250, draft.picZoom + 15);
          else if (/small|zoom out/.test(w)) draft.picZoom = Math.max(50, draft.picZoom - 15);
          else if (/left/.test(w)) nudge('picX', -20); else if (/right/.test(w)) nudge('picX', 20);
          else if (/up/.test(w)) nudge('picY', -20); else if (/down/.test(w)) nudge('picY', 20);
          else if (/fill/.test(w)) { draft.picFit = 'fill'; draft.picZoom = 100; }
          else if (/fit|whole/.test(w)) { draft.picFit = 'fit'; draft.picZoom = 100; draft.picX = 50; draft.picY = 50; }
          else did = false;
          if (did) done.push(`picture: ${w}`); else no.push('picture can be center, bigger, smaller, left, right, up, down, fill the card, or show the whole picture');
        }
      }
      if (has('behind_color')) pick(picBackgrounds.map((b, i) => ({id: b, name: picBgNames[i]})), p.behind_color, 'color behind the picture', b => { draft.picBg = b.id; });
      if (has('brightness')) { const w = plain(p.brightness); draft.bright = /normal|reset|regular|original/.test(w) ? 0 : Math.min(50, Math.max(-50, draft.bright + (/dark|dim/.test(w) ? -12 : 12))); done.push(draft.bright ? `brightness: ${draft.bright > 0 ? 'brighter' : 'darker'} (${draft.bright})` : 'brightness: normal'); }
      if (has('trim')) { if (/^(no|none|remove|off)/.test(plain(p.trim))) { draft.trim = ''; done.push('trim: taken off'); } else pick(trims.slice(1), p.trim, 'trim', t => { draft.trim = t.id; }); }
      if (has('music')) {
        if (/^(no|none|remove|off|stop)/.test(plain(p.music))) { $('remove-sound').click(); done.push('music: taken off'); }
        else { const tune = findBy(music, p.music, 'name', 'file'); if (tune) { try { await useMusic(tune); done.push(`music: ${tune.name}`); } catch { no.push('the music could not open'); } } else no.push(`no music called "${p.music}" (choices: ${music.map(m => m.name).join(', ')})`); }
      }
      if (has('mama_picture')) { draft.mama = !/^(no|off|remove|false|take)/.test(plain(p.mama_picture)); done.push(draft.mama ? "Mama's picture: on the card" : "Mama's picture: taken off"); }
      if (!done.length && !no.length) return {ok: false, result: 'Nothing was asked for. Say what to change.'};
      render(); save();
      $('card-stage').scrollIntoView({block: 'nearest', behavior: 'smooth'});
      if (done.length) say('card-status', `Mama changed your card. ${done.join('. ')}.`);
      return {ok: done.length > 0, result: `${done.length ? `Changed: ${done.join('; ')}.` : 'Nothing changed.'}${no.length ? ` Could not do: ${no.join('; ')}.` : ''}`};
    },
    // Saves the card and brings up the page with Save to My Device and Send. The last tap belongs to the person: phones and computers require it.
    async finishCard() {
      closeDrawer();
      if (phoneSave.open) return {ok: true, result: 'The saved page is already on the screen. They tap Save to My Device or Send.'};
      if ($('send-card').disabled) return {ok: true, result: 'The card is still being made. The saved page comes up by itself.'};
      showStep(4);
      const moving = !!(draft.sound || mamaReady());
      if (moving && navigator.userActivation && !navigator.userActivation.hasBeenActive && window.parent === window) return {ok: false, result: 'Ask them to tap Send My Card. The card has music, so it needs their tap to start.'};
      finishCard($('send-card'));
      return {ok: true, result: moving ? 'The card has sound, so it is being made into a video card. It takes about as long as the music plays. They keep the page open. Then a page comes up that says the card is saved, and they tap Send to pick who gets it, or Save to My Device.' : 'The card is being saved. In a moment a page comes up that says so, and they tap Send to pick who gets it, or Save to My Device.'};
    },
    goToStep(name) {
      closeDrawer(); // so the card is in view
      const n = stepNames.findIndex(s => plain(s) === plain(name)) + 1;
      if (!n) return {ok: false, result: `No step called "${name}". Steps: ${stepNames.join(', ')}.`};
      showStep(n);
      const help = {
        Picture: 'Here they can pick a background color, choose one of Mama\'s pictures, or upload their own photo.',
        Words: 'Here they can type a title and message, or tap one of Mama\'s Sayings.',
        Sound: 'Here they can pick Inspirational Music, add their own music or record their own voice, or have Mama read the card.',
        Send: 'Here they tap Send My Card. The card is saved in My Cards, then a page comes up with two choices: Save to My Device, or Send.'
      };
      return {ok: true, result: `The ${stepNames[n - 1]} step is open. ${help[stepNames[n - 1]]}`};
    }
  };
  const HANDS_OFF = 'The visitor is working on the card with their own hands right now, so nothing was changed. Do not try again yet. Let them work, and stay quiet until they talk to you.';
  const HELD = 'The visitor tapped "Let me do it," so nothing was changed. They want to work on the card themselves. If they ask you to make a change, tell them to tap "Mama, help me" under the card first.';
  window.MamaCard = {options: mamaCard.options};
  ['openSection', 'setStyle', 'setPicture', 'setMessage', 'editCard', 'finishCard', 'goToStep'].forEach(name => {
    window.MamaCard[name] = async (...given) => {
      if (personHasIt()) return {ok: false, result: holding ? HELD : HANDS_OFF};
      mamaBusy++;
      try { const answer = await mamaCard[name](...given); if (!$('write-box').hidden) { $('write-title').value = draft.title; $('write-message').value = draft.message; } return answer; }
      finally { mamaBusy--; }
    };
  });
  // While Mama is talking, one button under the card switches who is doing the work.
  function showHold() {
    const live = mamaState === 'listening' || mamaState === 'speaking';
    if (!live) holding = false;
    $('take-over').hidden = !live; $('take-over').setAttribute('aria-pressed', String(holding));
    $('take-over').textContent = holding ? '💛 Mama, help me' : '✋ Let me do it';
  }
  $('take-over').addEventListener('click', () => {
    holding = !holding; const m = mamaTalk();
    if (holding) { if (m) { m.hush(); m.tell('The visitor tapped "Let me do it." They are working on the card by hand. Stop, do not change the card, and stay quiet until they talk to you.'); } say('card-status', "It's all yours. Mama is still here if you want to talk."); }
    else { lastTouch = 0; if (m) m.tell(`The visitor tapped "Mama, help me." You can change the card again when they ask. The card now: ${JSON.stringify(mamaCard.options().card)}`); say('card-status', 'Mama can help with the card again. Tell her what you want.'); }
    showHold();
  });
  window.addEventListener('mama-state', e => { mamaState = e.detail; showHold(); });
  document.querySelector('.design-panel').addEventListener('input', e => { if (e.isTrusted) handsOn(); });
})();
