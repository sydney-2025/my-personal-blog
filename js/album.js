/**
 * 相册管理模块 - 现代化版本
 * 负责相册的增删改查和展示
 */
class AlbumManager {
    constructor() {
        this.albums = [];
        this.filteredAlbums = [];
        this.currentEditId = null;
        this.searchQuery = '';
        this.filterCategory = 'all';
        this.init();
    }

    /**
     * 初始化相册模块
     */
    init() {
        try {
            console.log('相册模块初始化开始');
            this.loadAlbums();
            this.bindEvents();
            this.renderAlbums();
            console.log('相册模块初始化完成');
        } catch (error) {
            console.error('相册模块初始化失败:', error);
            this.showError('初始化失败，请刷新页面重试');
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 搜索框事件 - 使用防抖
        const searchInput = document.getElementById('albumSearch');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.searchQuery = e.target.value.trim();
                this.filterAndRenderAlbums();
            }, 300));
        }

        // 分类筛选事件
        const filterSelect = document.getElementById('albumFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                this.filterCategory = e.target.value;
                this.filterAndRenderAlbums();
            });
        }

        // 添加相册按钮
        const addBtn = document.getElementById('addAlbumBtn');
        const createFirstBtn = document.getElementById('createFirstAlbum');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddAlbumModal());
        }
        if (createFirstBtn) {
            createFirstBtn.addEventListener('click', () => this.showAddAlbumModal());
        }

        // 模态框相关事件
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const addAlbumForm = document.getElementById('addAlbumForm');

        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideAddAlbumModal());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideAddAlbumModal());
        }
        if (addAlbumForm) {
            addAlbumForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        // 点击模态框外部关闭
        const modal = document.getElementById('addAlbumModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideAddAlbumModal();
                }
            });
        }

        // 相册卡片事件委托
        const albumsGrid = document.getElementById('albumsGrid');
        if (albumsGrid) {
            albumsGrid.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.edit-album');
                const deleteBtn = e.target.closest('.delete-album');
                const viewBtn = e.target.closest('.view-album');

                if (editBtn) {
                    const albumId = editBtn.getAttribute('data-id');
                    this.editAlbum(albumId);
                } else if (deleteBtn) {
                    const albumId = deleteBtn.getAttribute('data-id');
                    this.deleteAlbum(albumId);
                } else if (viewBtn) {
                    const albumId = viewBtn.getAttribute('data-id');
                    this.viewAlbum(albumId);
                }
            });
        }
    }

    /**
     * 加载相册数据
     */
    loadAlbums() {
        try {
            if (!window.dataManager) {
                throw new Error('数据管理器未加载');
            }

            const data = window.dataManager.getModuleData('ALBUM');
            this.albums = Array.isArray(data?.albums) ? data.albums : [];
            this.filteredAlbums = [...this.albums];
            
            console.log('相册数据加载完成:', this.albums);
        } catch (error) {
            console.error('加载相册数据失败:', error);
            this.albums = [];
            this.filteredAlbums = [];
        }
    }

    /**
     * 保存相册数据
     */
    saveAlbums() {
        try {
            if (!window.dataManager) {
                throw new Error('数据管理器未加载');
            }

            window.dataManager.saveModuleData('ALBUM', {
                albums: this.albums,
                lastUpdated: new Date().toISOString()
            });
            
            console.log('相册数据保存成功');
            return true;
        } catch (error) {
            console.error('保存相册数据失败:', error);
            this.showError('数据保存失败');
            return false;
        }
    }

    /**
     * 筛选和渲染相册
     */
    filterAndRenderAlbums() {
        this.filteredAlbums = this.albums.filter(album => {
            // 搜索过滤
            const matchSearch = !this.searchQuery || 
                album.title?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                album.description?.toLowerCase().includes(this.searchQuery.toLowerCase());

            // 分类过滤
            const matchCategory = this.filterCategory === 'all' || 
                album.category === this.filterCategory;

            return matchSearch && matchCategory;
        });

        this.renderAlbums();
    }

    /**
     * 渲染相册列表
     */
    renderAlbums() {
        const albumsGrid = document.getElementById('albumsGrid');
        const emptyState = document.getElementById('emptyState');

        if (!albumsGrid || !emptyState) {
            console.error('无法找到相册容器元素');
            return;
        }

        if (this.filteredAlbums.length === 0) {
            albumsGrid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        albumsGrid.style.display = 'grid';

        // 按日期倒序排列
        const sortedAlbums = [...this.filteredAlbums].sort((a, b) => 
            new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
        );

        albumsGrid.innerHTML = sortedAlbums.map(album => this.createAlbumCard(album)).join('');
    }

    /**
     * 创建相册卡片HTML
     */
    createAlbumCard(album) {
        const safeTitle = this.escapeHtml(album.title || '未命名相册');
        const safeDescription = this.escapeHtml(album.description || '');
        const date = album.date || album.createdAt || new Date().toISOString();
        const formattedDate = this.formatDate(date);
        const category = album.category || 'daily';
        const categoryName = this.getCategoryName(category);
        const photoCount = Array.isArray(album.photos) ? album.photos.length : 0;

        // 获取封面图片
        const coverImage = this.getAlbumCover(album);

        return `
            <div class="album-card" data-id="${album.id}">
                <div class="album-card-image">
                    <img src="${coverImage}" alt="${safeTitle}" 
                         onerror="this.src='${this.generatePlaceholder(280, 200, '相册')}'; this.onerror=null;">
                    <div class="album-card-overlay"></div>
                </div>
                <div class="album-card-content">
                    <h3 class="album-card-title">${safeTitle}</h3>
                    ${safeDescription ? `<p class="album-card-description">${safeDescription}</p>` : ''}
                    <div class="album-card-meta">
                        <span class="album-card-date">
                            📅 ${formattedDate}
                        </span>
                        <span class="album-card-count">${photoCount} 张</span>
                    </div>
                    <div class="album-card-tags">
                        <span class="album-tag">${categoryName}</span>
                    </div>
                    <div class="album-card-actions">
                        <button class="album-action-btn primary view-album" data-id="${album.id}">查看</button>
                        <button class="album-action-btn secondary edit-album" data-id="${album.id}">编辑</button>
                        <button class="album-action-btn danger delete-album" data-id="${album.id}">删除</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 显示添加相册模态框
     */
    showAddAlbumModal(albumId = null) {
        const modal = document.getElementById('addAlbumModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('addAlbumForm');

        if (!modal || !modalTitle || !form) {
            console.error('模态框元素未找到');
            return;
        }

        this.currentEditId = albumId;
        
        if (albumId) {
            // 编辑模式
            const album = this.albums.find(a => a.id === albumId);
            if (!album) {
                this.showError('未找到要编辑的相册');
                return;
            }

            modalTitle.textContent = '编辑相册';
            document.getElementById('albumTitle').value = album.title || '';
            document.getElementById('albumDate').value = album.date || '';
            document.getElementById('albumCategory').value = album.category || 'daily';
            document.getElementById('albumDescription').value = album.description || '';
        } else {
            // 新建模式
            modalTitle.textContent = '创建相册';
            form.reset();
            document.getElementById('albumDate').value = new Date().toISOString().split('T')[0];
        }

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    /**
     * 隐藏添加相册模态框
     */
    hideAddAlbumModal() {
        const modal = document.getElementById('addAlbumModal');
        const form = document.getElementById('addAlbumForm');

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
        
        const title = document.getElementById('albumTitle')?.value.trim();
        const date = document.getElementById('albumDate')?.value;
        const category = document.getElementById('albumCategory')?.value;
        const description = document.getElementById('albumDescription')?.value.trim();

        // 验证必填字段
        if (!title) {
            this.showError('请输入相册标题');
            return;
        }

        const albumData = {
            title,
            date: date || new Date().toISOString().split('T')[0],
            category: category || 'daily',
            description: description || '',
            photos: []
        };

        if (this.currentEditId) {
            // 更新相册
            this.updateAlbum(this.currentEditId, albumData);
        } else {
            // 创建新相册
            this.addAlbum(albumData);
        }
    }

    /**
     * 添加新相册
     */
    addAlbum(albumData) {
        try {
            const newAlbum = {
                id: this.generateId(),
                ...albumData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            this.albums.unshift(newAlbum);
            
            if (this.saveAlbums()) {
                this.filterAndRenderAlbums();
                this.hideAddAlbumModal();
                this.showSuccess('相册创建成功');
            }
        } catch (error) {
            console.error('添加相册失败:', error);
            this.showError('添加相册失败');
        }
    }

    /**
     * 更新相册
     */
    updateAlbum(albumId, albumData) {
        try {
            const albumIndex = this.albums.findIndex(a => a.id === albumId);
            if (albumIndex === -1) {
                this.showError('未找到要更新的相册');
                return;
            }

            this.albums[albumIndex] = {
                ...this.albums[albumIndex],
                ...albumData,
                updatedAt: new Date().toISOString()
            };

            if (this.saveAlbums()) {
                this.filterAndRenderAlbums();
                this.hideAddAlbumModal();
                this.showSuccess('相册更新成功');
            }
        } catch (error) {
            console.error('更新相册失败:', error);
            this.showError('更新相册失败');
        }
    }

    /**
     * 编辑相册
     */
    editAlbum(albumId) {
        this.showAddAlbumModal(albumId);
    }

    /**
     * 删除相册
     */
    deleteAlbum(albumId) {
        const album = this.albums.find(a => a.id === albumId);
        if (!album) {
            this.showError('未找到要删除的相册');
            return;
        }

        if (confirm(`确定要删除相册"${album.title}"吗？此操作不可撤销。`)) {
            try {
                this.albums = this.albums.filter(a => a.id !== albumId);
                
                if (this.saveAlbums()) {
                    this.filterAndRenderAlbums();
                    this.showSuccess('相册删除成功');
                }
            } catch (error) {
                console.error('删除相册失败:', error);
                this.showError('删除相册失败');
            }
        }
    }

    /**
     * 查看相册
     */
    viewAlbum(albumId) {
        // 这里可以跳转到相册详情页面
        console.log('查看相册:', albumId);
        // 暂时显示提示
        this.showInfo('相册详情页面功能开发中...');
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
        return 'album_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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
            travel: '旅行',
            family: '家庭',
            friends: '朋友',
            daily: '日常'
        };
        return categoryMap[category] || '其他';
    }

    getAlbumCover(album) {
        if (album.photos && album.photos.length > 0) {
            return album.photos[0].url || this.generatePlaceholder(280, 200, '相册');
        }
        return this.generatePlaceholder(280, 200, '相册');
    }

    generatePlaceholder(width, height, text) {
        return `data:image/svg+xml,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
                <rect width="100%" height="100%" fill="#f1f5f9"/>
                <text x="50%" y="50%" text-anchor="middle" dy="0.35em" fill="#64748b" font-family="sans-serif" font-size="16">${text}</text>
            </svg>
        `)}`;
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showInfo(message) {
        this.showToast(message, 'info');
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
        const initAlbum = () => {
            if (window.dataManager && window.placeholderGenerator) {
                window.albumManager = new AlbumManager();
                console.log('相册管理器初始化成功');
            } else {
                console.log('等待依赖加载...');
                setTimeout(initAlbum, 100);
            }
        };

        initAlbum();
    } catch (error) {
        console.error('相册页面初始化错误:', error);
    }
});