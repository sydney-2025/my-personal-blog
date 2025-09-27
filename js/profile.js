/**
 * 个人档案管理模块
 * 负责个人信息的展示和编辑
 */
class ProfileManager {
    constructor() {
        this.profile = {};
        this.init();
    }

    /**
     * 初始化个人档案模块
     */
    init() {
        console.log('个人档案模块初始化开始');
        this.loadProfile();
        this.bindEvents();
        this.renderProfile();
        console.log('个人档案模块初始化完成');
    }

    /**
     * 加载个人档案数据
     */
    loadProfile() {
        try {
            // 使用大写模块名获取数据
            const data = window.dataManager.getModuleData('PROFILE');
            this.profile = data.profile || {};
            console.log('个人档案数据加载完成:', this.profile);
        } catch (error) {
            console.error('加载个人档案数据失败:', error);
            this.profile = {};
        }
    }

    /**
     * 保存个人档案数据
     */
    saveProfile() {
        try {
            // 使用大写模块名保存数据
            window.dataManager.saveModuleData('PROFILE', {
                profile: this.profile,
                lastUpdated: new Date().toISOString()
            });
            console.log('个人档案数据保存成功');
        } catch (error) {
            console.error('保存个人档案数据失败:', error);
            window.uiManager.showToast('数据保存失败', 'error');
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 编辑按钮点击事件
        const editBtn = document.getElementById('edit-profile-btn');
        if (editBtn) {
            editBtn.addEventListener('click', () => {
                this.openEditModal();
            });
        }

        // 保存按钮事件（事件委托）
        document.addEventListener('click', (e) => {
            if (e.target.id === 'save-profile-btn') {
                this.updateProfile();
            }
        });
    }

    /**
     * 渲染个人档案信息
     */
    renderProfile() {
        const profileContainer = document.getElementById('profile-container');
        if (!profileContainer) {
            console.error('无法找到个人档案容器');
            return;
        }

        // 如果没有个人档案数据，显示默认信息
        if (!this.profile || Object.keys(this.profile).length === 0) {
            profileContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">👤</div>
                    <h3>暂无个人档案</h3>
                    <p>点击"编辑档案"按钮添加个人信息</p>
                    <button id="edit-profile-btn" class="btn btn-primary">编辑档案</button>
                </div>
            `;
            return;
        }

        // 渲染个人档案信息
        profileContainer.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar">
                    <img src="${this.profile.avatar || window.placeholderGenerator.generateImage(150, 150, '头像')}" 
                         alt="头像" 
                         onerror="this.src='${window.placeholderGenerator.generateImage(150, 150, '头像')}'; this.onerror=null;">
                </div>
                <div class="profile-basic-info">
                    <h2>${this.profile.name || '未设置姓名'}</h2>
                    <p class="profile-title">${this.profile.title || '未设置职位'}</p>
                    <div class="profile-tags">
                        ${this.profile.tags && this.profile.tags.length > 0 ? 
                            this.profile.tags.map(tag => `<span class="tag tag-primary">${tag}</span>`).join('') : 
                            '<span class="tag tag-secondary">暂无标签</span>'}
                    </div>
                </div>
                <div class="profile-actions">
                    <button id="edit-profile-btn" class="btn btn-secondary">编辑档案</button>
                </div>
            </div>
            
            <div class="profile-details">
                <div class="detail-section">
                    <h3>基本信息</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>姓名</label>
                            <span>${this.profile.name || '未设置'}</span>
                        </div>
                        <div class="detail-item">
                            <label>职位</label>
                            <span>${this.profile.title || '未设置'}</span>
                        </div>
                        <div class="detail-item">
                            <label>邮箱</label>
                            <span>${this.profile.email || '未设置'}</span>
                        </div>
                        <div class="detail-item">
                            <label>电话</label>
                            <span>${this.profile.phone || '未设置'}</span>
                        </div>
                        <div class="detail-item">
                            <label>生日</label>
                            <span>${this.profile.birthday ? window.utils.formatDate(new Date(this.profile.birthday)) : '未设置'}</span>
                        </div>
                        <div class="detail-item">
                            <label>地址</label>
                            <span>${this.profile.address || '未设置'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>个人简介</h3>
                    <div class="detail-content">
                        ${this.profile.bio ? `<p>${this.profile.bio}</p>` : '<p class="text-muted">暂无个人简介</p>'}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>技能标签</h3>
                    <div class="detail-content">
                        ${this.profile.skills && this.profile.skills.length > 0 ? 
                            `<div class="skills-container">
                                ${this.profile.skills.map(skill => `<span class="tag tag-success">${skill}</span>`).join('')}
                            </div>` : 
                            '<p class="text-muted">暂无技能标签</p>'}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 打开编辑个人档案模态框
     */
    openEditModal() {
        const modal = window.uiManager.createModal({
            title: '编辑个人档案',
            content: `
                <form id="profile-form" class="form">
                    <div class="form-group">
                        <label for="profile-avatar">头像URL</label>
                        <input type="url" id="profile-avatar" class="form-control" value="${this.profile.avatar || ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-name">姓名 *</label>
                        <input type="text" id="profile-name" class="form-control" value="${this.profile.name || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="profile-title">职位</label>
                        <input type="text" id="profile-title" class="form-control" value="${this.profile.title || ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-email">邮箱</label>
                        <input type="email" id="profile-email" class="form-control" value="${this.profile.email || ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-phone">电话</label>
                        <input type="tel" id="profile-phone" class="form-control" value="${this.profile.phone || ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-birthday">生日</label>
                        <input type="date" id="profile-birthday" class="form-control" value="${this.profile.birthday || ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-address">地址</label>
                        <input type="text" id="profile-address" class="form-control" value="${this.profile.address || ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-bio">个人简介</label>
                        <textarea id="profile-bio" class="form-control" rows="4">${this.profile.bio || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="profile-tags">个人标签（多个标签用逗号分隔）</label>
                        <input type="text" id="profile-tags" class="form-control" 
                               placeholder="例如：设计师,前端开发,摄影爱好者" 
                               value="${this.profile.tags ? this.profile.tags.join(', ') : ''}">
                    </div>
                    <div class="form-group">
                        <label for="profile-skills">技能标签（多个标签用逗号分隔）</label>
                        <input type="text" id="profile-skills" class="form-control" 
                               placeholder="例如：JavaScript,React,UI设计" 
                               value="${this.profile.skills ? this.profile.skills.join(', ') : ''}">
                    </div>
                </form>
            `,
            buttons: [
                { text: '取消', class: 'btn-secondary', action: 'close' },
                { text: '保存', class: 'btn-primary', action: 'save' }
            ],
            onButtonClick: (action) => {
                if (action === 'save') {
                    this.updateProfile();
                }
            }
        });

        document.body.appendChild(modal);
    }

    /**
     * 更新个人档案信息
     */
    updateProfile() {
        const name = document.getElementById('profile-name')?.value.trim();
        const title = document.getElementById('profile-title')?.value.trim();
        const email = document.getElementById('profile-email')?.value.trim();
        const phone = document.getElementById('profile-phone')?.value.trim();
        const birthday = document.getElementById('profile-birthday')?.value;
        const address = document.getElementById('profile-address')?.value.trim();
        const bio = document.getElementById('profile-bio')?.value.trim();
        const avatar = document.getElementById('profile-avatar')?.value.trim();
        const tagsInput = document.getElementById('profile-tags')?.value.trim();
        const skillsInput = document.getElementById('profile-skills')?.value.trim();

        // 验证必填字段
        if (!name) {
            window.uiManager.showToast('请填写姓名', 'warning');
            return;
        }

        // 解析标签
        let tags = [];
        if (tagsInput) {
            tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag);
        }

        // 解析技能
        let skills = [];
        if (skillsInput) {
            skills = skillsInput.split(',').map(skill => skill.trim()).filter(skill => skill);
        }

        // 更新个人档案数据
        this.profile = {
            ...this.profile,
            name,
            title: title || '',
            email: email || '',
            phone: phone || '',
            birthday: birthday || '',
            address: address || '',
            bio: bio || '',
            avatar: avatar || '',
            tags,
            skills
        };

        this.saveProfile();
        this.renderProfile();
        
        // 关闭模态框
        document.querySelector('.modal')?.remove();
        
        window.uiManager.showToast('个人档案更新成功', 'success');
    }
}

// 确保DOM加载完成后初始化模块
document.addEventListener('DOMContentLoaded', function() {
    // 等待数据管理器加载完成
    const checkDataManager = setInterval(() => {
        if (window.dataManager) {
            clearInterval(checkDataManager);
            window.profileManager = new ProfileManager();
        }
    }, 100);
});