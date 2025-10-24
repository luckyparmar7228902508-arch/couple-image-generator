// Couple Pose Generator - Main Application Logic
class CouplesPoseGenerator {
    constructor() {
        this.currentPose = null;
        this.favorites = this.loadFavorites();
        this.filters = {
            category: 'all',
            difficulty: 'all',
            location: 'all',
            props: 'all'
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.renderFavorites();
        this.updateStats();
    }
    
    bindEvents() {
        // Main action buttons
        document.getElementById('generate-btn').addEventListener('click', () => this.generatePose());
        document.getElementById('surprise-btn').addEventListener('click', () => this.surpriseMe());
        document.getElementById('new-pose-btn').addEventListener('click', () => this.generatePose());
        
        // Filter change events
        document.getElementById('category-select').addEventListener('change', (e) => {
            this.filters.category = e.target.value;
        });
        
        document.getElementById('difficulty-select').addEventListener('change', (e) => {
            this.filters.difficulty = e.target.value;
        });
        
        document.getElementById('location-select').addEventListener('change', (e) => {
            this.filters.location = e.target.value;
        });
        
        document.getElementById('props-select').addEventListener('change', (e) => {
            this.filters.props = e.target.value;
        });
        
        // Pose action buttons
        document.getElementById('favorite-btn').addEventListener('click', () => this.toggleFavorite());
        document.getElementById('share-btn').addEventListener('click', () => this.sharePose());
        document.getElementById('save-btn').addEventListener('click', () => this.savePose());
        
        // Favorites management
        document.getElementById('clear-favorites-btn').addEventListener('click', () => this.clearFavorites());
    }
    
    generatePose() {
        // Show loading state
        this.showLoading();
        
        // Simulate loading time for better UX
        setTimeout(() => {
            const pose = PoseUtils.getRandomPose(this.filters);
            
            if (pose) {
                this.displayPose(pose);
            } else {
                this.showNoResults();
            }
        }, 500);
    }
    
    surpriseMe() {
        // Clear all filters for a true surprise
        this.filters = {
            category: 'all',
            difficulty: 'all',
            location: 'all',
            props: 'all'
        };
        
        // Update filter selects
        document.getElementById('category-select').value = 'all';
        document.getElementById('difficulty-select').value = 'all';
        document.getElementById('location-select').value = 'all';
        document.getElementById('props-select').value = 'all';
        
        // Generate random pose
        this.generatePose();
    }
    
    displayPose(pose) {
        this.currentPose = pose;
        
        // Hide welcome message and show pose card
        document.getElementById('welcome-message').style.display = 'none';
        const poseCard = document.getElementById('pose-card');
        poseCard.classList.remove('hidden');
        
        // Populate pose information
        document.getElementById('pose-title').textContent = pose.title;
        document.getElementById('pose-category').textContent = pose.category.charAt(0).toUpperCase() + pose.category.slice(1);
        document.getElementById('pose-difficulty').textContent = pose.difficulty.charAt(0).toUpperCase() + pose.difficulty.slice(1);
        document.getElementById('pose-description').textContent = pose.description;
        document.getElementById('pose-location').textContent = pose.location.charAt(0).toUpperCase() + pose.location.slice(1);
        document.getElementById('pose-props').textContent = pose.props.charAt(0).toUpperCase() + pose.props.slice(1);
        document.getElementById('pose-duration').textContent = pose.duration;
        
        // Populate instructions
        const stepsList = document.getElementById('pose-steps');
        stepsList.innerHTML = '';
        pose.instructions.forEach(instruction => {
            const li = document.createElement('li');
            li.textContent = instruction;
            stepsList.appendChild(li);
        });
        
        // Populate tips
        const tipsList = document.getElementById('pose-tips-list');
        tipsList.innerHTML = '';
        pose.tips.forEach(tip => {
            const li = document.createElement('li');
            li.textContent = tip;
            tipsList.appendChild(li);
        });
        
        // Update favorite button state
        this.updateFavoriteButton();
        
        // Add animation
        poseCard.classList.add('fade-in');
        setTimeout(() => poseCard.classList.remove('fade-in'), 600);
        
        // Scroll to pose card
        poseCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    showLoading() {
        const generateBtn = document.getElementById('generate-btn');
        const originalHTML = generateBtn.innerHTML;
        
        generateBtn.innerHTML = '<div class="loading"></div> Generating...';
        generateBtn.disabled = true;
        
        setTimeout(() => {
            generateBtn.innerHTML = originalHTML;
            generateBtn.disabled = false;
        }, 500);
    }
    
    showNoResults() {
        // Show a message when no poses match the filters
        const poseCard = document.getElementById('pose-card');
        poseCard.classList.add('hidden');
        
        const welcomeMessage = document.getElementById('welcome-message');
        welcomeMessage.style.display = 'block';
        
        // Temporarily show no results message
        const originalContent = welcomeMessage.innerHTML;
        welcomeMessage.innerHTML = `
            <div class="welcome-content">
                <i class="fas fa-search"></i>
                <h2>No Poses Found</h2>
                <p>Try adjusting your filters to find more poses that match your preferences.</p>
                <button class="btn btn-primary" onclick="app.clearFilters()">
                    <i class="fas fa-refresh"></i>
                    Clear Filters
                </button>
            </div>
        `;
        
        // Restore original content after 5 seconds
        setTimeout(() => {
            welcomeMessage.innerHTML = originalContent;
        }, 5000);
    }
    
    clearFilters() {
        this.filters = {
            category: 'all',
            difficulty: 'all',
            location: 'all',
            props: 'all'
        };
        
        // Update filter selects
        document.getElementById('category-select').value = 'all';
        document.getElementById('difficulty-select').value = 'all';
        document.getElementById('location-select').value = 'all';
        document.getElementById('props-select').value = 'all';
        
        // Restore welcome message
        location.reload();
    }
    
    toggleFavorite() {
        if (!this.currentPose) return;
        
        const poseId = this.currentPose.id;
        const favoriteBtn = document.getElementById('favorite-btn');
        
        if (this.favorites.some(fav => fav.id === poseId)) {
            // Remove from favorites
            this.favorites = this.favorites.filter(fav => fav.id !== poseId);
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
            favoriteBtn.classList.remove('active');
            this.showNotification('Removed from favorites', 'info');
        } else {
            // Add to favorites
            this.favorites.push({
                ...this.currentPose,
                dateAdded: new Date().toISOString()
            });
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteBtn.classList.add('active');
            this.showNotification('Added to favorites!', 'success');
        }
        
        this.saveFavorites();
        this.renderFavorites();
    }
    
    updateFavoriteButton() {
        if (!this.currentPose) return;
        
        const favoriteBtn = document.getElementById('favorite-btn');
        const isFavorite = this.favorites.some(fav => fav.id === this.currentPose.id);
        
        if (isFavorite) {
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteBtn.classList.add('active');
        } else {
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
            favoriteBtn.classList.remove('active');
        }
    }
    
    renderFavorites() {
        const container = document.getElementById('favorites-container');
        
        if (this.favorites.length === 0) {
            container.innerHTML = `
                <div class="empty-favorites">
                    <i class="far fa-heart"></i>
                    <p>No favorite poses yet. Start generating poses and click the heart icon to save your favorites!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.favorites.map(pose => `
            <div class="favorite-item" onclick="app.displayPose(${JSON.stringify(pose).replace(/"/g, '&quot;')})">
                <h4>${pose.title}</h4>
                <p>${pose.description.substring(0, 100)}${pose.description.length > 100 ? '...' : ''}</p>
                <div class="favorite-item-meta">
                    <span>${pose.category}</span>
                    <span>${pose.difficulty}</span>
                    <span>${pose.location}</span>
                </div>
            </div>
        `).join('');
    }
    
    clearFavorites() {
        if (this.favorites.length === 0) return;
        
        if (confirm('Are you sure you want to clear all favorite poses?')) {
            this.favorites = [];
            this.saveFavorites();
            this.renderFavorites();
            this.updateFavoriteButton();
            this.showNotification('All favorites cleared', 'info');
        }
    }
    
    sharePose() {
        if (!this.currentPose) return;
        
        if (navigator.share) {
            // Use native sharing if available
            navigator.share({
                title: `Couple Pose: ${this.currentPose.title}`,
                text: this.currentPose.description,
                url: window.location.href
            }).catch(console.error);
        } else {
            // Fallback to clipboard
            const shareText = `Check out this couple pose: "${this.currentPose.title}"\n\n${this.currentPose.description}\n\nGenerated by Couple Pose Generator`;
            
            if (navigator.clipboard) {
                navigator.clipboard.writeText(shareText).then(() => {
                    this.showNotification('Pose copied to clipboard!', 'success');
                }).catch(() => {
                    this.fallbackCopyText(shareText);
                });
            } else {
                this.fallbackCopyText(shareText);
            }
        }
    }
    
    fallbackCopyText(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showNotification('Pose copied to clipboard!', 'success');
        } catch (err) {
            this.showNotification('Could not copy pose. Please try again.', 'error');
        }
        
        document.body.removeChild(textArea);
    }
    
    savePose() {
        if (!this.currentPose) return;
        
        const poseData = {
            title: this.currentPose.title,
            category: this.currentPose.category,
            difficulty: this.currentPose.difficulty,
            description: this.currentPose.description,
            instructions: this.currentPose.instructions,
            tips: this.currentPose.tips,
            location: this.currentPose.location,
            props: this.currentPose.props,
            duration: this.currentPose.duration,
            savedDate: new Date().toLocaleDateString()
        };
        
        const dataStr = JSON.stringify(poseData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `couple-pose-${this.currentPose.title.toLowerCase().replace(/\s+/g, '-')}.json`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification('Pose saved successfully!', 'success');
    }
    
    loadFavorites() {
        try {
            const saved = localStorage.getItem('couple-pose-favorites');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading favorites:', error);
            return [];
        }
    }
    
    saveFavorites() {
        try {
            localStorage.setItem('couple-pose-favorites', JSON.stringify(this.favorites));
        } catch (error) {
            console.error('Error saving favorites:', error);
            this.showNotification('Could not save favorites', 'error');
        }
    }
    
    updateStats() {
        // Update the stats in the welcome message
        const totalPoses = POSES_DATA.length;
        const categories = [...new Set(POSES_DATA.map(pose => pose.category))].length;
        const difficulties = [...new Set(POSES_DATA.map(pose => pose.difficulty))].length;
        
        // Update stat numbers if elements exist
        const statNumbers = document.querySelectorAll('.stat-number');
        if (statNumbers.length >= 3) {
            statNumbers[0].textContent = `${totalPoses}+`;
            statNumbers[1].textContent = categories;
            statNumbers[2].textContent = difficulties;
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles if not already present
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 10px;
                    color: white;
                    font-weight: 500;
                    z-index: 1000;
                    animation: slideInRight 0.3s ease-out;
                    max-width: 300px;
                }
                
                .notification-success { background: linear-gradient(135deg, #48bb78, #38a169); }
                .notification-error { background: linear-gradient(135deg, #f56565, #e53e3e); }
                .notification-info { background: linear-gradient(135deg, #4299e1, #3182ce); }
                
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                @keyframes slideOutRight {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                }
            `;
            document.head.appendChild(styles);
        }
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Utility method to get pose statistics
    getStats() {
        const stats = {
            total: POSES_DATA.length,
            byCategory: {},
            byDifficulty: {},
            byLocation: {},
            byProps: {}
        };
        
        POSES_DATA.forEach(pose => {
            // Count by category
            stats.byCategory[pose.category] = (stats.byCategory[pose.category] || 0) + 1;
            
            // Count by difficulty
            stats.byDifficulty[pose.difficulty] = (stats.byDifficulty[pose.difficulty] || 0) + 1;
            
            // Count by location
            stats.byLocation[pose.location] = (stats.byLocation[pose.location] || 0) + 1;
            
            // Count by props
            stats.byProps[pose.props] = (stats.byProps[pose.props] || 0) + 1;
        });
        
        return stats;
    }
}

// Enhanced features and utilities
class PoseEnhancements {
    static addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Spacebar or Enter to generate new pose
            if (e.code === 'Space' || e.code === 'Enter') {
                if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
                    e.preventDefault();
                    app.generatePose();
                }
            }
            
            // 'S' key for surprise me
            if (e.code === 'KeyS' && !e.ctrlKey && !e.metaKey) {
                if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
                    e.preventDefault();
                    app.surpriseMe();
                }
            }
            
            // 'F' key to toggle favorite
            if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey) {
                if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
                    e.preventDefault();
                    app.toggleFavorite();
                }
            }
        });
    }
    
    static addSwipeGestures() {
        let startX = 0;
        let startY = 0;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            // Swipe left for new pose
            if (Math.abs(diffX) > Math.abs(diffY) && diffX > 50) {
                app.generatePose();
            }
            
            // Swipe right for surprise
            if (Math.abs(diffX) > Math.abs(diffY) && diffX < -50) {
                app.surpriseMe();
            }
            
            startX = 0;
            startY = 0;
        });
    }
    
    static addAnimations() {
        // Add intersection observer for scroll animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('slide-in');
                }
            });
        });
        
        // Observe elements that should animate on scroll
        document.querySelectorAll('.pose-card, .favorites-section').forEach(el => {
            observer.observe(el);
        });
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create global app instance
    window.app = new CouplesPoseGenerator();
    
    // Add enhanced features
    PoseEnhancements.addKeyboardShortcuts();
    PoseEnhancements.addSwipeGestures();
    PoseEnhancements.addAnimations();
    
    // Add helpful tooltips
    const tooltips = [
        { selector: '#generate-btn', text: 'Generate a new pose (Spacebar)' },
        { selector: '#surprise-btn', text: 'Random pose from all categories (S key)' },
        { selector: '#favorite-btn', text: 'Add to favorites (F key)' }
    ];
    
    tooltips.forEach(({ selector, text }) => {
        const element = document.querySelector(selector);
        if (element) {
            element.title = text;
        }
    });
    
    console.log('🎭 Couple Pose Generator loaded successfully!');
    console.log('💡 Keyboard shortcuts: Spacebar (new pose), S (surprise), F (favorite)');
    console.log('📱 Mobile: Swipe left (new pose), swipe right (surprise)');
});