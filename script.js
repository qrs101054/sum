// 任务管理应用

// 存储任务数据的数组
let tasks = [];

// 获取DOM元素
const taskDateInput = document.getElementById('taskDate');
const taskTitleInput = document.getElementById('taskTitle');
const taskPriorityInput = document.getElementById('taskPriority');
const taskDescriptionInput = document.getElementById('taskDescription');
const taskCategoryInput = document.getElementById('taskCategory');
const taskTimeInput = document.getElementById('taskTime');
const taskSearchInput = document.getElementById('taskSearch');
const addTaskBtn = document.getElementById('addTaskBtn');
const pendingTasksContainer = document.getElementById('pendingTasks').querySelector('.task-container');
const completedTasksContainer = document.getElementById('completedTasks').querySelector('.task-container');
const pendingCountElement = document.getElementById('pendingCount');
const completedCountElement = document.getElementById('completedCount');
const tabBtns = document.querySelectorAll('.tab-btn');
const pendingTasksTab = document.getElementById('pendingTasks');
const completedTasksTab = document.getElementById('completedTasks');
const reminderElement = document.getElementById('reminder');
const reminderCountElement = document.getElementById('reminderCount');
const closeReminderBtn = document.querySelector('.close-reminder');
const currentDateElement = document.getElementById('currentDate');

// 新添加的DOM元素
const materialTaskList = document.getElementById('materialTaskList');
const departmentTaskList = document.getElementById('departmentTaskList');
const workTaskList = document.getElementById('workTaskList');
const materialCount = document.getElementById('materialCount');
const departmentCount = document.getElementById('departmentCount');
const workCount = document.getElementById('workCount');
const taskDetailModal = document.getElementById('taskDetailModal');
const closeModal = document.querySelector('.close-modal');
const modalTitle = document.getElementById('modalTitle');
const modalDate = document.getElementById('modalDate');
const modalTaskTitle = document.getElementById('modalTaskTitle');
const modalDescription = document.getElementById('modalDescription');
const modalCompleteBtn = document.getElementById('modalCompleteBtn');
const modalCategory = document.getElementById('modalCategory');
const modalTaskTime = document.getElementById('modalTaskTime');
const modalActualTime = document.getElementById('modalActualTime');

// 进度条和统计元素
const materialProgress = document.getElementById('materialProgress');
const departmentProgress = document.getElementById('departmentProgress');
const workProgress = document.getElementById('workProgress');
const todayCompletedElement = document.getElementById('todayCompleted');
const weekCompletedElement = document.getElementById('weekCompleted');
const materialProgressFill = document.querySelector('.material-progress');
const departmentProgressFill = document.querySelector('.department-progress');
const workProgressFill = document.querySelector('.work-progress');

// 当前查看的任务ID
let currentTaskId = null;

// 初始化应用
function initApp() {
    // 设置今天的日期为默认值
    const today = new Date().toISOString().split('T')[0];
    taskDateInput.value = today;
    
    // 显示当前日期
    updateCurrentDate();
    
    // 从localStorage加载任务
    loadTasks();
    
    // 渲染任务列表
    renderTasks();
    
    // 显示任务提醒
    showReminder();
    
    // 绑定事件监听器
    bindEvents();
    
    // 每小时检查一次任务提醒
    setInterval(checkTaskReminders, 60 * 60 * 1000);
}

// 更新当前日期显示
function updateCurrentDate() {
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    currentDateElement.textContent = now.toLocaleDateString('zh-CN', options);
}

// 从localStorage加载任务
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// 保存任务到localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 添加新任务
function addTask() {
    const date = taskDateInput.value;
    const title = taskTitleInput.value.trim();
    const description = taskDescriptionInput.value.trim();
    const category = taskCategoryInput.value;
    const estimatedDays = taskTimeInput.value;
    
    if (!title || !date) {
        alert('请填写任务标题和日期');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        date,
        title,
        priority: taskPriorityInput.value,
        category,
        estimatedDays,
        description,
        completed: false,
        createdAt: new Date().toISOString(),
        lastReminder: null
    };
    
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    
    // 清空表单
    taskTitleInput.value = '';
    taskDescriptionInput.value = '';
    
    // 更新提醒
    showReminder();
}

// 渲染右侧分类任务列表
function renderCategoryTaskLists() {
    // 获取不同分类的待办任务并按日期排序
    const materialTasks = tasks
        .filter(task => !task.completed && task.category === 'material')
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const departmentTasks = tasks
        .filter(task => !task.completed && task.category === 'department')
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const workTasks = tasks
        .filter(task => !task.completed && task.category === 'work')
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // 更新计数
    materialCount.textContent = `(${materialTasks.length})`;
    departmentCount.textContent = `(${departmentTasks.length})`;
    workCount.textContent = `(${workTasks.length})`;
    
    // 渲染各分类任务
    renderTasksList(materialTasks, materialTaskList, '暂无采购物料任务');
    renderTasksList(departmentTasks, departmentTaskList, '暂无部门协助任务');
    renderTasksList(workTasks, workTaskList, '暂无工作处理任务');
}

// 渲染任务列表的辅助函数
function renderTasksList(taskList, container, emptyText, isUrgent = false) {
    // 清空容器
    container.innerHTML = '';
    
    if (taskList.length === 0) {
        container.innerHTML = `
            <div class="empty-quick-list">
                <p>${emptyText}</p>
            </div>
        `;
    } else {
        // 创建快速任务项
        taskList.forEach(task => {
            const quickTaskEl = document.createElement('div');
            quickTaskEl.className = `quick-task-item ${isUrgent ? 'urgent' : ''}`;
            quickTaskEl.textContent = task.title;
            quickTaskEl.dataset.id = task.id;
            quickTaskEl.dataset.priority = task.priority;
            
            // 添加点击事件
            quickTaskEl.addEventListener('click', () => {
                showTaskDetail(task.id);
            });
            
            container.appendChild(quickTaskEl);
        });
    }
}

// 显示任务详情
function showTaskDetail(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (!task) return;
    
    // 保存当前任务ID
    currentTaskId = taskId;
    
    // 格式化日期
    const formattedDate = new Date(task.date).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
    
    // 更新模态框内容
    modalTitle.textContent = '任务详情';
    
    // 移除之前可能存在的优先级标记
    const existingBadge = modalDate.querySelector('.priority-badge');
    if (existingBadge) {
        modalDate.removeChild(existingBadge);
    }
    
    // 更新日期显示
    modalDate.textContent = formattedDate;
    
    // 添加任务优先级标记
    const priorityBadge = document.createElement('span');
    priorityBadge.className = 'priority-badge';
    priorityBadge.classList.add(task.priority);
    
    // 根据优先级设置文本
    switch(task.priority) {
        case 'urgent-important':
            priorityBadge.textContent = '紧急且重要';
            break;
        case 'important-not-urgent':
            priorityBadge.textContent = '重要不紧急';
            break;
        case 'urgent-not-important':
            priorityBadge.textContent = '紧急不重要';
            break;
        case 'not-urgent-not-important':
            priorityBadge.textContent = '不紧急不重要';
            break;
    }
    
    // 将优先级标记添加到日期之后
    modalDate.appendChild(priorityBadge);
    
    modalTaskTitle.textContent = task.title;
    
    // 显示分类
    const categoryMap = {
        'material': '采购物料事项',
        'department': '部门协助事项',
        'work': '工作处理事项'
    };
    modalCategory.textContent = categoryMap[task.category] || task.category;
    
    // 显示耗时
    modalTaskTime.textContent = `${task.estimatedDays} 天`;
    
    // 显示实际用时
    if (task.completed && task.completedAt && task.createdAt) {
        const createdDate = new Date(task.createdAt);
        const completedDate = new Date(task.completedAt);
        const daysDiff = Math.ceil((completedDate - createdDate) / (1000 * 60 * 60 * 24));
        modalActualTime.textContent = `${daysDiff} 天`;
    } else {
        modalActualTime.textContent = '未完成';
    }
    
    modalDescription.textContent = task.description || '无描述';
    
    // 设置完成按钮状态
    modalCompleteBtn.disabled = task.completed;
    modalCompleteBtn.style.display = task.completed ? 'none' : 'block';
    
    // 显示模态框
    taskDetailModal.classList.add('show');
    
    // 阻止背景滚动
    document.body.style.overflow = 'hidden';
}

// 关闭任务详情
function closeTaskDetail() {
    taskDetailModal.classList.remove('show');
    currentTaskId = null;
    
    // 恢复背景滚动
    document.body.style.overflow = 'auto';
}

// 标记任务为已完成
function completeTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = true;
        tasks[taskIndex].completedAt = new Date().toISOString();
        saveTasks();
        renderTasks();
        updateProgress();
        updateStats();
        showReminder();
        
        // 如果正在查看该任务，关闭模态框
        if (currentTaskId === taskId) {
            closeTaskDetail();
        }
    }
}

// 格式化日期显示
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);
    
    if (taskDate.getTime() === today.getTime()) {
        return '今天';
    } else if (taskDate.getTime() === tomorrow.getTime()) {
        return '明天';
    } else {
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
}

// 更新任务进度条
function updateProgress() {
    // 计算各分类的任务总数和已完成数
    const categories = ['material', 'department', 'work'];
    
    categories.forEach(category => {
        const totalTasks = tasks.filter(task => task.category === category).length;
        const completedTasks = tasks.filter(task => task.category === category && task.completed).length;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        // 更新进度条和百分比
        const progressElement = document.getElementById(`${category}Progress`);
        const progressFill = document.querySelector(`.${category}-progress`);
        
        if (progressElement && progressFill) {
            progressElement.textContent = `${progress}%`;
            progressFill.style.width = `${progress}%`;
        }
    });
}

// 更新统计信息
function updateStats() {
    const now = new Date();
    
    // 今日完成统计
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayCompleted = tasks.filter(task => {
        if (!task.completed || !task.completedAt) return false;
        const completedDate = new Date(task.completedAt);
        return completedDate >= today;
    }).length;
    todayCompletedElement.textContent = todayCompleted;
    
    // 本周完成统计
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    const weekCompleted = tasks.filter(task => {
        if (!task.completed || !task.completedAt) return false;
        const completedDate = new Date(task.completedAt);
        return completedDate >= weekStart;
    }).length;
    weekCompletedElement.textContent = weekCompleted;
}

// 搜索任务
function searchTasks(query) {
    const searchResults = document.getElementById('searchResults');
    
    if (!query.trim()) {
        // 清空搜索框时，隐藏搜索结果
        searchResults.classList.remove('show');
        renderTasks();
        return;
    }
    
    const lowerQuery = query.toLowerCase();
    const filteredTasks = tasks.filter(task => 
        task.title.toLowerCase().includes(lowerQuery) || 
        (task.description && task.description.toLowerCase().includes(lowerQuery))
    );
    
    // 清空搜索结果容器
    searchResults.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        searchResults.innerHTML = `
            <div class="search-result-item no-results">
                <div class="search-result-title">没有找到匹配的任务</div>
            </div>
        `;
    } else {
        // 限制显示前10个结果
        filteredTasks.slice(0, 10).forEach(task => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            
            const categoryMap = {
                'material': '采购物料',
                'department': '部门协助',
                'work': '工作处理'
            };
            
            resultItem.innerHTML = `
                <div class="search-result-title" style="color: ${getPriorityColor(task.priority)}">${task.title}</div>
                <div class="search-result-date">${formatDate(task.date)}</div>
                <div class="search-result-category">${categoryMap[task.category]} · ${task.completed ? '已完成' : '待办'}</div>
            `;
            
            // 添加点击事件，显示任务详情
            resultItem.addEventListener('click', () => {
                showTaskDetail(task.id);
                searchResults.classList.remove('show');
            });
            
            searchResults.appendChild(resultItem);
        });
    }
    
    // 显示搜索结果
    searchResults.classList.add('show');
}

// 获取优先级对应的颜色
function getPriorityColor(priority) {
    switch(priority) {
        case 'urgent-important':
            return '#f44336'; // 红色
        case 'important-not-urgent':
            return '#ff9800'; // 橙色
        case 'urgent-not-important':
            return '#ff6f00'; // 黄色
        case 'not-urgent-not-important':
            return '#4CAF50'; // 绿色
        default:
            return '#333';
    }
}

// 检查任务提醒
function checkTaskReminders() {
    const now = new Date();
    
    tasks.forEach(task => {
        if (task.completed) return;
        
        const taskDate = new Date(task.date);
        const createdAt = new Date(task.createdAt);
        const estimatedDays = parseInt(task.estimatedDays);
        const totalTimeMs = estimatedDays * 24 * 60 * 60 * 1000;
        const elapsedMs = now - createdAt;
        
        // 计算50%和66.67%的时间点
        const halfTimeMs = totalTimeMs * 0.5;
        const twoThirdsTimeMs = totalTimeMs * 0.6667;
        
        // 记录最后提醒时间
        const lastReminder = task.lastReminder ? new Date(task.lastReminder) : null;
        const oneHourAgo = new Date(now - 60 * 60 * 1000); // 避免频繁提醒
        
        // 检查是否需要提醒
        if ((elapsedMs >= halfTimeMs && (!lastReminder || lastReminder <= oneHourAgo)) ||
            (elapsedMs >= twoThirdsTimeMs && (!lastReminder || lastReminder <= oneHourAgo))) {
            
            // 显示提醒
            showReminder();
            
            // 更新最后提醒时间
            task.lastReminder = now.toISOString();
            saveTasks();
        }
    });
}

// 渲染任务列表
function renderTasks() {
    // 清空容器
    pendingTasksContainer.innerHTML = '';
    completedTasksContainer.innerHTML = '';
    
    // 按状态和日期排序任务
    const pendingTasks = tasks.filter(task => !task.completed)
                             .sort((a, b) => new Date(a.date) - new Date(b.date));
    const completedTasks = tasks.filter(task => task.completed)
                               .sort((a, b) => new Date(b.completedAt || b.date) - new Date(a.completedAt || a.date));
    
    // 更新任务计数
    pendingCountElement.textContent = `(${pendingTasks.length})`;
    completedCountElement.textContent = `(${completedTasks.length})`;
    reminderCountElement.textContent = pendingTasks.length;
    
    // 渲染待办任务
    if (pendingTasks.length === 0) {
        pendingTasksContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>暂无待办任务</p>
                <p>点击上方添加新任务吧！</p>
            </div>
        `;
    } else {
        pendingTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            pendingTasksContainer.appendChild(taskElement);
        });
    }
    
    // 渲染已完成任务
    if (completedTasks.length === 0) {
        completedTasksContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✅</div>
                <p>暂无已完成任务</p>
            </div>
        `;
    } else {
        completedTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            completedTasksContainer.appendChild(taskElement);
        });
    }
    
    // 同步更新右侧分类任务列表
    renderCategoryTaskLists();
    
    // 更新进度条和统计
    updateProgress();
    updateStats();
    
    // 检查任务提醒
    checkTaskReminders();
}

// 创建任务元素
function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskElement.dataset.id = task.id;
    taskElement.dataset.priority = task.priority;
    
    // 优先级徽章样式
    const priorityBadgeClass = `priority-badge ${task.priority}`;
    let priorityText = '';
    
    switch(task.priority) {
        case 'urgent-important':
            priorityText = '紧急且重要';
            break;
        case 'important-not-urgent':
            priorityText = '重要不紧急';
            break;
        case 'urgent-not-important':
            priorityText = '紧急不重要';
            break;
        case 'not-urgent-not-important':
            priorityText = '不紧急不重要';
            break;
    }
    
    // 分类文本
    const categoryMap = {
        'material': '采购物料',
        'department': '部门协助',
        'work': '工作处理'
    };
    const categoryText = categoryMap[task.category] || task.category;
    
    taskElement.innerHTML = `
        <div class="task-header">
            <div class="task-date">${formatDate(task.date)}</div>
            <span class="${priorityBadgeClass}">${priorityText}</span>
        </div>
        <div class="task-content">
            <div class="task-category">${categoryText} · 预计${task.estimatedDays}天</div>
            <div class="task-title">${task.title}</div>
            ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
            ${task.completed && task.completedAt ? 
                `<div class="task-completed-time">完成于：${new Date(task.completedAt).toLocaleDateString('zh-CN')}</div>` : ''}
        </div>
        <div class="task-actions">
            <button class="complete-btn" ${task.completed ? 'disabled' : ''} data-id="${task.id}">
                ${task.completed ? '已完成' : '标记完成'}
            </button>
        </div>
    `;
    
    // 绑定完成按钮事件
    const completeBtn = taskElement.querySelector('.complete-btn');
    if (!task.completed) {
        completeBtn.addEventListener('click', () => {
            completeTask(task.id);
        });
    }
    
    // 添加点击事件，显示任务详情
    taskElement.addEventListener('click', (e) => {
        // 如果点击的是按钮，不触发详情显示
        if (e.target.tagName === 'BUTTON') return;
        showTaskDetail(task.id);
    });
    
    return taskElement;
}

// 切换标签页
function switchTab(tabName) {
    // 更新标签按钮状态
    tabBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    
    // 显示对应标签内容
    if (tabName === 'pending') {
        pendingTasksTab.style.display = 'block';
        completedTasksTab.style.display = 'none';
    } else {
        pendingTasksTab.style.display = 'none';
        completedTasksTab.style.display = 'block';
    }
}

// 显示任务提醒
function showReminder() {
    const pendingTasks = tasks.filter(task => !task.completed);
    
    if (pendingTasks.length > 0) {
        reminderElement.classList.add('show');
        reminderCountElement.textContent = pendingTasks.length;
        
        // 5秒后自动隐藏提醒
        setTimeout(() => {
            reminderElement.classList.remove('show');
        }, 5000);
    }
}

// 关闭提醒
function closeReminder() {
    reminderElement.classList.remove('show');
}

// 绑定事件监听器
function bindEvents() {
    // 添加任务按钮点击事件
    addTaskBtn.addEventListener('click', addTask);
    
    // 标签切换事件
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });
    
    // 关闭提醒
    closeReminderBtn.addEventListener('click', closeReminder);
    
    // 关闭模态框
    closeModal.addEventListener('click', closeTaskDetail);
    modalCompleteBtn.addEventListener('click', () => {
        if (currentTaskId) {
            completeTask(currentTaskId);
        }
    });
    
    // 点击模态框外部关闭
    taskDetailModal.addEventListener('click', (e) => {
        if (e.target === taskDetailModal) {
            closeTaskDetail();
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && taskDetailModal.classList.contains('show')) {
            closeTaskDetail();
        }
    });
    
    // 回车键添加任务
    taskTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            addTask();
        }
    });
    
    // 搜索框输入事件 - 确保搜索功能正常工作// 搜索功能
    taskSearchInput.addEventListener('input', (e) => {
        searchTasks(e.target.value);
    });
    
    // 点击页面其他地方关闭搜索结果
    document.addEventListener('click', (e) => {
        const searchContainer = document.querySelector('.search-container');
        const searchResults = document.getElementById('searchResults');
        
        if (!searchContainer.contains(e.target)) {
            searchResults.classList.remove('show');
        }
    });
    
    // 日期选择器默认值处理
    taskDateInput.addEventListener('click', () => {
        if (!taskDateInput.value) {
            const today = new Date().toISOString().split('T')[0];
            taskDateInput.value = today;
        }
    });
    
    // 窗口焦点事件，显示提醒
    window.addEventListener('focus', showReminder);
    
    // 每日更新日期
    setInterval(updateCurrentDate, 60000);
}

// 初始化应用
window.addEventListener('DOMContentLoaded', initApp);