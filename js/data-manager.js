/**
 * 数据管理模块 - 个人成长网站
 * 负责所有模块数据的存储、读取、备份和恢复
 * 使用localStorage进行数据持久化
 */

class DataManager {
    constructor() {
        this.storageKeys = {
            PROFILE: 'personal_growth_profile',
            JOURNEY: 'personal_growth_journey',
            ALBUM: 'personal_growth_album',
            READING: 'personal_growth_reading',
            HOBBIES: 'personal_growth_hobbies',
            PET: 'personal_growth_pet',
            BACKUP: 'personal_growth_backup'
        };
        
        this.initDefaultData();
    }

    /**
     * 初始化默认数据
     * 确保每个模块都有基础的数据结构
     */
    initDefaultData() {
        // 初始化默认数据
        this.defaultData = {
            // 相册模块数据
            ALBUM: {
                photos: [],
                viewMode: 'grid',
                lastUpdate: null
            },
            
            // 宠物模块数据
            PET: {
                pets: [],
                lastUpdate: null
            },
            
            // 旅程模块数据
            JOURNEY: {
                trips: [],
                viewMode: 'timeline',
                lastUpdate: null
            },
            
            // 爱好模块数据
            HOBBIES: {
                hobbies: [],
                lastUpdate: null
            },
            
            // 读书笔记模块数据
            READING: {
                books: [],
                viewMode: 'list',
                lastUpdate: null
            }
        };
        
        const modules = Object.keys(this.storageKeys).filter(key => key !== 'BACKUP');
        
        modules.forEach(moduleKey => {
            const storageKey = this.storageKeys[moduleKey];
            const currentData = this.getData(storageKey);
            
            if (!currentData) {
                const defaultData = this.getDefaultData(moduleKey);
                this.setData(storageKey, defaultData);
            }
        });
    }

    /**
     * 获取模块的默认数据结构
     * @param {string} moduleKey - 模块标识
     * @returns {Object} 默认数据结构
     */
    getDefaultData(moduleKey) {
        switch (moduleKey) {
            case 'PROFILE':
                return {
                    avatar: '',
                    nickname: '访客',
                    birthDate: '',
                    city: '',
                    signature: '这个人很懒，什么都没有留下',
                    lastUpdate: new Date().toISOString()
                };

            case 'JOURNEY':
                return {
                    visitedProvinces: [], // 已访问省份列表
                    trips: {}, // 旅程详情，key为省份代码
                    lastUpdate: new Date().toISOString()
                };

            case 'ALBUM':
                return {
                    photos: [],
                    likes: {}, // 点赞记录，key为照片ID
                    lastUpdate: new Date().toISOString()
                };

            case 'READING':
                return {
                    books: [],
                    viewMode: 'card', // card 或 list
                    lastUpdate: new Date().toISOString()
                };

            case 'HOBBIES':
                return {
                    hobbies: [],
                    lastUpdate: new Date().toISOString()
                };

            case 'PET':
                return {
                    pets: [],
                    activePetId: null,
                    lastUpdate: new Date().toISOString()
                };

            default:
                return { lastUpdate: new Date().toISOString() };
        }
    }

    /**
     * 获取指定模块的数据
     * @param {string} module - 模块名称
     * @returns {Object|null} 模块数据
     */
    getModuleData(module) {
        const storageKey = this.storageKeys[module];
        if (!storageKey) {
            console.error(`未知的模块: ${module}`);
            return null;
        }
        
        return this.getData(storageKey);
    }

    /**
     * 保存模块数据
     * @param {string} module - 模块名称
     * @param {Object} data - 要保存的数据
     * @returns {boolean} 保存是否成功
     */
    saveModuleData(module, data) {
        const storageKey = this.storageKeys[module];
        if (!storageKey) {
            console.error(`未知的模块: ${module}`);
            return false;
        }
        
        // 添加更新时间戳
        data.lastUpdate = new Date().toISOString();
        
        return this.setData(storageKey, data);
    }

    /**
     * 从localStorage获取数据
     * @param {string} key - 存储键名
     * @returns {Object|null} 解析后的数据
     */
    getData(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`读取数据失败 (${key}):`, error);
            return null;
        }
    }

    /**
     * 保存数据到localStorage
     * @param {string} key - 存储键名
     * @param {Object} data - 要保存的数据
     * @returns {boolean} 保存是否成功
     */
    setData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`保存数据失败 (${key}):`, error);
            return false;
        }
    }

    /**
     * 导出所有数据为JSON格式
     * @returns {Object} 包含所有模块数据的对象
     */
    exportAllData() {
        const exportData = {};
        
        Object.keys(this.storageKeys).forEach(moduleKey => {
            const storageKey = this.storageKeys[moduleKey];
            exportData[moduleKey] = this.getData(storageKey);
        });
        
        // 添加导出元数据
        exportData.metadata = {
            exportTime: new Date().toISOString(),
            version: '1.0.0',
            totalModules: Object.keys(this.storageKeys).length
        };
        
        return exportData;
    }

    /**
     * 导入数据
     * @param {Object} importData - 要导入的数据
     * @returns {Object} 导入结果
     */
    importData(importData) {
        const results = {
            success: 0,
            failed: 0,
            details: []
        };
        
        // 验证导入数据格式
        if (!importData || typeof importData !== 'object') {
            results.details.push({ module: 'all', status: 'failed', reason: '数据格式错误' });
            return results;
        }
        
        // 导入每个模块的数据
        Object.keys(this.storageKeys).forEach(moduleKey => {
            const storageKey = this.storageKeys[moduleKey];
            
            if (importData[moduleKey]) {
                try {
                    const success = this.setData(storageKey, importData[moduleKey]);
                    if (success) {
                        results.success++;
                        results.details.push({ module: moduleKey, status: 'success' });
                    } else {
                        results.failed++;
                        results.details.push({ module: moduleKey, status: 'failed', reason: '保存失败' });
                    }
                } catch (error) {
                    results.failed++;
                    results.details.push({ 
                        module: moduleKey, 
                        status: 'failed', 
                        reason: `解析错误: ${error.message}` 
                    });
                }
            } else {
                results.details.push({ module: moduleKey, status: 'skipped', reason: '数据不存在' });
            }
        });
        
        return results;
    }

    /**
     * 清空所有数据
     * @returns {Object} 清空结果
     */
    clearAllData() {
        const results = {
            cleared: 0,
            failed: 0,
            details: []
        };
        
        Object.keys(this.storageKeys).forEach(moduleKey => {
            const storageKey = this.storageKeys[moduleKey];
            
            try {
                localStorage.removeItem(storageKey);
                results.cleared++;
                results.details.push({ module: moduleKey, status: 'cleared' });
            } catch (error) {
                results.failed++;
                results.details.push({ 
                    module: moduleKey, 
                    status: 'failed', 
                    reason: error.message 
                });
            }
        });
        
        // 重新初始化默认数据
        this.initDefaultData();
        
        return results;
    }

    /**
     * 下载数据为JSON文件
     * @param {Object} data - 要下载的数据
     * @param {string} filename - 文件名
     */
    downloadAsJson(data, filename = 'personal-growth-data.json') {
        try {
            const jsonStr = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            return true;
        } catch (error) {
            console.error('下载文件失败:', error);
            return false;
        }
    }

    /**
     * 从文件导入数据
     * @param {File} file - 要导入的文件
     * @returns {Promise<Object>} 导入结果
     */
    async importFromFile(file) {
        return new Promise((resolve) => {
            if (!file) {
                resolve({ success: false, error: '未选择文件' });
                return;
            }
            
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const importData = JSON.parse(e.target.result);
                    const results = this.importData(importData);
                    resolve({ success: true, results });
                } catch (error) {
                    resolve({ success: false, error: `文件解析失败: ${error.message}` });
                }
            };
            
            reader.onerror = () => {
                resolve({ success: false, error: '文件读取失败' });
            };
            
            reader.readAsText(file);
        });
    }

    /**
     * 获取数据统计信息
     * @returns {Object} 数据统计
     */
    getStatistics() {
        const stats = {};
        
        Object.keys(this.storageKeys).forEach(moduleKey => {
            if (moduleKey === 'BACKUP') return;
            
            const data = this.getModuleData(moduleKey);
            const moduleName = moduleKey.toLowerCase();
            
            switch (moduleKey) {
                case 'PROFILE':
                    stats.profile = {
                        hasData: !!data && data.nickname !== '访客',
                        lastUpdate: data?.lastUpdate
                    };
                    break;
                    
                case 'JOURNEY':
                    stats.journey = {
                        visitedCount: data?.visitedProvinces?.length || 0,
                        tripCount: Object.keys(data?.trips || {}).length,
                        lastUpdate: data?.lastUpdate
                    };
                    break;
                    
                case 'ALBUM':
                    stats.album = {
                        photoCount: data?.photos?.length || 0,
                        likeCount: Object.keys(data?.likes || {}).length,
                        lastUpdate: data?.lastUpdate
                    };
                    break;
                    
                case 'READING':
                    stats.reading = {
                        bookCount: data?.books?.length || 0,
                        lastUpdate: data?.lastUpdate
                    };
                    break;
                    
                case 'HOBBIES':
                    stats.hobbies = {
                        hobbyCount: data?.hobbies?.length || 0,
                        lastUpdate: data?.lastUpdate
                    };
                    break;
                    
                case 'PET':
                    stats.pet = {
                        petCount: data?.pets?.length || 0,
                        lastUpdate: data?.lastUpdate
                    };
                    break;
            }
        });
        
        return stats;
    }
}

// 创建全局数据管理器实例
window.dataManager = new DataManager();