const dialog = document.getElementById('site-chat');
const root = new URL(dialog.dataset.root, document.baseURI);
const log = dialog.querySelector('.chat-log');
const form = dialog.querySelector('form');
const input = form.elements.question;
const send = form.querySelector('button');
const suggestions = dialog.querySelector('.chat-suggestions');
const status = dialog.querySelector('.chat-status');
const close = dialog.querySelector('.chat-close');
const endpoint = dialog.dataset.endpoint;
let opener;
let busy = false;
let previousQuestion = '';
let previousTopic = '';
let projectKind = '';
let projectStep = '';
let clarifiedOnce = false;

const starterTopics = ['services', 'pricing', 'timing', 'start'];
const chipLabels = {
  services: 'Services', pricing: 'Pricing', timing: 'Timelines', start: 'Getting started',
  ai: 'AI workflow', maintenance: 'Ongoing support', proof: 'Past projects'
};
const nextTopics = {
  services: ['pricing', 'proof', 'start'],
  pricing: ['timing', 'start'],
  timing: ['pricing', 'start'],
  maintenance: ['pricing', 'start'],
  ai: ['proof', 'start'],
  migration: ['timing', 'start'],
  themes: ['timing', 'start']
};
const projectTypes = {
  launch: {
    label: 'Starting from scratch',
    match: /\b(from scratch|start from zero|new shopify store|new store|first store|haven t launched|don t have a store|starting fresh|start a store)\b/,
    question: 'Do you already have your product photos and descriptions, or would you like help getting the catalog set up?',
    choices: ['I have my content ready', 'I need help with catalog setup'],
    notes: 'For a first launch, Mark can scope the theme, product pages and checkout setup. A rough product count and your target launch date are enough to start that conversation.',
    detailReplies: [
      [/\b(content ready|photos ready|photos and descriptions ready)\b/, 'Having your content ready gives Mark a good head start. A rough product count and your target launch date are the next things he’ll need to scope the build.'],
      [/\b(catalog setup|need help with (?:my )?(?:products|photos|descriptions))\b/, 'Got it. Include catalog setup in the request so Mark can scope that alongside the theme and checkout. Tell him how many products you’re starting with and what content you already have.']
    ],
    contactTopic: 'shopify-development'
  },
  update: {
    label: 'I already have a Shopify store',
    match: /\b(existing store|existing shopify store|already have (?:a |an |my )?(?:shopify )?store|already on shopify|my store is live|currently on shopify|shopify store is live|upgrade my store)\b/,
    question: 'What would you most like to change in the store you already have?',
    choices: ['Redesign the store', 'Improve store speed', 'Fix a specific issue'],
    notes: 'For an existing store, Mark can scope the work around the pages or features you want to change. A public store link and one priority will help him give you a useful estimate.',
    contactTopic: 'shopify-development'
  },
  migration: {
    label: 'Moving to Shopify',
    match: /\b(move to shopify|moving to shopify|switch to shopify|switching to shopify|migrat(?:e|ing|ion)|woocommerce|bigcommerce|magento|wix|squarespace)\b/,
    question: 'Which platform are you on, and what’s most important to keep when you move?',
    choices: ['WooCommerce', 'Another platform'],
    notes: 'For a move, Mark can scope the catalog import, key URL redirects and checkout testing. A public store link and anything you need to carry over will help with the estimate.',
    contactTopic: 'shopify-migrations'
  }
};
const knowledge = fetch(new URL('js/chat-knowledge.json', root))
  .then(response => {
    if (!response.ok) throw new Error('FAQ data unavailable');
    return response.json();
  })
  .then(entries => Array.isArray(entries) ? entries : [])
  .catch(() => []);

export function openChat(button) {
  opener = button;
  if (!dialog.open) dialog.showModal();
  close.focus();
}

close.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => opener?.focus());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

function normalize(text) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function findTopic(message, entries) {
  const text = normalize(message);
  if (!text) return null;
  const exact = entries.find(entry => normalize(entry.question) === text);
  if (exact) return exact;
  const searchable = ` ${text} `;
  let best = null;
  let bestScore = 0;
  for (const entry of entries) {
    const hits = entry.match.map(normalize).filter(phrase => searchable.includes(` ${phrase} `));
    if (!hits.length) continue;
    const score = Math.max(...hits.map(phrase => phrase.split(' ').length)) * 3 + Math.min(hits.length, 3);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

function appendMessage(text, entry, visitor = false) {
  const message = document.createElement('div');
  message.className = visitor ? 'chat-message chat-visitor' : 'chat-message chat-reply';
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  message.append(paragraph);
  if (entry?.path && entry?.link) {
    const link = document.createElement('a');
    link.href = new URL(entry.path, root).href;
    link.textContent = entry.link + ' ↗';
    message.append(link);
  }
  log.append(message);
  log.scrollTop = log.scrollHeight;
}

function showSuggestions(items) {
  suggestions.replaceChildren();
  for (const { label, message } of items) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', async (event) => {
      await respond(message);
      if (event.detail === 0 && dialog.open) input.focus();
    });
    suggestions.append(button);
  }
}

function suggest(ids, entries) {
  showSuggestions(ids.map(id => entries.find(entry => entry.id === id)).filter(Boolean)
    .map(entry => ({ label: chipLabels[entry.id] || entry.question, message: entry.question })));
}

function offerChoices(choices) {
  showSuggestions(choices.map(label => ({ label, message: label })));
}

async function expandedAnswer(message, context) {
  if (!endpoint) return '';
  status.textContent = 'One moment…';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify({ message, previousQuestion: context }),
      signal: AbortSignal.timeout(11000)
    });
    if (!response.ok) return '';
    const body = await response.json();
    return typeof body.answer === 'string' ? body.answer.trim().slice(0, 1000) : '';
  } catch {
    return '';
  }
}

const contact = { path: 'contact/', link: 'Contact Mark' };
const briefAnswer = /^(?:yes|yep|yeah|no|nope|okay|ok|idk|not sure|maybe|i don t know)$/;
const questionStart = /^(?:how|what|where|when|why|who|is|are|do|does|can|will|could|would|should|tell me|show me)\b/i;

function findProject(plain) {
  return Object.keys(projectTypes).find(key => projectTypes[key].match.test(plain));
}

function askProject(plain, { pricing = false, opening } = {}) {
  if (pricing) previousTopic = 'pricing';
  projectKind = findProject(plain) || projectKind;
  const project = projectTypes[projectKind];
  const quoteContext = /\b(?:basic|simple)\b/.test(plain)
    ? 'For a basic Shopify store, the quote depends on what you need set up.'
    : 'Mark scopes the work before giving a quote.';
  const context = pricing ? quoteContext : opening;
  if (!project) {
    projectStep = 'type';
    clarifiedOnce = true;
    appendMessage([context, 'Are you starting a new Shopify store, improving one you already have, or moving from another platform?'].filter(Boolean).join(' '));
    offerChoices(Object.values(projectTypes).map(type => type.label));
    return;
  }
  projectStep = 'scope';
  appendMessage([context, project.question].filter(Boolean).join(' '));
  offerChoices(project.choices);
}

function answerProjectScope(plain, topic, entries) {
  const project = projectTypes[projectKind];
  projectStep = '';
  const answer = topic && ['themes', 'speed', 'maintenance', 'conversion', 'wholesale', 'configurators'].includes(topic.id) ? topic : null;
  if (answer) appendMessage(answer.answer, answer);
  const notes = project.detailReplies?.find(([pattern]) => pattern.test(plain))?.[1] || project.notes;
  appendMessage(notes, { path: `contact/?topic=${project.contactTopic}#inquiry`, link: 'Share your project with Mark' });
  suggest(['timing', 'proof', 'start'], entries);
}

async function clarifyQuestion(message, entries, opening = 'Tell me a bit more so I can point you in the right direction.') {
  if (!clarifiedOnce) {
    clarifiedOnce = true;
    askProject(normalize(message), { opening });
    return;
  }
  const answer = await expandedAnswer(message, previousQuestion);
  appendMessage(answer || 'What would you like to happen with your store? Even a short example helps. If it’s easier to talk it through, you can send Mark that same note.', answer ? null : contact);
  suggest(starterTopics, entries);
}

async function respond(value) {
  const message = value.trim().slice(0, 350);
  if (!message || busy) return;
  busy = true;
  send.disabled = true;
  input.value = '';
  appendMessage(message, null, true);
  try {
    const entries = await knowledge;
    const plain = normalize(message);
    const parts = message.split(/\?\s*(?=\S)|[.!]\s+(?=(?:how|can|do|where|what|are|is|when|will|why)\b)|\b(?:and|also)\s+(?=(?:how|can|do|where|what|are|is|when|will|why)\b)/i);
    const matches = parts.map(part => findTopic(part, entries));
    const topics = [...new Set(matches.filter(Boolean))].slice(0, 2);
    const pricing = topics.some(topic => topic.id === 'pricing');
    const knownQuestion = topics.some(topic => normalize(topic.question) === plain);
    const followUp = /^(tell me more|what next|more info|more details|how about that|and for that)$/.test(plain);
    const chosenKind = findProject(plain);

    if (/^(hi|hello|hey|hey there|good morning|good evening)$/.test(plain)) {
      askProject(plain, { opening: 'Hey! Happy to help.' });
    } else if (/^(thanks|thank you|thanks so much|thank you so much|got it)$/.test(plain)) {
      appendMessage('You’re welcome! I’m here if another Shopify question comes up.');
    } else if (pricing || (followUp && previousTopic === 'pricing' && !projectStep)) {
      topics.filter(topic => topic.id !== 'pricing' && matches.some((match, index) => match === topic && questionStart.test(parts[index].trim())))
        .forEach(topic => appendMessage(topic.answer, topic));
      askProject(plain, { pricing: true });
    } else if (chosenKind && !knownQuestion && (projectStep === 'type' || !topics.length)) {
      askProject(plain);
    } else if (projectStep === 'scope' && !knownQuestion && !message.includes('?') && !questionStart.test(plain) && !briefAnswer.test(plain)
      && (!topics.length || ['themes', 'speed', 'maintenance', 'conversion', 'migration', 'wholesale', 'configurators'].includes(topics[0].id))) {
      answerProjectScope(plain, topics[0], entries);
    } else if (topics.length) {
      topics.forEach(topic => appendMessage(topic.answer, topic));
      previousTopic = topics[0].id;
      projectStep = '';
      clarifiedOnce = false;
      const remaining = parts.filter((part, index) => !matches[index] && questionStart.test(part.trim()));
      if (remaining.length) {
        await clarifyQuestion(remaining.join(' '), entries, 'For the rest, a little project context will help.');
      } else {
        suggest(nextTopics[previousTopic] || ['timing', 'start'], entries);
      }
    } else if (projectStep === 'scope' && (followUp || briefAnswer.test(plain))) {
      const project = projectTypes[projectKind];
      appendMessage('One detail would help me narrow it down. ' + project.question);
      offerChoices(project.choices);
    } else if (followUp && previousTopic && !projectStep) {
      appendMessage('Happy to go into more detail. Would pricing, timing, or an example of Mark’s work help most?');
      suggest(['pricing', 'timing', 'proof'], entries);
    } else {
      await clarifyQuestion(message, entries);
    }
  } finally {
    previousQuestion = message;
    status.textContent = '';
    send.disabled = false;
    busy = false;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  respond(input.value);
});
knowledge.then(entries => suggest(starterTopics, entries));
