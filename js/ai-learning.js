/**
 * AI学习管理模块 - 现代化版本
 * 负责AI学习记录的增删改查和展示
 */
class AiLearningManager {
    constructor() {
        this.aiRecords = [];
        this.filteredRecords = [];
        this.currentEditId = null;
        this.searchQuery = '';
        this.filterCategory = 'all';
        this.init();
    }

    /**
     * 初始化AI学习模块
     */
    init() {
        try {
            console.log('AI学习模块初始化开始');
            this.loadAiRecords();
            this.bindEvents();
            this.renderAiRecords();
            console.log('AI学习模块初始化完成');
        } catch (error) {
            console.error('AI学习模块初始化失败:', error);
            this.showError('初始化失败，请刷新页面重试');
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 搜索框事件 - 使用防抖
        const searchInput = document.getElementById('aiSearch');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.searchQuery = e.target.value.trim();
                this.filterAndRenderRecords();
            }, 300));
        }

        // 分类筛选事件
        const filterSelect = document.getElementById('aiFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                this.filterCategory = e.target.value;
                this.filterAndRenderRecords();
            });
        }

        // 添加AI学习记录按钮
        const addBtn = document.getElementById('addAiBtn');
        const createFirstBtn = document.getElementById('createFirstAi');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddAiModal());
        }
        if (createFirstBtn) {
            createFirstBtn.addEventListener('click', () => this.showAddAiModal());
        }

        // 模态框相关事件
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const addAiForm = document.getElementById('addAiForm');

        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideAddAiModal());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideAddAiModal());
        }
        if (addAiForm) {
            addAiForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        // 点击模态框外部关闭
        const modal = document.getElementById('addAiModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideAddAiModal();
                }
            });
        }

        // AI记录卡片事件委托
        const aiGrid = document.getElementById('aiGrid');
        if (aiGrid) {
            aiGrid.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.edit-ai');
                const deleteBtn = e.target.closest('.delete-ai');

                if (editBtn) {
                    const recordId = editBtn.getAttribute('data-id');
                    this.editAiRecord(recordId);
                } else if (deleteBtn) {
                    const recordId = deleteBtn.getAttribute('data-id');
                    this.deleteAiRecord(recordId);
                }
            });
        }
    }

    /**
     * 加载AI学习数据
     */
    loadAiRecords() {
        try {
            if (!window.dataManager) {
                throw new Error('数据管理器未加载');
            }

            const data = window.dataManager.getModuleData('AI_LEARNING');
            this.aiRecords = Array.isArray(data?.records) ? data.records : [];
            this.filteredRecords = [...this.aiRecords];
            
            console.log('AI学习数据加载完成:', this.aiRecords);
        } catch (error) {
            console.error('加载AI学习数据失败:', error);
            this.aiRecords = [];
            this.filteredRecords = [];
        }
    }

    /**
     * 保存AI学习数据
     */
    saveAiRecords() {
        try {
            if (!window.dataManager) {
                throw new Error('数据管理器未加载');
            }

            window.dataManager.saveModuleData('AI_LEARNING', {
                records: this.aiRecords,
                lastUpdated: new Date().toISOString()
            });
            
            console.log('AI学习数据保存成功');
            return true;
        } catch (error) {
            console.error('保存AI学习数据失败:', error);
            this.showError('数据保存失败');
            return false;
        }
    }

    /**
     * 筛选和渲染AI记录
     */
    filterAndRenderRecords() {
        this.filteredRecords = this.aiRecords.filter(record => {
            // 搜索过滤
            const matchSearch = !this.searchQuery || 
                record.title?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                record.content?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                record.resources?.toLowerCase().includes(this.searchQuery.toLowerCase());

            // 分类过滤
            const matchCategory = this.filterCategory === 'all' || 
                record.category === this.filterCategory;

            return matchSearch && matchCategory;
        });

        this.renderAiRecords();
    }

    /**
     * 渲染AI学习记录列表
     */
    renderAiRecords() {
        const aiGrid = document.getElementById('aiGrid');
        const emptyState = document.getElementById('emptyState');

        if (!aiGrid || !emptyState) {
            console.error('无法找到AI记录容器元素');
            return;
        }

        if (this.filteredRecords.length === 0) {
            aiGrid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        aiGrid.style.display = 'grid';

        // 按日期倒序排列
        const sortedRecords = [...this.filteredRecords].sort((a, b) => 
            new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
        );

        aiGrid.innerHTML = sortedRecords.map(record => this.createAiCard(record)).join('');
    }

    /**
     * 创建AI学习记录卡片HTML
     */
    createAiCard(record) {
        const safeTitle = this.escapeHtml(record.title || '未命名学习记录');
        const safeContent = this.escapeHtml(record.content || '');
        const category = record.category || 'other';
        const categoryName = this.getCategoryName(category);
        const difficulty = record.difficulty || 'beginner';
        const difficultyName = this.getDifficultyName(difficulty);
        const progress = record.progress || 'planning';
        const progressName = this.getProgressName(progress);
        const progressColor = this.getProgressColor(progress);
        const icon = this.getCategoryIcon(category);
        const date = record.date || record.createdAt || new Date().toISOString();
        const formattedDate = this.formatDate(date);

        return `
            <div class="ai-card" data-id="${record.id}">
                <div class="ai-card-header">
                    <div class="ai-icon">${icon}</div>
                    <div class="ai-card-meta">
                        <span class="ai-category">${categoryName}</span>
                        <span class="ai-difficulty">${difficultyName}</span>
                    </div>
                </div>
                <div class="ai-card-content">
                    <h3 class="ai-title">${safeTitle}</h3>
                    ${safeContent ? `<p class="ai-content">${safeContent}</p>` : ''}
                    <div class="ai-progress-section">
                        <span class="ai-progress-label">进度状态:</span>
                        <span class="ai-progress ${progressColor}">${progressName}</span>
                    </div>
                    <div class="ai-date">
                        📅 ${formattedDate}
                    </div>
                    ${record.resources ? `
                        <div class="ai-resources">
                            <span class="ai-resources-label">🔗 相关资源:</span>
                            <a href="${record.resources}" target="_blank" class="ai-link">${this.truncateText(record.resources, 30)}</a>
                        </div>
                    ` : ''}
                    <div class="ai-actions">
                        <button class="ai-action-btn primary edit-ai" data-id="${record.id}">编辑</button>
                        <button class="ai-action-btn danger delete-ai" data-id="${record.id}">删除</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 显示添加AI记录模态框
     */
    showAddAiModal(recordId = null) {
        const modal = document.getElementById('addAiModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('addAiForm');

        if (!modal || !modalTitle || !form) {
            console.error('模态框元素未找到');
            return;
        }

        this.currentEditId = recordId;
        
        if (recordId) {
            // 编辑模式
            const record = this.aiRecords.find(r => r.id === recordId);
            if (!record) {
                this.showError('未找到要编辑的学习记录');
                return;
            }

            modalTitle.textContent = '编辑AI学习记录';
            document.getElementById('aiTitle').value = record.title || '';
            document.getElementById('aiCategory').value = record.category || 'machine-learning';
            document.getElementById('aiDifficulty').value = record.difficulty || 'beginner';
            document.getElementById('aiProgress').value = record.progress || 'planning';
            document.getElementById('aiContent').value = record.content || '';
            document.getElementById('aiResources').value = record.resources || '';
            document.getElementById('aiDate').value = record.date || '';
        } else {
            // 新建模式
            modalTitle.textContent = '添加AI学习记录';
            form.reset();
            document.getElementById('aiDate').value = new Date().toISOString().split('T')[0];
        }

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    /**
     * 隐藏添加AI记录模态框
     */
    hideAddAiModal() {
        const modal = document.getElementById('addAiModal');
        const form = document.getElementById('addAiForm');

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
        
        const title = document.getElementById('aiTitle')?.value.trim();
        const category = document.getElementById('aiCategory')?.value;
        const difficulty = document.getElementById('aiDifficulty')?.value;
        const progress = document.getElementById('aiProgress')?.value;
        const content = document.getElementById('aiContent')?.value.trim();
        const resources = document.getElementById('aiResources')?.value.trim();
        const date = document.getElementById('aiDate')?.value;

        // 验证必填字段
        if (!title) {
            this.showError('请输入学习主题');
            return;
        }

        const recordData = {
            title,
            category: category || 'machine-learning',
            difficulty: difficulty || 'beginner',
            progress: progress || 'planning',
            content: content || '',
            resources: resources || '',
            date: date || new Date().toISOString().split('T')[0]
        };

        if (this.currentEditId) {
            // 更新记录
            this.updateAiRecord(this.currentEditId, recordData);
        } else {
            // 创建新记录
            this.addAiRecord(recordData);
        }
    }

    /**
     * 添加新AI学习记录
     */
    addAiRecord(recordData) {
        try {
            const newRecord = {
                id: this.generateId(),
                ...recordData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            this.aiRecords.unshift(newRecord);
            
            if (this.saveAiRecords()) {
                this.filterAndRenderRecords();
                this.hideAddAiModal();
                this.showSuccess('AI学习记录添加成功');
            }
        } catch (error) {
            console.error('添加AI学习记录失败:', error);
            this.showError('添加记录失败');
        }
    }

    /**
     * 更新AI学习记录
     */
    updateAiRecord(recordId, recordData) {
        try {
            const recordIndex = this.aiRecords.findIndex(r => r.id === recordId);
            if (recordIndex === -1) {
                this.showError('未找到要更新的记录');
                return;
            }

            this.aiRecords[recordIndex] = {
                ...this.aiRecords[recordIndex],
                ...recordData,
                updatedAt: new Date().toISOString()
            };

            if (this.saveAiRecords()) {
                this.filterAndRenderRecords();
                this.hideAddAiModal();
                this.showSuccess('AI学习记录更新成功');
            }
        } catch (error) {
            console.error('更新AI学习记录失败:', error);
            this.showError('更新记录失败');
        }
    }

    /**
     * 编辑AI学习记录
     */
    editAiRecord(recordId) {
        this.showAddAiModal(recordId);
    }

    /**
     * 删除AI学习记录
     */
    deleteAiRecord(recordId) {
        const record = this.aiRecords.find(r => r.id === recordId);
        if (!record) {
            this.showError('未找到要删除的记录');
            return;
        }

        if (confirm(`确定要删除学习记录"${record.title}"吗？此操作不可撤销。`)) {
            try {
                this.aiRecords = this.aiRecords.filter(r => r.id !== recordId);
                
                if (this.saveAiRecords()) {
                    this.filterAndRenderRecords();
                    this.showSuccess('AI学习记录删除成功');
                }
            } catch (error) {
                console.error('删除AI学习记录失败:', error);
                this.showError('删除记录失败');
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
        return 'ai_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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
            'machine-learning': '机器学习',
            'deep-learning': '深度学习',
            'nlp': '自然语言处理',
            'computer-vision': '计算机视觉',
            'reinforcement-learning': '强化学习',
            'ai-tools': 'AI工具',
            'papers': '论文阅读',
            'projects': '项目实践',
            'other': '其他'
        };
        return categoryMap[category] || '其他';
    }

    getCategoryIcon(category) {
        const iconMap = {
            'machine-learning': '🤖',
            'deep-learning': '🧠',
            'nlp': '💬',
            'computer-vision': '👁️',
            'reinforcement-learning': '🎯',
            'ai-tools': '🔧',
            'papers': '📄',
            'projects': '⚡',
            'other': '💡'
        };
        return iconMap[category] || '💡';
    }

    getDifficultyName(difficulty) {
        const difficultyMap = {
            beginner: '初级',
            intermediate: '中级',
            advanced: '高级',
            expert: '专家'
        };
        return difficultyMap[difficulty] || '初级';
    }

    getProgressName(progress) {
        const progressMap = {
            planning: '计划中',
            learning: '学习中',
            practicing: '实践中',
            completed: '已完成'
        };
        return progressMap[progress] || '计划中';
    }

    getProgressColor(progress) {
        const colorMap = {
            planning: 'progress-planning',
            learning: 'progress-learning',
            practicing: 'progress-practicing',
            completed: 'progress-completed'
        };
        return colorMap[progress] || 'progress-planning';
    }

    truncateText(text, maxLength) {
        if (!text || text.length <= maxLength) {
            return text;
        }
        return text.substring(0, maxLength) + '...';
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
        const initAiLearning = () => {
            if (window.dataManager && window.placeholderGenerator) {
                window.aiLearningManager = new AiLearningManager();
                console.log('AI学习管理器初始化成功');
            } else {
                console.log('等待依赖加载...');
                setTimeout(initAiLearning, 100);
            }
        };

        initAiLearning();
    } catch (error) {
        console.error('AI学习页面初始化错误:', error);
    }
});