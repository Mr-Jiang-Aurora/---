/**
 * 待办事项清单应用
 * 功能：添加、删除、编辑、完成、筛选、清空待办事项
 * 数据持久化：使用LocalStorage存储数据
 * 作者: 学生
 * 日期: 2025.11.20
 */

// ==================== 全局变量 ====================

// 待办事项数据数组
let todos = [];

// 当前筛选状态：'all' | 'pending' | 'completed'
let currentFilter = 'all';

// 当前正在编辑的待办事项ID
let editingId = null;

// 确认对话框的回调函数
let confirmCallback = null;

// ==================== DOM元素获取 ====================

// 获取页面中的DOM元素
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const clearAllBtn = document.getElementById('clearAllBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const pendingCount = document.getElementById('pendingCount');
const currentDate = document.getElementById('currentDate');
const confirmModal = document.getElementById('confirmModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const confirmOk = document.getElementById('confirmOk');
const confirmCancel = document.getElementById('confirmCancel');
const toast = document.getElementById('toast');

// ==================== 工具函数 ====================

/**
 * 生成唯一ID
 * 使用时间戳和随机数组合，确保ID唯一性
 * @returns {string} 唯一ID字符串
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * 格式化当前日期
 * @returns {string} 格式化后的日期字符串
 */
function formatDate() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        weekday: 'long' 
    };
    return now.toLocaleDateString('zh-CN', options);
}

/**
 * 显示提示消息
 * @param {string} message - 提示消息内容
 * @param {string} type - 消息类型：'success' | 'error' | 'warning'
 */
function showToast(message, type = '') {
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    // 3秒后自动隐藏
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

/**
 * 显示确认对话框
 * @param {string} title - 对话框标题
 * @param {string} message - 对话框消息
 * @param {Function} callback - 确认后的回调函数
 */
function showConfirm(title, message, callback) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    confirmCallback = callback;
    confirmModal.classList.add('show');
}

/**
 * 隐藏确认对话框
 */
function hideConfirm() {
    confirmModal.classList.remove('show');
    confirmCallback = null;
}

// ==================== 数据持久化 ====================

/**
 * 从LocalStorage加载待办事项数据
 */
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        try {
            todos = JSON.parse(savedTodos);
        } catch (e) {
            console.error('加载数据失败:', e);
            todos = [];
        }
    }
}

/**
 * 将待办事项数据保存到LocalStorage
 */
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// ==================== 核心功能函数 ====================

/**
 * 添加新的待办事项
 */
function addTodo() {
    const text = todoInput.value.trim();
    
    // 验证输入
    if (!text) {
        showToast('请输入待办事项内容！', 'warning');
        todoInput.focus();
        return;
    }
    
    // 检查是否重复
    const isDuplicate = todos.some(todo => todo.text === text);
    if (isDuplicate) {
        showToast('该待办事项已存在！', 'warning');
        return;
    }
    
    // 创建新的待办事项对象
    const newTodo = {
        id: generateId(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // 添加到数组开头（最新的在最前面）
    todos.unshift(newTodo);
    
    // 保存并渲染
    saveTodos();
    renderTodos();
    
    // 清空输入框
    todoInput.value = '';
    todoInput.focus();
    
    showToast('添加成功！', 'success');
}

/**
 * 删除指定的待办事项
 * @param {string} id - 待办事项ID
 */
function deleteTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    showConfirm(
        '删除确认',
        `确定要删除"${todo.text}"吗？`,
        () => {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            renderTodos();
            showToast('删除成功！', 'success');
        }
    );
}

/**
 * 切换待办事项的完成状态
 * @param {string} id - 待办事项ID
 */
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        
        if (todo.completed) {
            showToast('已标记为完成！', 'success');
        }
    }
}

/**
 * 进入编辑模式
 * @param {string} id - 待办事项ID
 */
function editTodo(id) {
    editingId = id;
    renderTodos();
    
    // 聚焦到编辑输入框
    const editInput = document.querySelector('.edit-input');
    if (editInput) {
        editInput.focus();
        // 将光标移到文本末尾
        editInput.setSelectionRange(editInput.value.length, editInput.value.length);
    }
}

/**
 * 保存编辑内容
 * @param {string} id - 待办事项ID
 * @param {string} newText - 新的文本内容
 */
function saveEdit(id, newText) {
    const text = newText.trim();
    
    if (!text) {
        showToast('内容不能为空！', 'warning');
        return;
    }
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = text;
        saveTodos();
    }
    
    editingId = null;
    renderTodos();
    showToast('修改成功！', 'success');
}

/**
 * 取消编辑
 */
function cancelEdit() {
    editingId = null;
    renderTodos();
}

/**
 * 清空所有待办事项
 */
function clearAll() {
    if (todos.length === 0) {
        showToast('暂无待办事项可清空', 'warning');
        return;
    }
    
    showConfirm(
        '清空确认',
        '确定要清空所有待办事项吗？此操作不可恢复！',
        () => {
            todos = [];
            saveTodos();
            renderTodos();
            showToast('已清空所有待办事项！', 'success');
        }
    );
}

/**
 * 清除已完成的待办事项
 */
function clearCompleted() {
    const completedTodos = todos.filter(t => t.completed);
    
    if (completedTodos.length === 0) {
        showToast('暂无已完成的待办事项', 'warning');
        return;
    }
    
    showConfirm(
        '清除确认',
        `确定要清除 ${completedTodos.length} 个已完成的待办事项吗？`,
        () => {
            todos = todos.filter(t => !t.completed);
            saveTodos();
            renderTodos();
            showToast('已清除完成的待办事项！', 'success');
        }
    );
}

/**
 * 设置筛选条件
 * @param {string} filter - 筛选类型
 */
function setFilter(filter) {
    currentFilter = filter;
    
    // 更新筛选按钮的激活状态
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTodos();
}

// ==================== 渲染函数 ====================

/**
 * 根据筛选条件获取待办事项
 * @returns {Array} 筛选后的待办事项数组
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'pending':
            return todos.filter(t => !t.completed);
        case 'completed':
            return todos.filter(t => t.completed);
        default:
            return todos;
    }
}

/**
 * 更新统计数据
 */
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    
    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
}

/**
 * 渲染待办事项列表
 */
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    // 清空列表
    todoList.innerHTML = '';
    
    // 显示或隐藏空状态
    if (filteredTodos.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
        
        // 渲染每个待办事项
        filteredTodos.forEach(todo => {
            const li = createTodoElement(todo);
            todoList.appendChild(li);
        });
    }
    
    // 更新统计数据
    updateStats();
}

/**
 * 创建待办事项DOM元素
 * @param {Object} todo - 待办事项对象
 * @returns {HTMLElement} li元素
 */
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' completed' : ''}`;
    li.dataset.id = todo.id;
    
    // 判断是否处于编辑模式
    if (editingId === todo.id) {
        // 编辑模式的HTML
        li.innerHTML = `
            <input 
                type="text" 
                class="edit-input" 
                value="${escapeHtml(todo.text)}"
                maxlength="50"
            >
            <div class="todo-actions" style="opacity: 1;">
                <button class="btn btn-sm btn-add save-btn">
                    <i class="fas fa-check"></i> 保存
                </button>
                <button class="btn btn-sm btn-secondary cancel-btn">
                    <i class="fas fa-times"></i> 取消
                </button>
            </div>
        `;
        
        // 绑定编辑模式的事件
        const editInput = li.querySelector('.edit-input');
        const saveBtn = li.querySelector('.save-btn');
        const cancelBtn = li.querySelector('.cancel-btn');
        
        // 保存按钮点击事件
        saveBtn.addEventListener('click', () => {
            saveEdit(todo.id, editInput.value);
        });
        
        // 取消按钮点击事件
        cancelBtn.addEventListener('click', cancelEdit);
        
        // 输入框回车保存，Esc取消
        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                saveEdit(todo.id, editInput.value);
            } else if (e.key === 'Escape') {
                cancelEdit();
            }
        });
    } else {
        // 正常显示模式的HTML
        li.innerHTML = `
            <div class="checkbox-wrapper">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                >
            </div>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <div class="todo-actions">
                <button class="btn btn-sm btn-edit edit-btn" title="编辑">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-delete delete-btn" title="删除">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // 绑定正常模式的事件
        const checkbox = li.querySelector('.todo-checkbox');
        const editBtn = li.querySelector('.edit-btn');
        const deleteBtn = li.querySelector('.delete-btn');
        
        // 复选框点击事件 - 切换完成状态
        checkbox.addEventListener('change', () => {
            toggleTodo(todo.id);
        });
        
        // 编辑按钮点击事件
        editBtn.addEventListener('click', () => {
            editTodo(todo.id);
        });
        
        // 删除按钮点击事件
        deleteBtn.addEventListener('click', () => {
            deleteTodo(todo.id);
        });
        
        // 双击文本进入编辑模式
        const todoText = li.querySelector('.todo-text');
        todoText.addEventListener('dblclick', () => {
            if (!todo.completed) {
                editTodo(todo.id);
            }
        });
    }
    
    return li;
}

/**
 * HTML转义，防止XSS攻击
 * @param {string} text - 原始文本
 * @returns {string} 转义后的文本
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== 事件绑定 ====================

/**
 * 初始化事件监听
 */
function initEventListeners() {
    // 添加按钮点击事件
    addBtn.addEventListener('click', addTodo);
    
    // 输入框回车添加
    todoInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    
    // 清空所有按钮
    clearAllBtn.addEventListener('click', clearAll);
    
    // 清除已完成按钮
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    // 筛选按钮点击事件
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });
    
    // 确认对话框 - 确定按钮
    confirmOk.addEventListener('click', () => {
        if (confirmCallback) {
            confirmCallback();
        }
        hideConfirm();
    });
    
    // 确认对话框 - 取消按钮
    confirmCancel.addEventListener('click', hideConfirm);
    
    // 点击模态框背景关闭
    confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) {
            hideConfirm();
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && confirmModal.classList.contains('show')) {
            hideConfirm();
        }
    });
}

// ==================== 初始化 ====================

/**
 * 应用初始化
 */
function init() {
    // 显示当前日期
    currentDate.textContent = formatDate();
    
    // 加载保存的数据
    loadTodos();
    
    // 初始化事件监听
    initEventListeners();
    
    // 首次渲染
    renderTodos();
    
    // 聚焦到输入框
    todoInput.focus();
    
    console.log('待办事项应用已初始化');
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', init);
