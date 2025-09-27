// 简化版SPA管理器 - 用于调试
class DebugSPAManager {
    constructor() {
        // 页面配置
        this.pages = {
            'index': { 
                element: 'cover-container', 
                title: '个人成长网站 - 首页' 
            },
            'navigation': { 
                element: 'nav-page', 
                title: '个人成长网站 - 导航' 
            }
        };
        
        this.currentPage = 'index';
        this.init();
    }

    init() {
        console.log('调试SPA管理器初始化');
        this.bindEvents();
    }

    bindEvents() {
        // 进入网站按钮点击事件
        document.addEventListener('click', (e) => {
            if (e.target.id === 'enter-btn' || e.target.closest('#enter-btn')) {
                console.log('点击进入网站按钮');
                e.preventDefault();
                this.navigateTo('navigation');
            }
        });

        console.log('事件绑定完成');
    }

    navigateTo(pageName) {
        console.log(`导航到页面: ${pageName}`);
        if (this.pages[pageName]) {
            this.showPage(pageName);
        } else {
            console.error(`页面不存在: ${pageName}`);
        }
    }

    showPage(pageName) {
        console.log(`显示页面: ${pageName}`);
        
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
        const targetElement = document.getElementById(targetElementId);
        console.log(`显示页面 ${pageName}: 元素ID ${targetElementId}, 元素存在: ${!!targetElement}`);
        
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

    updatePageTitle() {
        document.title = this.pages[this.currentPage].title;
    }
}

// 初始化调试管理器
document.addEventListener('DOMContentLoaded', function() {
    window.debugSPAManager = new DebugSPAManager();
    console.log('调试SPA管理器初始化完成');
});