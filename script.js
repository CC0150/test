// To-Do List 应用的主要功能实现

// DOM 元素引用
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const editModal = document.getElementById('editModal');
const editTaskInput = document.getElementById('editTaskInput');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// 任务数据和当前状态
let tasks = [];
let currentFilter = 'all';
let editingTaskId = null;

// 初始化应用
function init() {
    // 从本地存储加载任务
    loadTasks();
    // 渲染任务列表
    renderTasks();
    // 更新任务统计
    updateTaskStats();
    // 添加事件监听器
    addEventListeners();
}

// 从本地存储加载任务
function loadTasks() {
    const savedTasks = localStorage.getItem('todoTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    } else {
        // 初始化示例任务
        tasks = [
            { id: Date.now() - 1, text: '示例任务：点击复选框标记为完成', completed: false },
            { id: Date.now(), text: '示例任务：点击编辑按钮修改任务', completed: false }
        ];
        saveTasks();
    }
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

// 渲染任务列表
function renderTasks() {
    // 根据当前筛选器过滤任务
    let filteredTasks = [];
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    } else {
        filteredTasks = tasks;
    }

    // 清空任务列表
    taskList.innerHTML = '';

    // 检查是否有任务
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        // 渲染每个任务
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-all group ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <div class="flex items-center gap-3 flex-1">
                    <input type="checkbox" class="task-checkbox w-5 h-5 rounded-full border-2 border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" ${task.completed ? 'checked' : ''}>
                    <span class="task-text text-lg">${escapeHTML(task.text)}</span>
                </div>
                <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button class="edit-btn text-blue-500 hover:text-blue-700 p-2 rounded-full hover:bg-blue-100 transition-colors">
                        <i class="fa fa-pencil"></i>
                    </button>
                    <button class="delete-btn text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100 transition-colors">
                        <i class="fa fa-trash"></i>
                    </button>
                </div>
            `;

            taskList.appendChild(li);
        });
    }

    // 更新任务统计
    updateTaskStats();
}

// 更新任务统计
function updateTaskStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
}

// 添加新任务
function addTask() {
    const text = taskInput.value.trim();
    
    if (text) {
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };
        
        tasks.unshift(newTask); // 添加到任务列表开头
        saveTasks();
        renderTasks();
        
        // 清空输入框并聚焦
        taskInput.value = '';
        taskInput.focus();
        
        // 显示成功提示
        showToast('任务添加成功！');
    } else {
        showToast('请输入任务内容！');
    }
}

// 切换任务完成状态
function toggleTaskCompletion(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        
        showToast(task.completed ? '任务已标记为完成！' : '任务已标记为未完成！');
    }
}

// 删除任务
function deleteTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks.splice(taskIndex, 1);
        saveTasks();
        renderTasks();
        
        showToast('任务已删除！');
    }
}

// 打开编辑模态框
function openEditModal(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (task) {
        editingTaskId = taskId;
        editTaskInput.value = task.text;
        editModal.classList.remove('hidden');
        editModal.classList.add('show');
        editTaskInput.focus();
    }
}

// 关闭编辑模态框
function closeEditModal() {
    editModal.classList.remove('show');
    setTimeout(() => {
        editModal.classList.add('hidden');
    }, 200);
    editingTaskId = null;
    editTaskInput.value = '';
}

// 保存编辑的任务
function saveEditedTask() {
    const newText = editTaskInput.value.trim();
    
    if (newText && editingTaskId !== null) {
        const task = tasks.find(task => task.id === editingTaskId);
        if (task) {
            task.text = newText;
            saveTasks();
            renderTasks();
            closeEditModal();
            
            showToast('任务已更新！');
        }
    } else if (!newText) {
        showToast('任务内容不能为空！');
    }
}

// 切换筛选器
function setFilter(filter) {
    currentFilter = filter;
    
    // 更新筛选按钮样式
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTasks();
}

// 清空已完成任务
function clearCompletedTasks() {
    const activeTasks = tasks.filter(task => !task.completed);
    
    if (activeTasks.length !== tasks.length) {
        tasks = activeTasks;
        saveTasks();
        renderTasks();
        showToast('已完成任务已清空！');
    } else {
        showToast('没有已完成的任务！');
    }
}

// 清空所有任务
function clearAllTasks() {
    if (tasks.length > 0) {
        if (confirm('确定要清空所有任务吗？此操作不可撤销。')) {
            tasks = [];
            saveTasks();
            renderTasks();
            showToast('所有任务已清空！');
        }
    } else {
        showToast('任务列表已经是空的！');
    }
}

// 显示提示消息
function showToast(message) {
    // 检查是否已存在toast元素
    let toast = document.querySelector('.toast');
    
    // 如果不存在，创建新的toast元素
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    
    // 设置消息内容并显示
    toast.textContent = message;
    toast.classList.add('show');
    
    // 3秒后隐藏toast
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// HTML转义函数，防止XSS攻击
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// 添加事件监听器
function addEventListeners() {
    // 添加任务按钮点击事件
    addTaskBtn.addEventListener('click', addTask);
    
    // 回车键添加任务
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // 任务列表点击事件委托
    taskList.addEventListener('click', (e) => {
        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;
        
        const taskId = parseInt(taskItem.dataset.id);
        
        // 处理复选框点击
        if (e.target.classList.contains('task-checkbox')) {
            toggleTaskCompletion(taskId);
        }
        // 处理编辑按钮点击
        else if (e.target.closest('.edit-btn')) {
            openEditModal(taskId);
        }
        // 处理删除按钮点击
        else if (e.target.closest('.delete-btn')) {
            deleteTask(taskId);
        }
    });
    
    // 筛选按钮点击事件
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });
    
    // 清空已完成任务按钮点击事件
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    // 清空所有任务按钮点击事件
    clearAllBtn.addEventListener('click', clearAllTasks);
    
    // 编辑模态框相关事件
    saveEditBtn.addEventListener('click', saveEditedTask);
    cancelEditBtn.addEventListener('click', closeEditModal);
    
    // 编辑模态框中回车键保存，ESC键关闭
    editTaskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            saveEditedTask();
        } else if (e.key === 'Escape') {
            closeEditModal();
        }
    });
    
    // 点击模态框外部关闭模态框
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // 监听localStorage变化（多个标签页同步）
    window.addEventListener('storage', (e) => {
        if (e.key === 'todoTasks') {
            loadTasks();
            renderTasks();
        }
    });
}

// 初始化应用
init();