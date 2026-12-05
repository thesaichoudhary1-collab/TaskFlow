const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const prioritySelect = document.querySelector('#task-priority');
const noteInput = document.querySelector('#task-note');
const dateInput = document.querySelector('#task-date');
const board = document.querySelector('.board');
const todoList = document.querySelector('#todo .task-list');
let draggedCard = null;

// Har column ka count update karna
function updateCounts() {
  document.querySelectorAll('.column').forEach(column => {
    const total = column.querySelectorAll('.task-card').length;
    column.querySelector('.task-count').textContent = `(${total})`;
  });
}

// Card mein buttons lagana aur use draggable banana
function setupCard(card) {
  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.innerHTML = `
    <button type="button" class="move-btn">Move →</button>
    <button type="button" class="delete-btn">Delete</button>
  `;
  card.append(actions);
  card.draggable = true;
}

// Naya card banana
function createCard(title, priority, note, date) {
  const label = priority[0].toUpperCase() + priority.slice(1);
  const dueText = date
    ? new Date(date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Not set';

  const card = document.createElement('li');
  card.className = 'task-card';
  card.innerHTML = `
    <h3 class="task-title"></h3>
    <span class="priority priority-${priority}">${label}</span>
    <p class="task-note"></p>
    <p class="task-due">Due: ${dueText}</p>
  `;
  card.querySelector('.task-title').textContent = title;
  const noteElement = card.querySelector('.task-note');
  if (note) noteElement.textContent = note;
  else noteElement.remove();
  setupCard(card);
  return card;
}

// Naya task add karna
form.addEventListener('submit', event => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  todoList.append(createCard(title, prioritySelect.value, noteInput.value.trim(), dateInput.value));
  input.value = '';
  noteInput.value = '';
  dateInput.value = '';
  updateCounts();
});

// Move aur Delete
board.addEventListener('click', event => {
  const card = event.target.closest('.task-card');
  if (!card) return;
  if (event.target.matches('.delete-btn')) {
    card.remove();
  } else if (event.target.matches('.move-btn')) {
    const nextColumn = card.closest('.column').nextElementSibling;
    if (!nextColumn) return;
    nextColumn.querySelector('.task-list').append(card);
  }
  updateCounts();
});

// Drag and drop
board.addEventListener('dragstart', event => {
  draggedCard = event.target.closest('.task-card');
  if (!draggedCard) return;
  event.dataTransfer.setData('text/plain', '');
  draggedCard.classList.add('dragging');
});

board.addEventListener('dragend', () => {
  if (draggedCard) draggedCard.classList.remove('dragging');
  draggedCard = null;
  document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-over'));
});

document.querySelectorAll('.column').forEach(column => {
  column.addEventListener('dragover', event => {
    if (!draggedCard) return;
    event.preventDefault();
    column.classList.add('drag-over');
  });
  column.addEventListener('dragleave', event => {
    if (!column.contains(event.relatedTarget)) column.classList.remove('drag-over');
  });
  column.addEventListener('drop', event => {
    if (!draggedCard) return;
    event.preventDefault();
    column.querySelector('.task-list').append(draggedCard);
    column.classList.remove('drag-over');
    updateCounts();
  });
});

document.querySelectorAll('.task-card').forEach(setupCard);
updateCounts();