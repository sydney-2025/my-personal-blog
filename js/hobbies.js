/**
 * 兴趣爱好管理模块 - 现代化版本
 * 负责兴趣爱好的增删改查和展示
 */
class HobbiesManager {
    constructor() {
        this.hobbies = [];
        this.filteredHobbies = [];
        this.currentEditId = null;
        this.searchQuery = '';
        this.filterCategory = 'all';
        this.init();
    }

    /**
     * 初始化兴趣爱好模块
     */
    init() {
        try {
            console.log('兴趣爱好模块初始化开始');
            this.loadHobbies();
            this.bindEvents();
            this.renderHobbies();
            console.log('兴趣爱好模块初始化完成');
        } catch (error) {
            console.error('兴趣爱好模块初始化失败:', error);
            this.showError('初始化失败，请刷新页面重试');
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 搜索框事件 - 使用防抖
        const searchInput = document.getElementById('hobbySearch');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.searchQuery = e.target.value.trim();
                this.filterAndRenderHobbies();
            }, 300));
        }

        // 分类筛选事件
        const filterSelect = document.getElementById('hobbyFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                this.filterCategory = e.target.value;
                this.filterAndRenderHobbies();
            });
        }

        // 添加爱好按钮
        const addBtn = document.getElementById('addHobbyBtn');
        const createFirstBtn = document.getElementById('createFirstHobby');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddHobbyModal());
        }
        if (createFirstBtn) {
            createFirstBtn.addEventListener('click', () => this.showAddHobbyModal());
        }

        // 模态框相关事件
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const addHobbyForm = document.getElementById('addHobbyForm');

        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideAddHobbyModal());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideAddHobbyModal());
        }
        if (addHobbyForm) {
            addHobbyForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        // 点击模态框外部关闭
        const modal = document.getElementById('addHobbyModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideAddHobbyModal();
                }
            });
        }

        // 爱好卡片事件委托
        const hobbiesGrid = document.getElementById('hobbiesGrid');
        if (hobbiesGrid) {
            hobbiesGrid.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.edit-hobby');
                const deleteBtn = e.target.closest('.delete-hobby');

                if (editBtn) {
                    const hobbyId = editBtn.getAttribute('data-id');
                    this.editHobby(hobbyId);
                } else if (deleteBtn) {
                    const hobbyId = deleteBtn.getAttribute('data-id');
                    this.deleteHobby(hobbyId);
                }
            });
        }
    }

    /**
     * 加载兴趣爱好数据
     */
    loadHobbies() {
        try {
            if (!window.dataManager) {
                throw new Error('数据管理器未加载');
            }

            const data = window.dataManager.getModuleData('HOBBIES');
            this.hobbies = Array.isArray(data?.hobbies) ? data.hobbies : [];
            this.filteredHobbies = [...this.hobbies];
            
            console.log('兴趣爱好数据加载完成:', this.hobbies);
        } catch (error) {
            console.error('加载兴趣爱好数据失败:', error);
            this.hobbies = [];
            this.filteredHobbies = [];
        }
    }

    /**
     * 保存兴趣爱好数据
     */
    saveHobbies() {
        try {
            if (!window.dataManager) {
                throw new Error('数据管理器未加载');
            }

            window.dataManager.saveModuleData('HOBBIES', {
                hobbies: this.hobbies,
                lastUpdated: new Date().toISOString()
            });
            
            console.log('兴趣爱好数据保存成功');
            return true;
        } catch (error) {
            console.error('保存兴趣爱好数据失败:', error);
            this.showError('数据保存失败');
            return false;
        }
    }

    /**
     * 筛选和渲染爱好
     */
    filterAndRenderHobbies() {
        this.filteredHobbies = this.hobbies.filter(hobby => {
            // 搜索过滤
            const matchSearch = !this.searchQuery || 
                hobby.title?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                hobby.description?.toLowerCase().includes(this.searchQuery.toLowerCase());

            // 分类过滤
            const matchCategory = this.filterCategory === 'all' || 
                hobby.category === this.filterCategory;

            return matchSearch && matchCategory;
        });

        this.renderHobbies();
    }

    /**
     * 渲染兴趣爱好列表
     */
    renderHobbies() {
        const hobbiesGrid = document.getElementById('hobbiesGrid');
        const emptyState = document.getElementById('emptyState');

        if (!hobbiesGrid || !emptyState) {
            console.error('无法找到爱好容器元素');
            return;
        }

        if (this.filteredHobbies.length === 0) {
            hobbiesGrid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        hobbiesGrid.style.display = 'grid';

        // 按创建时间倒序排列
        const sortedHobbies = [...this.filteredHobbies].sort((a, b) => 
            new Date(b.startDate || b.createdAt) - new Date(a.startDate || a.createdAt)
        );

        hobbiesGrid.innerHTML = sortedHobbies.map(hobby => this.createHobbyCard(hobby)).join('');
    }

    /**
     * 创建爱好卡片HTML
     */
    createHobbyCard(hobby) {
        const safeTitle = this.escapeHtml(hobby.title || '未命名爱好');
        const safeDescription = this.escapeHtml(hobby.description || '');
        const category = hobby.category || 'other';
        const categoryName = this.getCategoryName(category);
        const level = hobby.level || 'beginner';
        const levelName = this.getLevelName(level);
        const stars = this.getLevelStars(level);
        const icon = this.getCategoryIcon(category);
        const startDate = hobby.startDate || hobby.createdAt || new Date().toISOString();
        const formattedDate = this.formatDate(startDate);

        return `
            <div class="hobby-card" data-id="${hobby.id}">
                <div class="hobby-card-header">
                    <div class="hobby-icon">${icon}</div>
                    <h3 class="hobby-name">${safeTitle}</h3>
                </div>
                <div class="hobby-card-content">
                    ${safeDescription ? `<p class="hobby-description">${safeDescription}</p>` : ''}
                    <div class="hobby-meta">
                        <span class="hobby-category">${categoryName}</span>
                        <div class="hobby-level">
                            <span class="hobby-level-stars">${stars}</span>
                            <span>${levelName}</span>
                        </div>
                    </div>
                    <div class="hobby-date">
                        📅 开始于 ${formattedDate}
                    </div>
                    <div class="hobby-actions">
                        <button class="hobby-action-btn primary edit-hobby" data-id="${hobby.id}">编辑</button>
                        <button class="hobby-action-btn danger delete-hobby" data-id="${hobby.id}">删除</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 显示添加爱好模态框
     */
    showAddHobbyModal(hobbyId = null) {
        const modal = document.getElementById('addHobbyModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('addHobbyForm');

        if (!modal || !modalTitle || !form) {
            console.error('模态框元素未找到');
            return;
        }

        this.currentEditId = hobbyId;
        
        if (hobbyId) {
            // 编辑模式
            const hobby = this.hobbies.find(h => h.id === hobbyId);
            if (!hobby) {
                this.showError('未找到要编辑的爱好');
                return;
            }

            modalTitle.textContent = '编辑兴趣爱好';
            document.getElementById('hobbyTitle').value = hobby.title || '';
            document.getElementById('hobbyCategory').value = hobby.category || 'other';
            document.getElementById('hobbyLevel').value = hobby.level || 'beginner';
            document.getElementById('hobbyDescription').value = hobby.description || '';
            document.getElementById('hobbyStartDate').value = hobby.startDate || '';
        } else {
            // 新建模式
            modalTitle.textContent = '添加兴趣爱好';
            form.reset();
            document.getElementById('hobbyStartDate').value = new Date().toISOString().split('T')[0];
        }

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    /**
     * 隐藏添加爱好模态框
     */
    hideAddHobbyModal() {
        const modal = document.getElementById('addHobbyModal');
        const form = document.getElementById('addHobbyForm');

        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
        if (form) {
            form.reset();
        }
        
        this.currentEditId = null;
    }

    /**
     * 处理表单提交
     */
    handleSubmit(e) {
        e.preventDefault();
        
        const title = document.getElementById('hobbyTitle')?.value.trim();
        const category = document.getElementById('hobbyCategory')?.value;
        const level = document.getElementById('hobbyLevel')?.value;
        const description = document.getElementById('hobbyDescription')?.value.trim();
        const startDate = document.getElementById('hobbyStartDate')?.value;

        // 验证必填字段
        if (!title) {
            this.showError('请输入爱好名称');
            return;
        }

        const hobbyData = {
            title,
            category: category || 'other',
            level: level || 'beginner',
            description: description || '',
            startDate: startDate || new Date().toISOString().split('T')[0]
        };

        if (this.currentEditId) {
            // 更新爱好
            this.updateHobby(this.currentEditId, hobbyData);
        } else {
            // 创建新爱好
            this.addHobby(hobbyData);
        }
    }

    /**
     * 添加新爱好
     */
    addHobby(hobbyData) {
        try {
            const newHobby = {
                id: this.generateId(),
                ...hobbyData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            this.hobbies.unshift(newHobby);
            
            if (this.saveHobbies()) {
                this.filterAndRenderHobbies();
                this.hideAddHobbyModal();
                this.showSuccess('兴趣爱好添加成功');
            }
        } catch (error) {
            console.error('添加爱好失败:', error);
            this.showError('添加爱好失败');
        }
    }

    /**
     * 更新爱好
     */
    updateHobby(hobbyId, hobbyData) {
        try {
            const hobbyIndex = this.hobbies.findIndex(h => h.id === hobbyId);
            if (hobbyIndex === -1) {
                this.showError('未找到要更新的爱好');
                return;
            }

            this.hobbies[hobbyIndex] = {
                ...this.hobbies[hobbyIndex],
                ...hobbyData,
                updatedAt: new Date().toISOString()
            };

            if (this.saveHobbies()) {
                this.filterAndRenderHobbies();
                this.hideAddHobbyModal();
                this.showSuccess('兴趣爱好更新成功');
            }
        } catch (error) {
            console.error('更新爱好失败:', error);
            this.showError('更新爱好失败');
        }
    }

    /**
     * 编辑爱好
     */
    editHobby(hobbyId) {
        this.showAddHobbyModal(hobbyId);
    }

    /**
     * 删除爱好
     */
    deleteHobby(hobbyId) {
        const hobby = this.hobbies.find(h => h.id === hobbyId);
        if (!hobby) {
            this.showError('未找到要删除的爱好');
            return;
        }

        if (confirm(`确定要删除"${hobby.title}"吗？此操作不可撤销。`)) {
            try {
                this.hobbies = this.hobbies.filter(h => h.id !== hobbyId);
                
                if (this.saveHobbies()) {
                    this.filterAndRenderHobbies();
                    this.showSuccess('兴趣爱好删除成功');
                }
            } catch (error) {
                console.error('删除爱好失败:', error);
                this.showError('删除爱好失败');
            }
        }
    }

    // 工具方法
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    generateId() {
        return 'hobby_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    escapeHtml(text) {
        if (text === null || text === undefined) {
            return '';
        }
        const str = String(text);
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;');
    }

    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return '未知日期';
        }
    }

    getCategoryName(category) {
        const categoryMap = {
            art: '艺术创作',
            sports: '体育运动',
            music: '音乐舞蹈',
            tech: '技术编程',
            reading: '阅读写作',
            cooking: '烹饪美食',
            travel: '旅行探索',
            other: '其他爱好'
        };
        return categoryMap[category] || '其他爱好';
    }

    getCategoryIcon(category) {
        const iconMap = {
            art: '🎨',
            sports: '⚽',
            music: '🎵',
            tech: '💻',
            reading: '📚',
            cooking: '🍳',
            travel: '✈️',
            other: '🌟'
        };
        return iconMap[category] || '🌟';
    }

    getLevelName(level) {
        const levelMap = {
            beginner: '初学者',
            intermediate: '中级',
            advanced: '高级',
            expert: '专家'
        };
        return levelMap[level] || '初学者';
    }

    getLevelStars(level) {
        const starMap = {
            beginner: '⭐',
            intermediate: '⭐⭐',
            advanced: '⭐⭐⭐',
            expert: '⭐⭐⭐⭐'
        };
        return starMap[level] || '⭐';
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
        // 简单的toast实现
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 24px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
        `;

        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6'
        };
        toast.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(toast);

        // 显示动画
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(0)';
        });

        // 自动移除
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// 初始化模块
document.addEventListener('DOMContentLoaded', function() {
    try {
        // 等待必要的依赖加载
        const initHobbies = () => {
            if (window.dataManager && window.placeholderGenerator) {
                window.hobbiesManager = new HobbiesManager();
                console.log('兴趣爱好管理器初始化成功');
            } else {
                console.log('等待依赖加载...');
                setTimeout(initHobbies, 100);
            }
        };

        initHobbies();
    } catch (error) {
        console.error('兴趣爱好页面初始化错误:', error);
    }
});