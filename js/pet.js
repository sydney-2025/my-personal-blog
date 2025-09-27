/**
 * 宠物伙伴管理模块
 * 负责宠物信息的增删改查和页面渲染
 */
class PetManager {
    constructor() {
        this.pets = [];
        this.filteredPets = [];
        this.init();
    }

    /**
     * 初始化宠物伙伴模块
     */
    init() {
        console.log('宠物伙伴模块初始化开始');
        this.loadPets();
        this.bindEvents();
        this.renderPets();
        console.log('宠物伙伴模块初始化完成');
    }

    /**
     * 加载宠物数据
     */
    loadPets() {
        try {
            // 使用大写模块名获取数据
            const data = window.dataManager.getModuleData('PET');
            this.pets = data.pets || [];
            this.filteredPets = [...this.pets];
            console.log('宠物数据加载完成:', this.pets);
        } catch (error) {
            console.error('加载宠物数据失败:', error);
            this.pets = [];
            this.filteredPets = [];
        }
    }

    /**
     * 保存宠物数据
     */
    savePets() {
        try {
            // 使用大写模块名保存数据
            window.dataManager.saveModuleData('PET', {
                pets: this.pets,
                lastUpdated: new Date().toISOString()
            });
            console.log('宠物数据保存成功');
        } catch (error) {
            console.error('保存宠物数据失败:', error);
            window.uiManager.showToast('数据保存失败', 'error');
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 搜索框输入事件（防抖处理）
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', window.utils.debounce((e) => {
                this.filterPets(e.target.value);
            }, 300));
        }

        // 添加宠物按钮点击事件
        const addPetBtn = document.getElementById('add-pet-btn');
        if (addPetBtn) {
            addPetBtn.addEventListener('click', () => {
                this.openAddPetModal();
            });
        }

        // 模态框确认按钮事件（事件委托）
        document.addEventListener('click', (e) => {
            if (e.target.id === 'confirm-add-pet') {
                this.addPet();
            }
            
            if (e.target.id === 'confirm-edit-pet') {
                const petId = e.target.getAttribute('data-pet-id');
                this.updatePet(petId);
            }
        });

        // 编辑和删除按钮事件（事件委托）
        document.addEventListener('click', (e) => {
            // 编辑按钮
            const editBtn = e.target.closest('.edit-pet');
            if (editBtn) {
                const petId = editBtn.getAttribute('data-id');
                this.openEditPetModal(petId);
            }

            // 删除按钮
            const deleteBtn = e.target.closest('.delete-pet');
            if (deleteBtn) {
                const petId = deleteBtn.getAttribute('data-id');
                this.deletePet(petId);
            }
        });
    }

    /**
     * 渲染宠物列表
     */
    renderPets() {
        const petList = document.getElementById('pet-list');
        if (!petList) {
            console.error('无法找到宠物列表容器');
            return;
        }

        if (this.filteredPets.length === 0) {
            petList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🐾</div>
                    <h3>暂无宠物伙伴</h3>
                    <p>点击"添加宠物"按钮开始记录你的宠物伙伴</p>
                </div>
            `;
            return;
        }

        petList.innerHTML = this.filteredPets.map(pet => this.createPetCard(pet)).join('');
    }

    /**
     * 根据搜索关键词过滤宠物
     * @param {string} keyword - 搜索关键词
     */
    filterPets(keyword) {
        if (!keyword) {
            this.filteredPets = [...this.pets];
        } else {
            const lowerKeyword = keyword.toLowerCase();
            this.filteredPets = this.pets.filter(pet => 
                pet.name.toLowerCase().includes(lowerKeyword) ||
                (pet.breed && pet.breed.toLowerCase().includes(lowerKeyword)) ||
                (pet.notes && pet.notes.toLowerCase().includes(lowerKeyword))
            );
        }
        this.renderPets();
    }

    /**
     * 创建宠物卡片HTML
     * @param {Object} pet - 宠物对象
     * @returns {string} 宠物卡片HTML字符串
     */
    createPetCard(pet) {
        return `
            <div class="pet-card" data-id="${pet.id}">
                <div class="pet-avatar">
                    <img src="${pet.avatar || window.placeholderGenerator.generateImage(120, 120, '宠物头像')}" 
                         alt="${pet.name}" 
                         onerror="this.src='${window.placeholderGenerator.generateImage(120, 120, '宠物头像')}'; this.onerror=null;">
                </div>
                <div class="pet-info">
                    <h3 class="pet-name">${pet.name}</h3>
                    <p class="pet-breed">${pet.breed || '未知品种'}</p>
                    <p class="pet-age">年龄: ${pet.age || '未知'}岁</p>
                    ${pet.notes ? `<p class="pet-notes">${pet.notes}</p>` : ''}
                    <div class="pet-meta">
                        <span class="pet-date">添加时间: ${window.utils.formatDate(new Date(pet.date))}</span>
                        <div class="pet-actions">
                            <button class="btn btn-sm btn-secondary edit-pet" data-id="${pet.id}">编辑</button>
                            <button class="btn btn-sm btn-danger delete-pet" data-id="${pet.id}">删除</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 打开添加宠物模态框
     */
    openAddPetModal() {
        const modal = window.uiManager.createModal({
            title: '添加宠物',
            content: `
                <form id="pet-form" class="form">
                    <div class="form-group">
                        <label for="pet-name">宠物名称 *</label>
                        <input type="text" id="pet-name" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="pet-breed">品种</label>
                        <input type="text" id="pet-breed" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="pet-age">年龄</label>
                        <input type="number" id="pet-age" class="form-control" min="0">
                    </div>
                    <div class="form-group">
                        <label for="pet-date">添加日期</label>
                        <input type="date" id="pet-date" class="form-control" value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="form-group">
                        <label for="pet-notes">备注</label>
                        <textarea id="pet-notes" class="form-control" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="pet-avatar">头像图片URL</label>
                        <input type="url" id="pet-avatar" class="form-control">
                    </div>
                </form>
            `,
            buttons: [
                { text: '取消', class: 'btn-secondary', action: 'close' },
                { text: '添加', class: 'btn-primary', action: 'add' }
            ],
            onButtonClick: (action) => {
                if (action === 'add') {
                    this.addPet();
                }
            }
        });

        document.body.appendChild(modal);
    }

    /**
     * 添加宠物
     */
    addPet() {
        const name = document.getElementById('pet-name')?.value.trim();
        const breed = document.getElementById('pet-breed')?.value.trim();
        const age = document.getElementById('pet-age')?.value.trim();
        const date = document.getElementById('pet-date')?.value || new Date().toISOString().split('T')[0];
        const notes = document.getElementById('pet-notes')?.value.trim();
        const avatar = document.getElementById('pet-avatar')?.value.trim();

        // 验证必填字段
        if (!name) {
            window.uiManager.showToast('请填写宠物名称', 'warning');
            return;
        }

        const newPet = {
            id: window.utils.generateId(),
            name,
            breed: breed || '',
            age: age || '',
            date,
            notes: notes || '',
            avatar: avatar || ''
        };

        this.pets.unshift(newPet);
        this.filteredPets = [...this.pets];
        this.savePets();
        this.renderPets();
        
        // 关闭模态框
        document.querySelector('.modal')?.remove();
        
        window.uiManager.showToast('宠物添加成功', 'success');
    }

    /**
     * 打开编辑宠物模态框
     * @param {string} petId - 宠物ID
     */
    openEditPetModal(petId) {
        const pet = this.pets.find(p => p.id === petId);
        if (!pet) {
            window.uiManager.showToast('未找到该宠物', 'error');
            return;
        }

        const modal = window.uiManager.createModal({
            title: '编辑宠物',
            content: `
                <form id="edit-pet-form" class="form">
                    <div class="form-group">
                        <label for="edit-pet-name">宠物名称 *</label>
                        <input type="text" id="edit-pet-name" class="form-control" value="${pet.name}" required>
                    </div>
                    <div class="form-group">
                        <label for="edit-pet-breed">品种</label>
                        <input type="text" id="edit-pet-breed" class="form-control" value="${pet.breed || ''}">
                    </div>
                    <div class="form-group">
                        <label for="edit-pet-age">年龄</label>
                        <input type="number" id="edit-pet-age" class="form-control" min="0" value="${pet.age || ''}">
                    </div>
                    <div class="form-group">
                        <label for="edit-pet-date">添加日期</label>
                        <input type="date" id="edit-pet-date" class="form-control" value="${pet.date}">
                    </div>
                    <div class="form-group">
                        <label for="edit-pet-notes">备注</label>
                        <textarea id="edit-pet-notes" class="form-control" rows="3">${pet.notes || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="edit-pet-avatar">头像图片URL</label>
                        <input type="url" id="edit-pet-avatar" class="form-control" value="${pet.avatar || ''}">
                    </div>
                </form>
            `,
            buttons: [
                { text: '取消', class: 'btn-secondary', action: 'close' },
                { text: '保存', class: 'btn-primary', action: 'save' }
            ],
            onButtonClick: (action) => {
                if (action === 'save') {
                    this.updatePet(petId);
                }
            }
        });

        document.body.appendChild(modal);
    }

    /**
     * 更新宠物信息
     * @param {string} petId - 宠物ID
     */
    updatePet(petId) {
        const petIndex = this.pets.findIndex(p => p.id === petId);
        if (petIndex === -1) {
            window.uiManager.showToast('未找到该宠物', 'error');
            return;
        }

        const name = document.getElementById('edit-pet-name')?.value.trim();
        const breed = document.getElementById('edit-pet-breed')?.value.trim();
        const age = document.getElementById('edit-pet-age')?.value.trim();
        const date = document.getElementById('edit-pet-date')?.value || new Date().toISOString().split('T')[0];
        const notes = document.getElementById('edit-pet-notes')?.value.trim();
        const avatar = document.getElementById('edit-pet-avatar')?.value.trim();

        // 验证必填字段
        if (!name) {
            window.uiManager.showToast('请填写宠物名称', 'warning');
            return;
        }

        this.pets[petIndex] = {
            ...this.pets[petIndex],
            name,
            breed: breed || '',
            age: age || '',
            date,
            notes: notes || '',
            avatar: avatar || ''
        };

        this.filteredPets = [...this.pets];
        this.savePets();
        this.renderPets();
        
        // 关闭模态框
        document.querySelector('.modal')?.remove();
        
        window.uiManager.showToast('宠物更新成功', 'success');
    }

    /**
     * 删除宠物
     * @param {string} petId - 宠物ID
     */
    deletePet(petId) {
        window.uiManager.showConfirm(
            '确定要删除这个宠物伙伴吗？此操作不可撤销。',
            () => {
                this.pets = this.pets.filter(pet => pet.id !== petId);
                this.filteredPets = [...this.pets];
                this.savePets();
                this.renderPets();
                window.uiManager.showToast('宠物删除成功', 'success');
            }
        );
    }
}

// 确保DOM加载完成后初始化模块
document.addEventListener('DOMContentLoaded', function() {
    // 等待数据管理器加载完成
    const checkDataManager = setInterval(() => {
        if (window.dataManager) {
            clearInterval(checkDataManager);
            window.petManager = new PetManager();
        }
    }, 100);
});