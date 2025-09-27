/**
 * 主JavaScript文件 - 个人成长网站
 * 基于UI.md设计系统，实现单页面应用（SPA）架构
 * 负责全局功能、页面切换、数据管理和UI交互
 */

/**
 * 单页面应用管理器
 * 管理页面切换、路由导航和全局状态
 */
class SPAManager {
    constructor() {
        this.currentPage = 'index';
        this.pages = {
            'index': { title: '个人成长网站 - 首页', element: 'cover-container' },
            'navigation': { title: '个人成长中心 - 导航', element: 'nav-page' }
        };
        this.init();
    }

    /**
     * 初始化单页面应用
     * 设置路由监听器，绑定事件，初始化数据管理
     */
    init() {
        this.bindEvents();
        this.initDataManager();
        this.handleInitialRoute();
        console.log('SPA管理器初始化完成');
    }

    /**
     * 绑定全局事件监听器
     * 处理页面切换、导航点击等事件
     */
    bindEvents() {
        // 统一处理点击事件
        document.addEventListener('click', (e) => {
            // 进入网站按钮点击事件
            if (e.target.id === 'enter-btn' || e.target.closest('#enter-btn')) {
                e.preventDefault();
                this.navigateTo('navigation');
                return;
            }

            // 导航卡片点击事件（事件委托）
            const navCard = e.target.closest('.nav-card');
            if (navCard) {
                e.preventDefault();
                const module = navCard.getAttribute('data-module');
                if (module) {
                    this.navigateToModule(module);
                }
            }
        });

        // 浏览器前进后退事件
        window.addEventListener('popstate', (e) => {
            this.handlePopState(e);
        });

        // 页面加载完成事件
        window.addEventListener('load', () => {
            this.handlePageLoad();
        });
    }

    /**
     * 处理初始路由
     * 根据URL hash确定初始页面
     */
    handleInitialRoute() {
        const hash = window.location.hash.replace('#', '');
        if (hash && this.pages[hash]) {
            this.showPage(hash);
        } else {
            this.showPage('index');
        }
    }

    /**
     * 处理浏览器前进后退事件
     * @param {Event} e - popstate事件对象
     */
    handlePopState(e) {
        const hash = window.location.hash.replace('#', '');
        if (hash && this.pages[hash]) {
            this.showPage(hash);
        }
    }

    /**
     * 处理页面加载完成事件
     * 执行页面特定的初始化逻辑
     */
    handlePageLoad() {
        // 添加页面加载动画
        document.body.classList.add('fade-in');
        
        // 设置页面标题
        this.updatePageTitle();
    }

    /**
     * 导航到指定页面
     * @param {string} pageName - 页面名称
     * @param {boolean} pushState - 是否添加历史记录
     */
    navigateTo(pageName, pushState = true) {
        if (!this.pages[pageName]) {
            console.error(`页面 ${pageName} 不存在`);
            return;
        }

        if (pushState) {
            window.history.pushState({ page: pageName }, '', `#${pageName}`);
        }

        this.showPage(pageName);
    }

    /**
     * 导航到模块页面
     * @param {string} moduleName - 模块名称
     */
    navigateToModule(moduleName) {
        // 使用传统页面跳转而不是 SPA 动态加载
        const pageUrl = `${moduleName}.html`;
        console.log(`导航到模块页面: ${pageUrl}`);
        
        // 直接跳转到对应的 HTML 页面
        window.location.href = pageUrl;
    }

    /**
     * 动态加载模块页面
     * @param {string} moduleName - 模块名称
     * @param {string} pageUrl - 页面URL
     */
    async loadModulePage(moduleName, pageUrl) {
        try {
            // 显示加载指示器
            window.uiManager.showLoader('加载模块页面...');
            
            // 获取页面内容
            const response = await fetch(pageUrl);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const htmlContent = await response.text();
            
            // 创建临时容器来解析HTML
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = htmlContent;
            
            // 尝试提取body内容，如果没有body则使用整个内容
            let pageContent = '';
            const bodyContent = tempDiv.querySelector('body');
            if (bodyContent) {
                pageContent = bodyContent.innerHTML;
            } else {
                // 如果没有body标签，使用整个HTML内容（去除html和head标签）
                const htmlContentElement = tempDiv.querySelector('html');
                if (htmlContentElement) {
                    pageContent = htmlContentElement.innerHTML;
                } else {
                    pageContent = htmlContent;
                }
            }
            
            // 检查是否已经存在模块容器
            let moduleContainer = document.getElementById(`module-${moduleName}`);
            if (!moduleContainer) {
                // 创建模块页面容器
                moduleContainer = document.createElement('div');
                moduleContainer.id = `module-${moduleName}`;
                moduleContainer.className = 'module-page';
                moduleContainer.style.display = 'none';
                
                // 添加到页面
                document.body.appendChild(moduleContainer);
            }
            
            // 设置模块容器内容
            moduleContainer.innerHTML = pageContent;
            
            // 更新页面管理
            this.pages[moduleName] = {
                title: tempDiv.querySelector('title')?.textContent || `${moduleName} - 模块页面`,
                element: `module-${moduleName}`
            };
            
            // 导航到模块页面
            this.navigateTo(moduleName);
            
            // 隐藏加载指示器
            window.uiManager.hideLoader();
            
            console.log(`模块页面 ${moduleName} 加载成功`);
            
        } catch (error) {
            console.error(`加载模块页面失败: ${error.message}`);
            window.uiManager.hideLoader();
            window.uiManager.showToast(`加载页面失败: ${error.message}`, 'error');
            
            // 降级处理：使用传统页面跳转
            window.location.href = pageUrl;
        }
    }

    /**
     * 显示指定页面
     * @param {string} pageName - 页面名称
     */
    showPage(pageName) {
        console.log(`开始切换到页面: ${pageName}`, this.pages[pageName]);
        
        // 隐藏所有页面
        Object.keys(this.pages).forEach(page => {
            const elementId = this.pages[page].element;
            const element = document.getElementById(elementId);
            console.log(`隐藏页面 ${page}: 元素ID ${elementId}, 元素存在: ${!!element}`);
            if (element) {
                element.style.display = 'none';
            }
        });

        // 显示目标页面
        const targetElementId = this.pages[pageName].element;
        let targetElement = document.getElementById(targetElementId);
        console.log(`显示页面 ${pageName}: 元素ID ${targetElementId}, 元素存在: ${!!targetElement}`);
        
        // 如果是模块页面且元素不存在，尝试查找模块容器
        if (!targetElement && pageName !== 'index' && pageName !== 'navigation') {
            targetElement = document.getElementById(`module-${pageName}`);
            console.log(`尝试查找模块页面 ${pageName}: 元素ID module-${pageName}, 元素存在: ${!!targetElement}`);
        }
        
        if (targetElement) {
            targetElement.style.display = 'block';
            
            // 添加显示动画
            targetElement.classList.add('scale-in');
            setTimeout(() => {
                targetElement.classList.remove('scale-in');
            }, 400);
        } else {
            console.error(`无法找到页面元素: ${targetElementId}`);
        }

        this.currentPage = pageName;
        this.updatePageTitle();
        
        console.log(`切换到页面: ${pageName} 完成`);
    }

    /**
     * 更新页面标题
     */
    updatePageTitle() {
        document.title = this.pages[this.currentPage].title;
    }

    /**
     * 初始化数据管理器
     * 确保数据管理模块可用
     */
    initDataManager() {
        if (typeof window.dataManager === 'undefined') {
            console.warn('数据管理模块未加载，将延迟初始化');
            this.loadDataManager();
        } else {
            console.log('数据管理器初始化完成');
        }
    }

    /**
     * 动态加载数据管理模块
     */
    loadDataManager() {
        const script = document.createElement('script');
        script.src = 'js/data-manager.js';
        script.onload = () => {
            console.log('数据管理模块加载完成');
        };
        script.onerror = () => {
            console.error('数据管理模块加载失败');
        };
        document.head.appendChild(script);
    }
}

/**
 * UI组件管理器
 * 管理通用UI组件的创建和交互
 */
class UIManager {
    constructor() {
        this.components = {};
    }

    /**
     * 创建模态框组件
     * @param {Object} options - 模态框配置
     * @returns {HTMLElement} 模态框元素
     */
    createModal(options = {}) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${options.title || '提示'}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${options.content || ''}
                </div>
                <div class="modal-footer">
                    ${this.createModalButtons(options.buttons)}
                </div>
            </div>
        `;

        this.setupModalEvents(modal, options);
        return modal;
    }

    /**
     * 创建模态框按钮
     * @param {Array} buttons - 按钮配置数组
     * @returns {string} 按钮HTML字符串
     */
    createModalButtons(buttons = []) {
        if (!buttons.length) {
            return '<button class="btn btn-primary modal-confirm">确定</button>';
        }

        return buttons.map(btn => 
            `<button class="btn ${btn.class || 'btn-secondary'}" data-action="${btn.action || 'close'}">${btn.text}</button>`
        ).join('');
    }

    /**
     * 设置模态框事件
     * @param {HTMLElement} modal - 模态框元素
     * @param {Object} options - 配置选项
     */
    setupModalEvents(modal, options) {
        const overlay = modal.querySelector('.modal-overlay');
        const closeBtn = modal.querySelector('.modal-close');
        const confirmBtn = modal.querySelector('.modal-confirm');

        const closeModal = () => {
            modal.remove();
            if (options.onClose) options.onClose();
        };

        overlay.addEventListener('click', closeModal);
        closeBtn.addEventListener('click', closeModal);

        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                if (options.onConfirm) options.onConfirm();
                closeModal();
            });
        }

        // 处理自定义按钮
        modal.querySelectorAll('.modal-footer .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                if (action === 'close') {
                    closeModal();
                } else if (options.onButtonClick) {
                    options.onButtonClick(action);
                }
            });
        });
    }

    /**
     * 显示确认对话框
     * @param {string} message - 确认消息
     * @param {Function} onConfirm - 确认回调
     * @param {Function} onCancel - 取消回调
     */
    showConfirm(message, onConfirm, onCancel) {
        const modal = this.createModal({
            title: '确认操作',
            content: message,
            buttons: [
                { text: '取消', class: 'btn-secondary', action: 'close' },
                { text: '确定', class: 'btn-primary', action: 'confirm' }
            ],
            onButtonClick: (action) => {
                if (action === 'confirm' && onConfirm) onConfirm();
                if (action === 'close' && onCancel) onCancel();
            }
        });

        document.body.appendChild(modal);
    }

    /**
     * 显示加载指示器
     * @param {string} message - 加载消息
     */
    showLoader(message = '加载中...') {
        const loader = document.createElement('div');
        loader.className = 'loader';
        loader.innerHTML = `
            <div class="loader-content">
                <div class="loader-spinner"></div>
                <p>${message}</p>
            </div>
        `;

        document.body.appendChild(loader);
        return loader;
    }

    /**
     * 隐藏加载指示器
     */
    hideLoader() {
        const loaders = document.querySelectorAll('.loader');
        loaders.forEach(loader => {
            if (loader && loader.parentNode) {
                loader.parentNode.removeChild(loader);
            }
        });
    }

    /**
     * 显示模态框
     * @param {string} title - 模态框标题
     * @param {string} content - 模态框内容
     * @param {Array} buttons - 按钮配置数组
     */
    showModal(title, content, buttons = []) {
        const modal = this.createModal({
            title: title,
            content: content,
            buttons: buttons.length > 0 ? buttons : [
                { text: '确定', class: 'btn-primary', action: 'close' }
            ]
        });
        document.body.appendChild(modal);
    }

    /**
     * 隐藏模态框
     */
    hideModal() {
        const modal = document.querySelector('.modal');
        if (modal) {
            modal.remove();
        }
    }

    /**
     * 显示确认模态框
     * @param {string} title - 标题
     * @param {string} message - 确认消息
     * @param {Function} onConfirm - 确认回调
     * @param {Function} onCancel - 取消回调
     */
    showConfirmModal(title, message, onConfirm, onCancel) {
        const modal = this.createModal({
            title: title,
            content: `<p>${message}</p>`,
            buttons: [
                { text: '取消', class: 'btn-secondary', action: 'cancel' },
                { text: '确定', class: 'btn-primary', action: 'confirm' }
            ],
            onButtonClick: (action) => {
                if (action === 'confirm' && onConfirm) {
                    onConfirm();
                }
                if (action === 'cancel' && onCancel) {
                    onCancel();
                }
                this.hideModal();
            }
        });
        document.body.appendChild(modal);
    }

    /**
     * 显示提示消息
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 (success, error, warning, info)
     * @param {number} duration - 显示时长(毫秒)
     */
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-message">${message}</span>
                <button class="toast-close">&times;</button>
            </div>
        `;

        const closeToast = () => {
            toast.classList.add('toast-hide');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        };

        toast.querySelector('.toast-close').addEventListener('click', closeToast);
        
        document.body.appendChild(toast);
        
        // 自动关闭
        setTimeout(closeToast, duration);
    }
}

/**
 * 工具函数集合
 * 提供常用的工具方法
 */
const Utils = {
    /**
     * 生成随机ID
     * @returns {string} 随机生成的ID
     */
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },

    /**
     * 格式化日期
     * @param {Date} date - 日期对象
     * @param {string} format - 格式类型 (short, long, datetime)
     * @returns {string} 格式化后的日期字符串
     */
    formatDate: function(date, format = 'short') {
        const options = {
            short: { year: 'numeric', month: '2-digit', day: '2-digit' },
            long: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' },
            datetime: { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }
        };

        return date.toLocaleDateString('zh-CN', options[format] || options.short);
    },

    /**
     * 防抖函数
     * @param {Function} func - 要防抖的函数
     * @param {number} delay - 延迟时间(毫秒)
     * @returns {Function} 防抖后的函数
     */
    debounce: function(func, delay) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    },

    /**
     * 节流函数
     * @param {Function} func - 要节流的函数
     * @param {number} delay - 延迟时间(毫秒)
     * @returns {Function} 节流后的函数
     */
    throttle: function(func, delay) {
        let lastCall = 0;
        return function(...args) {
            const now = Date.now();
            if (now - lastCall >= delay) {
                lastCall = now;
                func.apply(this, args);
            }
        };
    },

    /**
     * 深拷贝对象
     * @param {Object} obj - 要拷贝的对象
     * @returns {Object} 拷贝后的对象
     */
    deepClone: function(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (obj instanceof Object) {
            const clonedObj = {};
            for (let key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
    },

    /**
     * 验证邮箱格式
     * @param {string} email - 邮箱地址
     * @returns {boolean} 是否有效
     */
    isValidEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * 验证手机号格式
     * @param {string} phone - 手机号码
     * @returns {boolean} 是否有效
     */
    isValidPhone: function(phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    }
};

/**
 * 占位图片生成器
 * 生成base64格式的占位图片
 */
const PlaceholderGenerator = {
    /**
     * 生成彩色占位图片
     * @param {number} width - 图片宽度
     * @param {number} height - 图片高度
     * @param {string} text - 图片上的文字
     * @returns {string} base64格式的图片数据
     */
    generateImage: function(width = 300, height = 200, text = '占位图') {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // 生成随机颜色
        const hue = Math.floor(Math.random() * 360);
        const color = `hsl(${hue}, 70%, 80%)`;
        
        // 绘制背景
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        
        // 绘制文字
        ctx.fillStyle = '#333';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, width / 2, height / 2);
        
        // 绘制边框
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, width, height);
        
        return canvas.toDataURL('image/png');
    },

    /**
     * 生成头像占位图
     * @param {number} size - 头像尺寸
     * @returns {string} base64格式的头像图片
     */
    generateAvatar: function(size = 100) {
        return this.generateImage(size, size, '头像');
    }
};

// 全局变量初始化
window.spaManager = new SPAManager();
window.uiManager = new UIManager();
window.utils = Utils;
window.placeholderGenerator = PlaceholderGenerator;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('个人成长网站初始化完成');
    
    // 显示初始化完成提示
    window.uiManager.showToast('网站初始化完成', 'success', 2000);
});

// 错误处理
window.addEventListener('error', function(e) {
    console.error('全局错误:', e.error);
    
    // 检查是否是脚本加载错误
    if (e.filename && e.filename.includes('.js')) {
        const filename = e.filename.split('/').pop();
        console.error(`脚本加载失败: ${filename}`);
        // 对于脚本加载错误，不显示用户提示，因为会有其他降级机制
        return;
    }
    
    // 检查是否是网络错误
    if (e.message && (e.message.includes('Failed to fetch') || e.message.includes('NetworkError'))) {
        console.error('网络错误:', e.message);
        // 网络错误也通过其他机制处理
        return;
    }
    
    // 只对真正的运行时错误显示提示，并且避免频繁弹出
    if (e.error && e.error.name !== 'NetworkError') {
        if (!window.lastErrorTime || Date.now() - window.lastErrorTime > 10000) {
            if (window.uiManager && typeof window.uiManager.showToast === 'function') {
                window.uiManager.showToast('页面运行出现问题，请刷新重试', 'error', 5000);
            }
            window.lastErrorTime = Date.now();
        }
    }
});

// 未处理的Promise拒绝
window.addEventListener('unhandledrejection', function(e) {
    console.error('未处理的Promise拒绝:', e.reason);
    
    // 只对非网络错误显示提示
    if (e.reason && !e.reason.message?.includes('Failed to fetch') && !e.reason.message?.includes('NetworkError')) {
        if (!window.lastPromiseErrorTime || Date.now() - window.lastPromiseErrorTime > 8000) {
            if (window.uiManager && typeof window.uiManager.showToast === 'function') {
                window.uiManager.showToast('操作失败，请重试', 'error', 3000);
            }
            window.lastPromiseErrorTime = Date.now();
        }
    }
});