const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const prioritySelect = document.querySelector('#task-priority');
const board = document.querySelector('.board');
const todoList = document.querySelector('#todo .task-list');

// Har column ka count update karna
function updateCounts() {
  document.querySelectorAll('.column').forEach(column => {
    const total = column.querySelectorAll('.task-card').length;
    column.querySelector('.task-count').textContent = `(${total})`;
  });
}

// Card mein Move aur Delete button lagana
function addButtons(card) {
  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.innerHTML = `
    <button type="button" class="move-btn">Move →</button>
    <button type="button" class="delete-btn">Delete</button>
  `;
  card.append(actions);
}

// Naya card banana
function createCard(title, priority) {
  const noteInput = document.querySelector('#task-note');
  const dateInput = document.querySelector('#task-date');
  const note = noteInput.value.trim();
  const date = dateInput.value;

  const label = priority[0].toUpperCase() + priority.slice(1);
  const dueText = date
    ? new Date(date + 'T00:00').toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      })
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

  addButtons(card);

  noteInput.value = '';
  dateInput.value = '';
  return card;
}

// Form submit hone par
form.addEventListener('submit', event => {
  event.preventDefault(); // page reload rokta hai
  const title = input.value.trim();
  if (!title) return; // khali task add nahi hoga
  todoList.append(createCard(title, prioritySelect.value));
  input.value = '';
  updateCounts();
});

// Move aur Delete button ke clicks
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

// Pehle se bane cards mein bhi buttons
document.querySelectorAll('.task-card').forEach(addButtons);
updateCounts();

// ===== Drag and Drop =====
let draggedCard = null;

// Purane cards ko draggable banana
document.querySelectorAll('.task-card').forEach(card => card.draggable = true);

// Naye cards ko bhi draggable banana
form.addEventListener('submit', () => {
  document.querySelectorAll('.task-card').forEach(card => card.draggable = true);
});

board.addEventListener('dragstart', event => {
  draggedCard = event.target.closest('.task-card');
  if (!draggedCard) return;
  event.dataTransfer.setData('text/plain', ''); // Firefox ke liye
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
    event.preventDefault(); // iske bina drop nahi hota
    column.classList.add('drag-over');
  });

  column.addEventListener('dragleave', event => {
    if (!column.contains(event.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  });

  column.addEventListener('drop', event => {
    if (!draggedCard) return;
    event.preventDefault();
    column.querySelector('.task-list').append(draggedCard);
    column.classList.remove('drag-over');
    updateCounts();
  });
});