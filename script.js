// Elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const prioritySelect = document.getElementById('prioritySelect');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const progressBar = document.getElementById('progressBar');
const darkModeToggle = document.getElementById('darkModeToggle');
const pointsDisplay = document.getElementById('points');
const badgesDisplay = document.getElementById('badges');
const levelDisplay = document.getElementById('level');
const categoryInput = document.getElementById('categoryInput');
const addCategoryBtn = document.getElementById('addCategoryBtn');
const categorySelect = document.getElementById('categorySelect');
const dueDateInput = document.getElementById('dueDate');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let points = Number(localStorage.getItem('points')) || 0;
let badges = Number(localStorage.getItem('badges')) || 0;
let level = Number(localStorage.getItem('level')) || 1;

// Initialize
darkModeToggle.checked = localStorage.getItem('darkMode') === 'true';
if(darkModeToggle.checked) document.body.classList.add('dark');
updateStats();
renderTasks();

// =================== EVENT LISTENERS =================== //

// Add Task
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', e => { if(e.key==='Enter') addTask(); });

// Dark Mode Toggle
darkModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('darkMode', darkModeToggle.checked);
});

// Add Category
addCategoryBtn.addEventListener('click', addCategory);

// Filter & Search
filterBtns.forEach(btn => btn.addEventListener('click', () => filterTasks(btn.dataset.filter)));
searchInput.addEventListener('input', searchTasks);

// =================== FUNCTIONS =================== //

function addTask(){
    const text = taskInput.value.trim();
    const priority = prioritySelect.value;
    const category = categorySelect.value;
    const due = dueDateInput.value;

    // Validations
    if(!text) return alert('Task cannot be empty!');
    if(text.length > 100) return alert('Task too long! Max 100 characters.');
    if(due){
        const year = new Date(due).getFullYear();
        const currentYear = new Date().getFullYear();
        if(year < currentYear) return alert('Due date cannot be in the past!');
        if(year > currentYear + 10) return alert('Due date too far in the future!');
    }

    tasks.push({text, completed:false, priority, category, due});
    saveAndRender();
    taskInput.value=''; dueDateInput.value='';
}

// Add Category
function addCategory(){
    const cat = categoryInput.value.trim();
    if(!cat) return;
    const option = document.createElement('option');
    option.value = cat; option.textContent = cat;
    categorySelect.appendChild(option);
    categoryInput.value='';
}

// Render Tasks
function renderTasks(){
    taskList.innerHTML='';
    tasks.forEach((task,index) => {
        const li = document.createElement('li');
        li.classList.add(task.priority.toLowerCase());
        if(task.completed) li.classList.add('completed');

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type='checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleComplete(task, li, checkbox.checked));

        // Task Text + Category Badge
        const span = document.createElement('span');
        span.innerHTML = `${task.text} <span class="badge">${task.category}</span> ${task.due ? ` (Due: ${task.due})` : ''}`;
        span.addEventListener('dblclick', () => editTask(task));

        // Delete button
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => deleteTask(index));

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(delBtn);
        taskList.appendChild(li);
    });
    updateProgress();
}

// Toggle Complete
function toggleComplete(task, li, completed){
    task.completed = completed;
    li.classList.toggle('completed');
    points += completed ? 10 : -10;
    checkLevelAndBadges();
    saveAndRender();
}

// Edit Task
function editTask(task){
    const newText = prompt('Edit task', task.text);
    if(newText) task.text = newText;
    saveAndRender();
}

// Delete Task
function deleteTask(index){
    tasks.splice(index,1);
    saveAndRender();
}

// Save & Render
function saveAndRender(){
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

// Progress Bar
function updateProgress(){
    const total = tasks.length;
    const completed = tasks.filter(t=>t.completed).length;
    const percent = total ? (completed/total)*100 :0;
    progressBar.style.width = percent+'%';
    if(percent === 100 && total>0) confetti({particleCount:150, spread:70, origin:{y:0.6}});
}

// Level & Badges
function checkLevelAndBadges(){
    pointsDisplay.textContent = points;
    level = Math.floor(points/50)+1;
    badges = Math.floor(points/100);
    levelDisplay.textContent = level;
    badgesDisplay.textContent = badges;
    localStorage.setItem('points', points);
    localStorage.setItem('level', level);
    localStorage.setItem('badges', badges);
}

// Filters
function filterTasks(filter){
    document.querySelectorAll('#taskList li').forEach(li => {
        if(filter==='all') li.style.display='flex';
        else if(filter==='completed') li.style.display = li.classList.contains('completed')?'flex':'none';
        else li.style.display = !li.classList.contains('completed')?'flex':'none';
    });
}

// Search
function searchTasks(){
    const query = searchInput.value.toLowerCase();
    document.querySelectorAll('#taskList li span').forEach(span => {
        span.parentElement.style.display = span.textContent.toLowerCase().includes(query)?'flex':'none';
    });
}

// Update Stats on Load
function updateStats(){
    pointsDisplay.textContent = points;
    badgesDisplay.textContent = badges;
    levelDisplay.textContent = level;
}
function addTask(){
    const text = taskInput.value.trim();
    const priority = prioritySelect.value;
    const category = categorySelect.value;
    const due = dueDateInput.value; // yyyy-mm-dd

    // Task validations
    if(!text) return alert('Task cannot be empty!');
    if(text.length > 100) return alert('Task too long! Max 100 characters.');

    // Due date validation (accept only today or future dates)
    if(due){
        const today = new Date();
        today.setHours(0,0,0,0); // Reset time to midnight

        const dueDate = new Date(due);
        dueDate.setHours(0,0,0,0); // Reset time to midnight

        if(dueDate < today){
            return alert('Please enter today or a future date only!');
        }
    }

    // Add task to array
    tasks.push({text, completed:false, priority, category, due});
    saveAndRender();

    // Clear input fields
    taskInput.value = '';
    dueDateInput.value = '';
}
