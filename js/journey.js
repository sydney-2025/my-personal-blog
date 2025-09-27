/**
 * 旅行足迹管理模块
 * 负责旅行记录的管理和展示
 */
class JourneyManager {
    constructor() {
        this.journeys = [];
        this.filteredJourneys = [];
        this.searchTerm = '';
        this.filterStatus = 'all';
    }

    /**
     * 初始化旅行足迹模块
     */
    static init() {
        try {
            console.log('旅行足迹模块初始化开始');
            
            if (!window.journeyManager) {
                window.journeyManager = new JourneyManager();
            }
            
            window.journeyManager.loadJourneys();
            window.journeyManager.bindEvents();
            window.journeyManager.renderJourneys();
            
            console.log('旅行足迹模块初始化完成');
        } catch (error) {
            console.error('旅行足迹模块初始化失败:', error);
            if (window.uiManager) {
                window.uiManager.showToast('旅行足迹初始化失败', 'error');
            }
        }
    }

    /**
     * 加载旅行足迹数据
     */
    loadJourneys() {
        try {
            if (!window.dataManager || typeof window.dataManager.getModuleData !== 'function') {
                console.warn('数据管理模块未加载，使用默认数据');
                this.journeys = this.getDefaultJourneys();
            } else {
                try {
                    const data = window.dataManager.getModuleData('JOURNEY');
                    if (data && Array.isArray(data.journeys)) {
                        this.journeys = data.journeys;
                    } else if (Array.isArray(data)) {
                        // 兼容旧数据格式
                        this.journeys = data;
                    } else {
                        this.journeys = this.getDefaultJourneys();
                    }
                } catch (dataError) {
                    console.error('获取旅行数据失败:', dataError);
                    this.journeys = this.getDefaultJourneys();
                }
            }
            
            this.filteredJourneys = [...this.journeys];
            console.log('旅行足迹数据加载完成:', this.journeys);
        } catch (error) {
            console.error('加载旅行足迹数据失败:', error);
            this.journeys = this.getDefaultJourneys();
            this.filteredJourneys = [...this.journeys];
        }
    }
    
    /**
     * 获取默认旅行数据
     */
    getDefaultJourneys() {
        return [
            {
                id: 'demo-1',
                title: '北京之行',
                location: '北京',
                date: '2024-01-15',
                status: 'completed',
                description: '参观了故宫、长城等名胜古迹，体验了丰富的历史文化。'
            },
            {
                id: 'demo-2', 
                title: '云南丹霟之旅',
                location: '云南丹霟',
                date: '2024-03-20',
                status: 'planned',
                description: '计划去丹霟地貌公园，欣赏大自然的鬼斧神工。'
            }
        ];
    }

    /**
     * 保存旅行足迹数据
     */
    saveJourneys() {
        try {
            if (window.dataManager && typeof window.dataManager.saveModuleData === 'function') {
                window.dataManager.saveModuleData('JOURNEY', {
                    journeys: this.journeys,
                    lastUpdated: new Date().toISOString()
                });
                console.log('旅行足迹数据保存成功');
            } else {
                console.warn('数据管理模块不可用，使用localStorage降级保存');
                localStorage.setItem('journey_data', JSON.stringify(this.journeys));
            }
        } catch (error) {
            console.error('保存旅行足迹数据失败:', error);
            if (window.uiManager) {
                window.uiManager.showToast('数据保存失败', 'error');
            }
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        try {
            // 搜索框输入事件（防抖处理）
            const searchInput = document.getElementById('journeySearch');
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    if (window.utils && typeof window.utils.debounce === 'function') {
                        clearTimeout(this.searchTimeout);
                        this.searchTimeout = setTimeout(() => {
                            this.searchTerm = e.target.value.trim();
                            this.filterAndRenderJourneys();
                        }, 300);
                    } else {
                        this.searchTerm = e.target.value.trim();
                        this.filterAndRenderJourneys();
                    }
                });
            }
            
            // 筛选器变化事件
            const filterSelect = document.getElementById('journeyFilter');
            if (filterSelect) {
                filterSelect.addEventListener('change', (e) => {
                    this.filterStatus = e.target.value;
                    this.filterAndRenderJourneys();
                });
            }
            
            console.log('事件监听器绑定完成');
        } catch (error) {
            console.error('绑定事件监听器失败:', error);
        }
    }
    
    /**
     * 过滤并渲染旅行列表
     */
    filterAndRenderJourneys() {
        try {
            let filtered = [...this.journeys];
            
            // 状态筛选
            if (this.filterStatus && this.filterStatus !== 'all') {
                filtered = filtered.filter(journey => journey.status === this.filterStatus);
            }
            
            // 搜索筛选
            if (this.searchTerm) {
                const term = this.searchTerm.toLowerCase();
                filtered = filtered.filter(journey => {
                    const title = (journey.title || '').toLowerCase();
                    const location = (journey.location || '').toLowerCase();
                    const description = (journey.description || '').toLowerCase();
                    
                    return title.includes(term) || location.includes(term) || description.includes(term);
                });
            }
            
            this.filteredJourneys = filtered;
            this.renderJourneys();
        } catch (error) {
            console.error('过滤旅行数据失败:', error);
        }
    }

    /**
     * 渲染旅行足迹列表
     */
    renderJourneys() {
        try {
            const journeysGrid = document.getElementById('journeysGrid');
            const emptyState = document.getElementById('emptyState');
            
            if (!journeysGrid || !emptyState) {
                console.error('找不到旅行列表容器或空状态元素');
                return;
            }

            if (this.filteredJourneys.length === 0) {
                journeysGrid.style.display = 'none';
                emptyState.style.display = 'block';
                return;
            }

            journeysGrid.style.display = 'grid';
            emptyState.style.display = 'none';

            // 按日期倒序排列
            const sortedJourneys = [...this.filteredJourneys].sort((a, b) => 
                new Date(b.date) - new Date(a.date)
            );

            journeysGrid.innerHTML = sortedJourneys.map(journey => this.createJourneyCard(journey)).join('');
            
            console.log('旅行列表渲染完成');
        } catch (error) {
            console.error('渲染旅行列表失败:', error);
        }
    }
    
    /**
     * 创建旅行足迹卡片HTML
     * @param {Object} journey - 旅行足迹对象
     * @returns {string} 旅行卡片HTML字符串
     */
    createJourneyCard(journey) {
        try {
            // 数据验证
            if (!journey || typeof journey !== 'object') {
                console.warn('无效的旅行数据:', journey);
                return '';
            }
            
            const title = this.escapeHtml(journey.title || '未知旅程');
            const location = this.escapeHtml(journey.location || '未知地点');
            const description = this.escapeHtml(journey.description || '');
            const date = journey.date ? this.formatDate(journey.date) : '未设置日期';
            const status = journey.status || 'planned';
            const id = journey.id || 'journey-' + Date.now();
            
            const statusText = {
                'planned': '计划中',
                'in-progress': '进行中',
                'completed': '已完成'
            }[status] || '计划中';
            
            const statusClass = `status-${status}`;
            
            return `
                <div class="journey-card" data-id="${id}">
                    <div class="journey-card-header">
                        <div class="journey-card-icon">
                            ${this.getJourneyIcon(status)}
                        </div>
                    </div>
                    <div class="journey-card-body">
                        <h3 class="journey-title">${title}</h3>
                        <div class="journey-location">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                            </svg>
                            ${location}
                        </div>
                        <div class="journey-date">${date}</div>
                        ${description ? `<div class="journey-description">${description}</div>` : ''}
                        <div class="journey-status ${statusClass}">${statusText}</div>
                        <div class="journey-actions-card">
                            <button class="btn btn-sm btn-outline edit-journey" data-id="${id}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                                </svg>
                                编辑
                            </button>
                            <button class="btn btn-sm btn-outline delete-journey" data-id="${id}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                                </svg>
                                删除
                            </button>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('创建旅行卡片失败:', error);
            return '';
        }
    }
    
    /**
     * 获取旅行状态对应的图标
     * @param {string} status - 旅行状态
     * @returns {string} 图标HTML
     */
    getJourneyIcon(status) {
        const icons = {
            'planned': '🗓️',
            'in-progress': '✈️',
            'completed': '🏆'
        };
        return icons[status] || '🗓️';
    }
    
    /**
     * HTML转义函数
     * @param {string} text - 需要转义的文本
     * @returns {string} 转义后的文本
     */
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
    
    /**
     * 格式化日期
     * @param {string} dateString - 日期字符串
     * @returns {string} 格式化后的日期
     */
    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return '无效日期';
            }
            return date.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            console.error('日期格式化失败:', error);
            return '日期错误';
        }
    }
    
    /**
     * 显示添加旅程模态框
     */
    static showAddJourneyModal() {
        if (window.uiManager) {
            window.uiManager.showModal('添加新旅程', `
                <form id="addJourneyForm">
                    <div class="form-group">
                        <label>旅程标题</label>
                        <input type="text" id="journeyTitle" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label>目的地</label>
                        <input type="text" id="journeyLocation" class="form-input">
                    </div>
                    <div class="form-group">
                        <label>旅行日期</label>
                        <input type="date" id="journeyDate" class="form-input">
                    </div>
                    <div class="form-group">
                        <label>状态</label>
                        <select id="journeyStatus" class="form-input">
                            <option value="planned">计划中</option>
                            <option value="in-progress">进行中</option>
                            <option value="completed">已完成</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>旅程描述</label>
                        <textarea id="journeyDescription" class="form-input" rows="4"></textarea>
                    </div>
                </form>
            `, [
                {
                    text: '取消',
                    type: 'secondary',
                    onClick: () => window.uiManager.hideModal()
                },
                {
                    text: '保存旅程',
                    type: 'primary',
                    onClick: () => JourneyManager.addJourney()
                }
            ]);
        }
    }
    
    /**
     * 隐藏添加旅程模态框
     */
    static hideAddJourneyModal() {
        if (window.uiManager) {
            window.uiManager.hideModal();
        }
    }
    
    /**
     * 添加新旅程
     */
    static addJourney(event) {
        if (event) {
            event.preventDefault();
        }
        
        try {
            const title = document.getElementById('journeyTitle')?.value?.trim();
            const location = document.getElementById('journeyLocation')?.value?.trim();
            const date = document.getElementById('journeyDate')?.value;
            const status = document.getElementById('journeyStatus')?.value || 'planned';
            const description = document.getElementById('journeyDescription')?.value?.trim();
            
            if (!title) {
                if (window.uiManager) {
                    window.uiManager.showToast('请输入旅程标题', 'error');
                }
                return;
            }
            
            const newJourney = {
                id: 'journey-' + Date.now(),
                title,
                location: location || '未知地点',
                date: date || new Date().toISOString().split('T')[0],
                status,
                description: description || '',
                createdAt: new Date().toISOString()
            };
            
            if (window.journeyManager) {
                window.journeyManager.journeys.push(newJourney);
                window.journeyManager.saveJourneys();
                window.journeyManager.filterAndRenderJourneys();
                
                if (window.uiManager) {
                    window.uiManager.hideModal();
                    window.uiManager.showToast('旅程添加成功', 'success');
                }
            }
        } catch (error) {
            console.error('添加旅程失败:', error);
            if (window.uiManager) {
                window.uiManager.showToast('添加旅程失败', 'error');
            }
        }
    }
}

// 导出全局访问接口
window.JourneyManager = {
    init: JourneyManager.init,
    showAddJourneyModal: JourneyManager.showAddJourneyModal,
    hideAddJourneyModal: JourneyManager.hideAddJourneyModal,
    addJourney: JourneyManager.addJourney
};