const STATUS_LABELS = {
  pending: 'Pending',
  changes_requested: 'Changes requested',
  ready_for_rereview: 'Ready for re-review',
  approved: 'Approved',
};

let board;
let busy = false;

const byId = (id) => document.getElementById(id);
const message = byId('message');

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function button(label, action, className, reviewId) {
  const control = node('button', `button ${className}`, label);
  control.type = 'button';
  control.dataset.action = action;
  control.dataset.reviewId = reviewId;
  return control;
}

function renderHistory(review) {
  const details = node('details');
  const summary = node('summary', '', `Decision history (${review.history.length})`);
  details.append(summary);
  const list = node('ol', 'history-list');
  for (const event of [...review.history].reverse()) {
    const item = node('li');
    const meta = node('div', 'history-meta', `${event.action} · ${event.actor} · ${event.sowVersion} · ${new Date(event.at).toLocaleString()}`);
    item.append(meta);
    if (event.comment) item.append(node('p', 'history-comment', event.comment));
    list.append(item);
  }
  if (review.history.length === 0) list.append(node('li', 'history-meta', 'No decisions recorded for this card.'));
  details.append(list);
  return details;
}

function renderCard(review) {
  const article = node('article', 'review-card');
  article.setAttribute('aria-labelledby', `title-${review.id}`);
  const heading = node('div', 'card-heading');
  const titleGroup = node('div');
  const title = node('h3', '', review.title);
  title.id = `title-${review.id}`;
  titleGroup.append(title, node('p', 'reviewer', `Reviewer role: ${review.reviewerRole}`));
  const badgeGroup = node('div');
  const badge = node('span', `status status-${review.status}`, STATUS_LABELS[review.status]);
  badge.setAttribute('aria-label', `Status: ${STATUS_LABELS[review.status]}`);
  badgeGroup.append(badge);
  if (review.status === 'approved') badgeGroup.append(node('span', 'demo-tag', 'Simulated only'));
  heading.append(titleGroup, badgeGroup);
  article.append(heading);
  article.append(node('p', 'due', `Due ${new Date(`${review.dueDate}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`));

  const label = node('label', 'comment-label', 'Review note or PM response');
  label.htmlFor = `comment-${review.id}`;
  const comment = node('textarea', 'comment');
  comment.id = `comment-${review.id}`;
  comment.maxLength = 1000;
  comment.value = review.comment;
  comment.setAttribute('aria-describedby', `help-${review.id}`);
  const help = node('span', 'field-help');
  help.id = `help-${review.id}`;
  help.textContent = 'Up to 1000 characters. Prior decisions remain in history.';
  article.append(label, comment, help);

  const actions = node('div', 'card-actions');
  actions.append(button('Save note', 'save_note', 'secondary', review.id));
  if (review.status !== 'approved') {
    actions.append(button('Simulate request for changes', 'request_changes', 'warning', review.id));
  }
  if (review.status === 'changes_requested') {
    actions.append(button('Mark ready for re-review', 'ready_for_rereview', 'secondary', review.id));
  }
  if (['pending', 'ready_for_rereview'].includes(review.status)) {
    actions.append(button('Record simulated reviewer sign-off', 'record_demo_signoff', 'primary', review.id));
  }
  article.append(actions, renderHistory(review));
  return article;
}

function render() {
  byId('proposal-meta').textContent =
    `${board.proposal.title} · ${board.proposal.sowVersion} · Target ${new Date(`${board.proposal.targetDate}T00:00:00`).toLocaleDateString()}`;
  byId('new-version').value = `v${Number(board.proposal.sowVersion.slice(1)) + 1}`;
  const approved = board.reviews.filter((review) => review.status === 'approved').length;
  byId('progress-count').textContent = `${approved} of ${board.reviews.length} required reviews approved for ${board.proposal.sowVersion}`;
  const readiness = byId('readiness');
  const ready = approved === board.reviews.length;
  readiness.className = `readiness ${ready ? 'ready' : 'not-ready'}`;
  readiness.textContent = ready
    ? 'Demo gate: all cards marked approved. No real approval or submission is authorized.'
    : `Not ready for submission — ${board.reviews.length - approved} review${board.reviews.length - approved === 1 ? '' : 's'} still required.`;
  const container = byId('reviews');
  container.replaceChildren(...board.reviews.map(renderCard));
  container.setAttribute('aria-busy', 'false');
}

function showMessage(text, kind = 'success') {
  message.textContent = text;
  message.className = `message ${kind}`;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    },
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'The board update failed.');
  return result;
}

async function refreshBoard(announce = false) {
  byId('reviews').setAttribute('aria-busy', 'true');
  try {
    board = await requestJson('/api/board');
    render();
    if (announce) showMessage('Board refreshed from this workspace.');
  } finally {
    byId('reviews').setAttribute('aria-busy', 'false');
  }
}

async function withBusy(control, operation) {
  if (busy) return;
  busy = true;
  if (control) control.disabled = true;
  try {
    await operation();
  } catch (error) {
    showMessage(error.message, 'error');
    if (error.message.includes('board changed')) {
      await refreshBoard();
      showMessage('The board changed elsewhere. Latest state loaded; review it before retrying.', 'error');
    }
  } finally {
    busy = false;
    if (control?.isConnected) control.disabled = false;
  }
}

byId('reviews').addEventListener('click', (event) => {
  const control = event.target.closest('button[data-action]');
  if (!control) return;
  withBusy(control, async () => {
    const reviewId = control.dataset.reviewId;
    const action = control.dataset.action;
    const comment = byId(`comment-${reviewId}`).value;
    const result = await requestJson(`/api/reviews/${encodeURIComponent(reviewId)}`, {
      method: 'POST',
      body: JSON.stringify({ action, comment, expectedUpdatedAt: board.proposal.updatedAt }),
    });
    board = result;
    render();
    showMessage(`${STATUS_LABELS[board.reviews.find((review) => review.id === reviewId).status]} — demo state saved for ${reviewId}.`);
  });
});

byId('refresh').addEventListener('click', (event) => {
  withBusy(event.currentTarget, () => refreshBoard(true));
});

byId('reset').addEventListener('click', (event) => {
  if (!window.confirm('Reset this fictional board to the original sample? This replaces the current demo state.')) return;
  withBusy(event.currentTarget, async () => {
    board = await requestJson('/api/reset', {
      method: 'POST',
      body: JSON.stringify({ expectedUpdatedAt: board.proposal.updatedAt }),
    });
    render();
    showMessage('Fictional sample restored. No real approvals were affected.');
  });
});

byId('version-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const newVersion = byId('new-version').value.trim();
  if (!/^v[1-9][0-9]{0,2}$/.test(newVersion)) {
    showMessage('Use a version such as v2.', 'error');
    return;
  }
  if (!window.confirm(`Create ${newVersion} and return all four review cards to Pending? Previous decisions remain in history but do not carry forward.`)) return;
  withBusy(form.querySelector('button'), async () => {
    board = await requestJson('/api/version', {
      method: 'POST',
      body: JSON.stringify({ newVersion, expectedUpdatedAt: board.proposal.updatedAt }),
    });
    render();
    showMessage(`${newVersion} created. All reviews reset to Pending; prior decisions remain in history only.`);
  });
});

withBusy(null, () => refreshBoard());
