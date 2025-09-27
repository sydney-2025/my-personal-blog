/**
 * 读书模块管理器
 * 负责管理书单和读书笔记的增删改查操作
 */
class ReadingManager {
    constructor() {
        this.books = [];
        this.currentBookId = null;
        this.searchTerm = '';
        this.filterStatus = 'all';
        
        // 不在构造函数中调用 init，由外部显式调用
        console.log('ReadingManager 构造函数执行完成');
    }

    /**
     * 初始化读书模块
     */
    init() {
        try {
            console.log('开始初始化ReadingManager...');
            this.loadBooks();
            this.bindEvents();
            this.renderBooks();
            console.log('ReadingManager初始化完成');
        } catch (error) {
            console.error('ReadingManager初始化失败:', error);
            if (window.uiManager) {
                window.uiManager.showToast('读书模块初始化失败，请刷新页面', 'error');
            }
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 搜索输入框事件
        const searchInput = document.getElementById('bookSearch');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce(() => {
                this.searchBooks();
            }, 300));
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchBooks();
                }
            });
        }

        // 筛选器事件
        const filterSelect = document.getElementById('bookFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', () => {
                this.filterBooks();
            });
        }
    }

    /**
     * 加载书单数据
     */
    loadBooks() {
        try {
            console.log('开始加载书单数据...');
            
            const dataManager = window.dataManager;
            let booksData = null;
            
            if (dataManager) {
                const moduleData = dataManager.getModuleData('READING');
                // 如果是新的数据结构（包含 books 字段）
                if (moduleData && moduleData.books) {
                    booksData = moduleData.books;
                } else if (Array.isArray(moduleData)) {
                    // 旧的数据结构（直接是数组）
                    booksData = moduleData;
                } else {
                    booksData = [];
                }
            } else {
                // 降级到 localStorage
                const stored = localStorage.getItem('reading_books');
                if (stored) {
                    const parsed = JSON.parse(stored);
                    booksData = Array.isArray(parsed) ? parsed : (parsed.books || []);
                } else {
                    booksData = [];
                }
            }
            
            // 验证和清理数据
            this.books = Array.isArray(booksData) ? booksData.filter(book => {
                return book && typeof book === 'object' && book.title;
            }) : [];
            
            console.log(`加载了 ${this.books.length} 本书的数据`);
            
        } catch (error) {
            console.error('加载书单数据失败:', error);
            this.books = [];
        }
    }

    /**
     * 保存书单数据
     */
    saveBooks() {
        try {
            const dataManager = window.dataManager;
            if (dataManager) {
                dataManager.saveModuleData('READING', this.books);
            } else {
                localStorage.setItem('reading_books', JSON.stringify(this.books));
            }
        } catch (error) {
            console.error('保存书单数据失败:', error);
        }
    }

    /**
     * 渲染书单列表
     */
    renderBooks() {
        try {
            const booksGrid = document.getElementById('booksGrid');
            const emptyState = document.getElementById('emptyState');
            
            if (!booksGrid || !emptyState) {
                console.error('找不到必要的DOM元素');
                return;
            }

            // 过滤书单
            const filteredBooks = this.getFilteredBooks();

            if (filteredBooks.length === 0) {
                booksGrid.style.display = 'none';
                emptyState.style.display = 'block';
                return;
            }

            booksGrid.style.display = 'grid';
            emptyState.style.display = 'none';

            // 生成书单卡片HTML
            booksGrid.innerHTML = filteredBooks.map(book => this.createBookCard(book)).join('');
        } catch (error) {
            console.error('渲染书单列表失败:', error);
            if (window.uiManager) {
                window.uiManager.showToast('显示书单失败', 'error');
            }
        }
    }

    /**
     * 获取过滤后的书单
     * @returns {Array} 过滤后的书单数组
     */
    getFilteredBooks() {
        try {
            // 确保 books 是数组
            if (!Array.isArray(this.books)) {
                console.warn('书单数据不是数组，重置为空数组');
                this.books = [];
                return [];
            }
            
            // 过滤掉无效的书单数据
            let filtered = this.books.filter(book => {
                return book && typeof book === 'object' && book.title;
            });

            // 状态筛选
            if (this.filterStatus && this.filterStatus !== 'all') {
                filtered = filtered.filter(book => book.status === this.filterStatus);
            }

            // 搜索筛选
            if (this.searchTerm && this.searchTerm.trim()) {
                const term = this.searchTerm.toLowerCase();
                filtered = filtered.filter(book => {
                    const title = (book.title || '').toLowerCase();
                    const author = (book.author || '').toLowerCase();
                    const notes = (book.notes || '').toLowerCase();
                    
                    return title.includes(term) || author.includes(term) || notes.includes(term);
                });
            }

            return filtered;
        } catch (error) {
            console.error('过滤书单数据失败:', error);
            return [];
        }
    }

    /**
     * 创建书单卡片HTML
     * @param {Object} book 书单对象
     * @returns {string} 书单卡片HTML
     */
    createBookCard(book) {
        // 验证书单数据
        if (!book || typeof book !== 'object') {
            console.warn('无效的书单数据:', book);
            return '';
        }
        
        // 确保必要字段存在
        const title = book.title || '未知书名';
        const author = book.author || '';
        const status = book.status || 'planned';
        const progress = Math.max(0, Math.min(100, parseInt(book.progress) || 0));
        const rating = book.rating ? parseInt(book.rating) : null;
        const notes = book.notes || '';
        const id = book.id || Utils.generateId();
        
        const statusText = {
            'planned': '计划阅读',
            'reading': '正在阅读',
            'finished': '已读完'
        }[status] || '未知状态';

        const statusClass = {
            'planned': 'status-planned',
            'reading': 'status-reading',
            'finished': 'status-finished'
        }[status] || 'status-planned';

        const ratingStars = rating ? '★'.repeat(Math.max(1, Math.min(5, rating))) : '未评分';

        return `
            <div class="book-card" data-book-id="${this.escapeHtml(id)}">
                <div class="book-card-header">
                    <div class="book-cover">
                        <svg width="60" height="80" viewBox="0 0 60 80" fill="currentColor">
                            <rect width="60" height="80" fill="var(--primary-color)" opacity="0.1"/>
                            <rect x="10" y="15" width="40" height="50" fill="var(--primary-color)" opacity="0.3"/>
                            <text x="30" y="45" text-anchor="middle" fill="var(--primary-color)" font-size="12">📚</text>
                        </svg>
                    </div>
                    <div class="book-info">
                        <h3 class="book-title">${this.escapeHtml(title)}</h3>
                        <p class="book-author">${author ? this.escapeHtml(author) : '未知作者'}</p>
                        <div class="book-meta">
                            <span class="status-badge ${statusClass}">${statusText}</span>
                            <span class="rating">${ratingStars}</span>
                        </div>
                    </div>
                </div>
                <div class="book-card-body">
                    <div class="progress-container">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <span class="progress-text">${progress}%</span>
                    </div>
                    ${notes ? `<p class="book-notes">${this.escapeHtml(notes.substring(0, 100))}${notes.length > 100 ? '...' : ''}</p>` : ''}
                </div>
                <div class="book-card-actions">
                    <button class="btn btn-sm btn-primary" onclick="ReadingManager.viewBook('${this.escapeHtml(id)}')">查看详情</button>
                    <button class="btn btn-sm btn-secondary" onclick="ReadingManager.editBook('${this.escapeHtml(id)}')">编辑</button>
                    <button class="btn btn-sm btn-danger" onclick="ReadingManager.deleteBook('${this.escapeHtml(id)}')">删除</button>
                </div>
            </div>
        `;
    }

    /**
     * HTML转义函数
     * @param {string} text 需要转义的文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        if (text === null || text === undefined) {
            return '';
        }
        
        // 转换为字符串
        const str = String(text);
        
        // 简单的HTML转义
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;');
    }

    /**
     * 搜索书单
     */
    searchBooks() {
        const searchInput = document.getElementById('bookSearch');
        if (searchInput) {
            this.searchTerm = searchInput.value.trim();
            this.renderBooks();
        }
    }

    /**
     * 筛选书单
     */
    filterBooks() {
        const filterSelect = document.getElementById('bookFilter');
        if (filterSelect) {
            this.filterStatus = filterSelect.value;
            this.renderBooks();
        }
    }

    /**
     * 显示添加书单模态框
     */
    static showAddBookModal() {
        const modal = document.getElementById('addBookModal');
        if (modal) {
            modal.style.display = 'flex';
            document.getElementById('bookTitle').focus();
        }
    }

    /**
     * 隐藏添加书单模态框
     */
    static hideAddBookModal() {
        const modal = document.getElementById('addBookModal');
        if (modal) {
            modal.style.display = 'none';
            document.getElementById('addBookForm').reset();
        }
    }

    /**
     * 添加新书单
     * @param {Event} event 表单提交事件
     */
    static addBook(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const title = document.getElementById('bookTitle').value.trim();
        const author = document.getElementById('bookAuthor').value.trim();
        const status = document.getElementById('bookStatus').value;
        const progress = parseInt(document.getElementById('bookProgress').value) || 0;
        const rating = document.getElementById('bookRating').value;
        const notes = document.getElementById('bookNotes').value.trim();

        if (!title) {
            window.uiManager.showToast('请输入书名', 'error');
            return;
        }

        const newBook = {
            id: Utils.generateId(),
            title: title,
            author: author || '',
            status: status,
            progress: Math.min(Math.max(progress, 0), 100),
            rating: rating ? parseInt(rating) : null,
            notes: notes,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        window.readingManager.books.push(newBook);
        window.readingManager.saveBooks();
        window.readingManager.renderBooks();
        
        this.hideAddBookModal();
        window.uiManager.showToast('书单添加成功', 'success');
    }

    /**
     * 查看书单详情
     * @param {string} bookId 书单ID
     */
    static viewBook(bookId) {
        // 这里可以跳转到书单详情页面
        // 暂时先显示一个提示
        const book = window.readingManager.books.find(b => b.id === bookId);
        if (book) {
            window.uiManager.showModal('书单详情', `
                <h3>${book.title}</h3>
                <p><strong>作者:</strong> ${book.author || '未知作者'}</p>
                <p><strong>状态:</strong> ${{
                    'planned': '计划阅读',
                    'reading': '正在阅读',
                    'finished': '已读完'
                }[book.status]}</p>
                <p><strong>进度:</strong> ${book.progress || 0}%</p>
                <p><strong>评分:</strong> ${book.rating ? '★'.repeat(book.rating) : '未评分'}</p>
                ${book.notes ? `<p><strong>简介:</strong><br>${book.notes}</p>` : ''}
            `);
        }
    }

    /**
     * 编辑书单
     * @param {string} bookId 书单ID
     */
    static editBook(bookId) {
        const book = window.readingManager.books.find(b => b.id === bookId);
        if (!book) return;

        // 这里可以跳转到编辑页面
        // 暂时先显示编辑模态框
        window.uiManager.showModal('编辑书单', `
            <form id="editBookForm">
                <div class="form-group">
                    <label>书名</label>
                    <input type="text" value="${book.title}" class="form-input" id="editBookTitle">
                </div>
                <div class="form-group">
                    <label>作者</label>
                    <input type="text" value="${book.author || ''}" class="form-input" id="editBookAuthor">
                </div>
                <div class="form-group">
                    <label>状态</label>
                    <select class="form-select" id="editBookStatus">
                        <option value="planned" ${book.status === 'planned' ? 'selected' : ''}>计划阅读</option>
                        <option value="reading" ${book.status === 'reading' ? 'selected' : ''}>正在阅读</option>
                        <option value="finished" ${book.status === 'finished' ? 'selected' : ''}>已读完</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>进度 (0-100)</label>
                    <input type="number" value="${book.progress || 0}" min="0" max="100" class="form-input" id="editBookProgress">
                </div>
            </form>
        `, [
            {
                text: '取消',
                type: 'secondary',
                onClick: () => window.uiManager.hideModal()
            },
            {
                text: '保存',
                type: 'primary',
                onClick: () => {
                    const title = document.getElementById('editBookTitle').value.trim();
                    const author = document.getElementById('editBookAuthor').value.trim();
                    const status = document.getElementById('editBookStatus').value;
                    const progress = parseInt(document.getElementById('editBookProgress').value) || 0;

                    if (!title) {
                        window.uiManager.showToast('请输入书名', 'error');
                        return;
                    }

                    book.title = title;
                    book.author = author;
                    book.status = status;
                    book.progress = Math.min(Math.max(progress, 0), 100);
                    book.updatedAt = new Date().toISOString();

                    window.readingManager.saveBooks();
                    window.readingManager.renderBooks();
                    window.uiManager.hideModal();
                    window.uiManager.showToast('书单更新成功', 'success');
                }
            }
        ]);
    }

    /**
     * 删除书单
     * @param {string} bookId 书单ID
     */
    static deleteBook(bookId) {
        const book = window.readingManager.books.find(b => b.id === bookId);
        if (!book) return;

        window.uiManager.showConfirmModal(
            '确认删除',
            `确定要删除书单"${book.title}"吗？此操作不可撤销。`,
            () => {
                window.readingManager.books = window.readingManager.books.filter(b => b.id !== bookId);
                window.readingManager.saveBooks();
                window.readingManager.renderBooks();
                window.uiManager.showToast('书单删除成功', 'success');
            }
        );
    }
}

// 创建全局实例
let readingManagerInstance = null;

// 初始化函数
function initReadingManager() {
    try {
        if (!readingManagerInstance) {
            readingManagerInstance = new ReadingManager();
            window.readingManager = readingManagerInstance;
        }
        return readingManagerInstance;
    } catch (error) {
        console.error('ReadingManager初始化失败:', error);
        return null;
    }
}

// 导出静态方法供HTML调用
window.ReadingManager = {
    init: () => {
        const manager = initReadingManager();
        if (manager) {
            manager.init();
        }
    },
    showAddBookModal: ReadingManager.showAddBookModal,
    hideAddBookModal: ReadingManager.hideAddBookModal,
    addBook: ReadingManager.addBook,
    searchBooks: () => {
        if (window.readingManager) {
            window.readingManager.searchBooks();
        }
    },
    filterBooks: () => {
        if (window.readingManager) {
            window.readingManager.filterBooks();
        }
    },
    viewBook: ReadingManager.viewBook,
    editBook: ReadingManager.editBook,
    deleteBook: ReadingManager.deleteBook
};