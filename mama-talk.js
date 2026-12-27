// Talk with Mama: tap Mama's face to start a voice conversation, tap again to say goodbye.
// Replaces the ElevenLabs corner box. A consent notice must be accepted first; the talking library only loads after that.
(function () {
  'use strict';
  var AGENT_ID = window.MAMA_AGENT_ID;
  var LIBRARY = 'https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.27.0/dist/lib.iife.js';
  var WORDS = {
    idle: "Tap Mama's face to talk with her",
    connecting: 'Mama is coming to the phone…',
    listening: "Mama is listening. Tap her face to say goodbye.",
    speaking: 'Mama is talking…',
    goodbye: 'Goodbye for now, baby. Tap her face anytime.',
    mic: 'Mama needs your microphone. Tap Allow, then tap her face again.',
    error: "Mama couldn't come to the phone just now. Please try again.",
    declined: "That's alright, baby. Tap Mama's face if you change your mind."
  };
  var conversation = null, starting = false, library = null, targets = [], statusEls = [];
  // Visitors must tap Agree before the microphone or Mama starts. Bump CONSENT_VERSION if the notice changes.
  var CONSENT_KEY = 'mamaSaidConsent', CONSENT_VERSION = '2026-11-07';
  var consentGiven = false, consentBox = null;

  var style = document.createElement('style');
  style.textContent = [
    '[data-talk-to-mama]{cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '[data-talk-to-mama]{transition:box-shadow .4s,filter .4s}',
    '[data-talk-state=connecting]{animation:mamaTalkWait 1.2s ease-in-out infinite}',
    '[data-talk-state=listening]{box-shadow:0 0 0 6px #14788acc,0 0 40px 12px #14788a66!important}',
    '[data-talk-state=speaking]{animation:mamaTalkGlow 1s ease-in-out infinite;box-shadow:0 0 0 6px #e3caa0,0 0 50px 18px #f4c542aa!important}',
    '.mama-cards{position:fixed;inset:0;width:100%;height:100%;height:100dvh;border:0;z-index:9999;background:#0B4057}',
    '@keyframes mamaTalkWait{50%{filter:brightness(1.15)}}',
    '@keyframes mamaTalkGlow{50%{box-shadow:0 0 0 8px #e3caa0,0 0 80px 30px #f4c542cc}}',
    '@media (prefers-reduced-motion:reduce){[data-talk-to-mama]{animation:none!important}}',
    '.mama-talk-status{text-align:center;font-weight:700;color:#0B4057;margin:14px auto 0;max-width:22em;background:#fffcf5eb;padding:6px 16px;border-radius:999px;box-shadow:0 4px 14px #072f431f}',
    '.mama-talk-button{display:inline-flex;align-items:center;gap:8px;border-radius:999px!important;padding:4px 14px 4px 4px!important;background:#0B4057!important;color:#FFFCF5!important;border-color:#0B4057!important}',
    '.mama-talk-button img{width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #E3CAA0}',
    '.mama-consent{position:fixed;inset:0;margin:auto;height:fit-content;border:0;border-radius:22px;padding:0;max-width:min(30em,calc(100vw - 32px));background:#FFFCF5;color:#15394A;box-shadow:0 20px 60px #072f4366;font-size:18px;line-height:1.5}',
    '.mama-consent::backdrop{background:#072f43b3}',
    '.mama-consent .mc-in{padding:24px 24px 20px;max-height:80vh;overflow:auto}',
    '.mama-consent img{width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid #E3CAA0;display:block;margin:0 auto 10px}',
    '.mama-consent h2{margin:0 0 10px;text-align:center;color:#0B4057;font-size:24px}',
    '.mama-consent p{margin:0 0 10px}',
    '.mama-consent a{color:#14788A;font-weight:700}',
    '.mama-consent .mc-btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px}',
    '.mama-consent button{font:inherit;font-weight:700;border-radius:999px;padding:12px 26px;cursor:pointer;border:2px solid #0B4057}',
    '.mama-consent .mc-agree{background:#0B4057;color:#FFFCF5}',
    '.mama-consent .mc-no{background:transparent;color:#0B4057}',
    '.mama-talk-button[data-talk-state=listening],.mama-talk-button[data-talk-state=speaking]{background:#93601F!important;border-color:#93601F!important}'
  ].join('\n');
  document.head.appendChild(style);

  function loadLibrary() {
    if (window.ElevenLabsClient) return Promise.resolve(window.ElevenLabsClient);
    if (!library) library = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = LIBRARY;
      script.onload = function () { resolve(window.ElevenLabsClient); };
      script.onerror = function () { library = null; reject(new Error('library')); };
      document.head.appendChild(script);
    });
    return library;
  }

  var followers = [], lastState = 'idle', lastWords = WORDS.idle;
  function setState(state, words) {
    lastState = state; lastWords = words;
    followers.forEach(function (tell) { try { tell(state, words); } catch (e) {} });
    targets.forEach(function (target) {
      target.dataset.talkState = state;
      target.setAttribute('aria-pressed', state === 'listening' || state === 'speaking' ? 'true' : 'false');
      var label = target.querySelector('.mama-talk-label');
      if (label) label.textContent = state === 'idle' ? 'Talk with Mama' : (state === 'connecting' ? 'Mama is coming…' : 'Tap to say goodbye');
    });
    statusEls.forEach(function (el) { el.textContent = words; });
    // The card page shows "Let me do it" while Mama is on the line.
    try { window.dispatchEvent(new CustomEvent('mama-state', { detail: state })); } catch (e) {}
  }

  function hasConsent() {
    if (consentGiven) return true;
    try { return localStorage.getItem(CONSENT_KEY) === CONSENT_VERSION; } catch (e) { return false; }
  }

  function saveConsent() {
    consentGiven = true;
    try { localStorage.setItem(CONSENT_KEY, CONSENT_VERSION); } catch (e) {}
  }

  // Shows the notice and calls done(true) only when the visitor taps Agree.
  function askConsent(done) {
    if (!consentBox) {
      consentBox = document.createElement('dialog');
      consentBox.className = 'mama-consent';
      consentBox.setAttribute('aria-labelledby', 'mama-consent-title');
      consentBox.innerHTML =
        '<div class="mc-in"><img src="mama.jpg" alt="">' +
        '<h2 id="mama-consent-title">Before we talk, baby</h2>' +
        '<p>Welcome to Mama Said! Here\'s a little information about your privacy.</p>' +
        '<p>Mama Said uses AI technology powered by ElevenLabs. When you talk with Mama, your voice conversation is recorded, processed and stored to provide this service.</p>' +
        '<p>By tapping <strong>Agree</strong>, you consent to this as described in our <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</p>' +
        '<p>If you prefer not to have your conversation recorded, tap <strong>No thanks</strong>. You can still make cards without talking to Mama.</p>' +
        '<div class="mc-btns"><button type="button" class="mc-no">No thanks</button><button type="button" class="mc-agree">Agree</button></div></div>';
      document.body.appendChild(consentBox);
    }
    var agree = consentBox.querySelector('.mc-agree'), no = consentBox.querySelector('.mc-no');
    function finish(ok) {
      agree.onclick = no.onclick = null; consentBox.oncancel = null;
      if (consentBox.open) consentBox.close();
      done(ok);
    }
    agree.onclick = function () { saveConsent(); finish(true); };
    no.onclick = function () { finish(false); };
    consentBox.oncancel = function (e) { e.preventDefault(); finish(false); };
    if (consentBox.showModal) consentBox.showModal(); else consentBox.setAttribute('open', '');
    agree.focus();
  }

  // Mama's eight card tools (set up on the ElevenLabs agent as "client" tools).
  // Each one hands the work to the card designer (window.MamaCard in designer.js) and tells Mama what happened.
  // From any other page, the card page opens right on top, so the talk with Mama never stops or starts over.
  var NOT_OPEN = 'The card page did not open. Say so, and ask them to tap "Create a Card."';
  var frame = null, frameReady = null, pageTitle = document.title;
  function cardMaker() {
    if (window.MamaCard) return window.MamaCard;
    try { return frame && frame.contentWindow.MamaCard || null; } catch (e) { return null; }
  }
  function openCards(address) {
    if (window.MamaCard) return Promise.resolve(window.MamaCard);
    if (frameReady) return frameReady;
    frame = document.createElement('iframe');
    frame.className = 'mama-cards';
    frame.title = 'Make a card with Mama';
    frame.allow = 'microphone; autoplay; web-share; clipboard-write; fullscreen';
    frame.src = address || 'designer.html';
    document.body.appendChild(frame);
    document.documentElement.style.overflow = 'hidden';
    history.pushState({ mamaCards: true }, '', 'designer.html'); // Back closes it; refresh stays on the card page.
    document.title = 'Make a Card | Mama Said';
    frameReady = new Promise(function (resolve) {
      var tries = 0, timer = setInterval(function () {
        var card = cardMaker();
        if (card || ++tries > 150) {
          clearInterval(timer);
          if (!card) closeCards();
          setTimeout(function () { resolve(card); }, card ? 400 : 0);
        }
      }, 100);
    });
    return frameReady;
  }
  function closeCards() {
    if (!frame) return;
    frame.remove(); frame = null; frameReady = null; followers = [];
    document.documentElement.style.overflow = '';
    document.title = pageTitle;
  }
  var lastBusy = 0, hushed = false;
  function tellMama(words) { try { if (conversation) conversation.sendContextualUpdate(words); } catch (e) {} }
  function withCard(work) {
    return async function (params) {
      try {
        var card = await openCards();
        if (!card) return NOT_OPEN;
        var answer = await work(card, params || {});
        return typeof answer === 'string' ? answer : (answer.result || JSON.stringify(answer));
      } catch (e) { return 'Something went wrong changing the card. Ask the customer to try that part by hand.'; }
    };
  }
  // On pages without the card maker, Mama can still tell people what is there and how to get to it.
  function readyCards() {
    if (window.MAMA_READY_CARDS) return Promise.resolve(window.MAMA_READY_CARDS);
    return new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = 'ready-cards.js?v=cards11';
      script.onload = function () { resolve(window.MAMA_READY_CARDS || []); };
      script.onerror = function () { resolve([]); };
      document.head.appendChild(script);
    });
  }
  async function whatIsThere() {
    var cards = await readyCards();
    return JSON.stringify({
      cardMakerOpen: false,
      note: 'The card page is not open on their screen. When they ask you to make or show something, your other card tools open it for you. Ask for this list again after it opens to get the picture and background names.',
      readyMadeCards: cards.map(function (c) { return { name: c.name, group: c.group, words: c.words }; }),
      inspiration: ['Encouragement', 'Proud of You', 'New Beginnings', 'Just Because', 'Thinking of You', "You're Not Alone", 'Gratitude', 'Family', 'Friendship', 'Good News'],
      inspirationalMusic: (window.MAMA_MUSIC || []).map(function (m) { return { name: m.name, feel: m.feel }; }),
      sections: ['Ready-Made Cards', 'Inspirational Music', 'Inspiration', 'Occasions', "Mama's Sayings", 'Card Pictures', 'My Cards']
    });
  }
  var cardTools = {
    get_card_options: async function () { var card = cardMaker(); return card ? JSON.stringify(card.options()) : whatIsThere(); }, // Only looks. Never opens anything.
    open_card_section: withCard(function (card, p) { return card.openSection(p.section, p.card); }),
    select_card_style: withCard(function (card, p) { return card.setStyle(p.style); }),
    select_card_picture: withCard(function (card, p) { return card.setPicture(p.picture); }),
    edit_card: withCard(function (card, p) { return card.editCard(p); }),
    finish_card: withCard(function (card) { return card.finishCard(); }),
    write_card_message: withCard(function (card, p) { return card.setMessage(p.message, p.title); }),
    guide_card_step: withCard(function (card, p) { return card.goToStep(p.step); })
  };

  // What Mama and the visitor said so far in this visit. Kept only in this browser tab, so she doesn't start over on the next page.
  var VISIT_KEY = 'mamaVisit', HELLO_AGAIN = ["I'm right here. What do you need?", "Alright, let's keep going.", "I'm still with you. Go ahead.", 'Okay, where were we?'];
  function visit() { try { return JSON.parse(sessionStorage.getItem(VISIT_KEY)) || { talks: 0, lines: [] }; } catch (e) { return { talks: 0, lines: [] }; } }
  function saveVisit(v) { try { sessionStorage.setItem(VISIT_KEY, JSON.stringify(v)); } catch (e) {} }
  function remember(message) {
    if (!message || !message.message) return;
    var v = visit(), mine = message.role ? message.role === 'agent' : message.source === 'ai';
    v.lines.push((mine ? 'You: ' : 'Visitor: ') + String(message.message).slice(0, 300));
    v.lines = v.lines.slice(-30);
    saveVisit(v);
  }

  function onTap() {
    if (conversation || starting || hasConsent()) { toggle(); return; }
    askConsent(function (ok) {
      if (ok) toggle();
      else setState('idle', WORDS.declined);
    });
  }

  async function toggle() {
    if (starting) return;
    if (conversation) {
      var ending = conversation; conversation = null;
      setState('idle', WORDS.goodbye);
      try { await ending.endSession(); } catch (e) {}
      return;
    }
    if (!hasConsent()) return; // never start without Agree
    starting = true;
    setState('connecting', WORDS.connecting);
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(function (track) { track.stop(); });
      var client = await loadLibrary();
      var before = visit(), options = {
        connectionType: 'websocket',
        clientTools: cardTools,
        onMessage: remember,
        onConnect: function () { setState('listening', WORDS.listening); },
        onDisconnect: function () { if (conversation) { conversation = null; setState('idle', WORDS.goodbye); } },
        onError: function () { conversation = null; setState('idle', WORDS.error); },
        onModeChange: function (change) {
          if (!conversation) return;
          if (change.mode === 'speaking') setState('speaking', WORDS.speaking);
          else { setState('listening', WORDS.listening); if (hushed) { hushed = false; try { conversation.setVolume({ volume: 1 }); } catch (e) {} } }
        }
      };
      // The test site talks to the test version of Mama, so changes can be tried before they go live.
      if (window.MAMA_TEST_BRANCH && /\.azurestaticapps\.net$/.test(location.hostname)) {
        options.signedUrl = 'wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + AGENT_ID + '&branch_id=' + window.MAMA_TEST_BRANCH;
      } else options.agentId = AGENT_ID;
      if (before.talks) options.overrides = { agent: { firstMessage: HELLO_AGAIN[(before.talks - 1) % HELLO_AGAIN.length] } };
      conversation = await client.Conversation.startSession(options);
      saveVisit({ talks: before.talks + 1, lines: before.lines });
      var open = cardMaker(), now = open && before.talks ? open.options().card : null;
      tellMama('The visitor is on the ' + (cardMaker() ? 'card page, so the card is open in front of them.' : 'website, and the card page is not open yet.') +
        (before.talks && before.lines.length ? ' You already talked earlier in this visit. Pick up from there and do not start over. Notes:\n' + before.lines.join('\n') : '') +
        (now ? '\nTheir card right now: ' + JSON.stringify(now) : ''));
    } catch (error) {
      conversation = null;
      setState('idle', error && (error.name === 'NotAllowedError' || error.name === 'NotFoundError') ? WORDS.mic : WORDS.error);
    } finally { starting = false; }
  }

  var startPath = location.pathname;
  window.MamaTalk = {
    tap: onTap,
    tell: tellMama,
    // Someone is using their hands on the card, so Mama waits instead of filling the quiet.
    busy: function () { var now = Date.now(); if (!conversation || now - lastBusy < 1500) return; lastBusy = now; try { conversation.sendUserActivity(); } catch (e) {} },
    // Stops what Mama is saying right now. Her sound comes back for her next words.
    hush: function () { if (!conversation || lastState !== 'speaking') return; try { conversation.setVolume({ volume: 0 }); hushed = true; } catch (e) {} },
    follow: function (tell) { followers = [tell]; tell(lastState, lastWords); },
    // "Home" from the card page: if home is the page underneath, just close the card page and keep talking.
    goBackTo: function (path) {
      var same = function (p) { return p.replace(/index(\.html)?$/, '').replace(/\.html$/, ''); };
      if (!conversation || !frame || same(path) !== same(startPath)) return false;
      history.back();
      return true;
    }
  };
  function hostPage() { try { return window.parent !== window && window.parent.MamaTalk || null; } catch (e) { return null; } }

  function setUp() {
    targets = Array.prototype.slice.call(document.querySelectorAll('[data-talk-to-mama]'));
    // Pages without Mama's big picture (like the card designer) get a small Talk with Mama button in the top menu.
    if (!targets.length) {
      var nav = document.querySelector('.designer-header .header-tools') || document.querySelector('.designer-header nav');
      if (!nav) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'mama-talk-button';
      button.setAttribute('data-talk-to-mama', '');
      button.innerHTML = '<img src="mama.jpg" alt=""><span class="mama-talk-label">Talk with Mama</span>';
      nav.appendChild(button);
      var live = document.createElement('span');
      live.className = 'visually-hidden';
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      nav.appendChild(live);
      targets = [button];
    }
    statusEls = Array.prototype.slice.call(document.querySelectorAll('[data-talk-status]'));
    if (!statusEls.length) statusEls = Array.prototype.slice.call(document.querySelectorAll('.designer-header [role=status]'));
    var host = hostPage();
    if (host) { // This is the card page showing on top of another page. That page holds the talk, so this button follows it.
      targets.forEach(function (target) { target.addEventListener('click', host.tap); });
      host.follow(setState);
      document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[href]');
        if (!link || link.hasAttribute('download') || !/^https?:$/.test(link.protocol)) return;
        if (link.pathname === location.pathname && link.hash) return; // a place on this same page
        if (!link.hash && host.goBackTo(link.pathname)) { e.preventDefault(); return; }
        if (link.target !== '_blank') link.target = '_top';
      }, true);
      return;
    }
    targets.forEach(function (target) { target.addEventListener('click', onTap); });
    setState('idle', WORDS.idle);
    // Tapping "Create a Card" in the middle of a talk opens the card page without hanging up on Mama.
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href]');
      if (!link || !conversation || window.MamaCard || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (link.origin !== location.origin || !/\/designer(\.html)?$/.test(link.pathname)) return;
      e.preventDefault();
      openCards(link.href).then(function (card) { if (card) tellMama('The visitor just opened the card page themselves. It is in front of them now. Do not greet them again.'); else location.href = link.href; });
    });
    window.addEventListener('popstate', function () { if (frame && !(history.state && history.state.mamaCards)) closeCards(); });
    window.addEventListener('pagehide', function () { if (conversation) conversation.endSession(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUp);
  else setUp();
})();
