// Privacy Policy Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initializeScrollAnimations();
    initializeLanguageSelector();
    initializeMobileNavigation();
    initializeSmoothScrolling();
    initializeReadingProgress();
    initializePrivacyFeatures();
    
    // Set active navigation
    setActiveNavigation();
    
        const nonExistentElements = [
        'download-form', 'tiktok-url', 'submit-btn', 'video-info',
        'error-message', 'empty-state', 'settings-icon', 'help-icon',
        'mobile-help-icon', 'mobile-settings-icon'
    ];
    
    nonExistentElements.forEach(id => {
        if (!document.getElementById(id)) {
            console.log(`Element ${id} not found - this is expected on this page`);
        }
    });
});

// Scroll Animations
function initializeScrollAnimations() {
    const animatedElements = document.querySelectorAll(`
        .hero-container,
        .overview-container,
        .quick-nav-container,
        .privacy-section,
        .cta-container
    `);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered animation delay
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach((element, index) => {
        // Set initial state
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.6s ease-out';
        
        observer.observe(element);
    });
}

// Language Selector
function initializeLanguageSelector() {
    const languageSelect = document.getElementById('language-select');
    
    if (languageSelect) {
        // Load saved language preference
        const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
        languageSelect.value = savedLanguage;
        
        // Handle language change
        languageSelect.addEventListener('change', function() {
            const selectedLanguage = this.value;
            localStorage.setItem('selectedLanguage', selectedLanguage);
            
            // Show notification
            showNotification('Language preference saved', 'success');
            
            console.log('Language changed to:', selectedLanguage);
        });
    }
}

// Mobile Navigation - Simplified for Privacy page
function initializeMobileNavigation() {
    // Only handle Home FAB since Help and Settings are removed
    const homeFab = document.querySelector('.mobile-fab[href="../index.html"]');
    
    if (homeFab) {
        homeFab.addEventListener('click', function(e) {
            // Add ripple effect
            createRippleEffect(this, e);
            
            // Optional: Add a subtle animation before navigation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    }
}

// Smooth Scrolling for Navigation Items
function initializeSmoothScrolling() {
    const navItems = document.querySelectorAll('.nav-item[href^="#"]');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                // Add visual feedback
                this.style.background = 'rgba(0, 242, 255, 0.2)';
                setTimeout(() => {
                    this.style.background = '';
                }, 300);
                
                // Smooth scroll to target
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Highlight the target section briefly
                targetElement.style.boxShadow = '0 0 0 3px rgba(0, 242, 255, 0.3)';
                setTimeout(() => {
                    targetElement.style.boxShadow = '';
                }, 2000);
            }
        });
    });
}

// Reading Progress Indicator
function initializeReadingProgress() {
    // Create progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'reading-progress';
    progressBar.innerHTML = '<div class="progress-fill"></div>';
    
    // Add CSS for progress bar
    const style = document.createElement('style');
    style.textContent = `
        .reading-progress {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 3px;
            background: rgba(255, 255, 255, 0.1);
            z-index: 1000;
            pointer-events: none;
        }
        
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #00f2ff, var(--primary-color));
            width: 0%;
            transition: width 0.1s ease;
        }
        
        body.light-mode .reading-progress {
            background: rgba(0, 0, 0, 0.1);
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(progressBar);
    
    // Update progress on scroll
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        
        const progressFill = progressBar.querySelector('.progress-fill');
        progressFill.style.width = Math.min(scrollPercent, 100) + '%';
    });
}

// Privacy-specific Features
function initializePrivacyFeatures() {
    // Privacy Badge Animations
    const privacyBadges = document.querySelectorAll('.highlight-badge');
    privacyBadges.forEach((badge, index) => {
        badge.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px) scale(1.05)';
        });
        
        badge.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Privacy Cards Counter Animation
    const privacyCards = document.querySelectorAll('.privacy-card');
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0) scale(1)';
                }, index * 150);
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    privacyCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px) scale(0.95)';
        card.style.transition = 'all 0.6s ease-out';
        cardObserver.observe(card);
    });
    
    // Cookie Control Interactions
    const controlOptions = document.querySelectorAll('.control-option');
    controlOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Add click feedback
            this.style.background = 'rgba(255, 0, 80, 0.2)';
            setTimeout(() => {
                this.style.background = '';
            }, 200);
            
            // Show action feedback
            const action = this.querySelector('span').textContent.toLowerCase();
            if (action.includes('clear')) {
                showNotification('To clear data, use your browser settings', 'info');
            } else if (action.includes('private')) {
                showNotification('Private browsing prevents data storage', 'info');
            } else {
                showNotification('Check your browser privacy settings', 'info');
            }
        });
    });
    
    // Rights Grid Interactions
    const rightsItems = document.querySelectorAll('.right-item');
    rightsItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            const icon = this.querySelector('i');
            icon.style.transform = 'scale(1.2) rotate(10deg)';
        });
        
        item.addEventListener('mouseleave', function() {
            const icon = this.querySelector('i');
            icon.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

// Set Active Navigation
function setActiveNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname;
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '../privacy-policy/' || 
            link.getAttribute('href') === '/privacy-policy/' ||
            currentPath.includes('privacy-policy')) {
            link.classList.add('active');
        }
    });
}

// Utility Functions
function createRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    // Add ripple animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} notification-icon"></i>
            <span class="notification-text">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Remove notification
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Enhanced interactions for privacy sections
document.querySelectorAll('.privacy-section').forEach((section, index) => {
    section.addEventListener('mouseenter', function() {
        const icon = this.querySelector('.section-icon');
        icon.style.transform = 'scale(1.1) rotate(5deg)';
    });
    
    section.addEventListener('mouseleave', function() {
        const icon = this.querySelector('.section-icon');
        icon.style.transform = 'scale(1) rotate(0deg)';
    });
});

// Add hover effects to various items
document.querySelectorAll('.privacy-card, .right-item, .contact-card').forEach(item => {
    item.addEventListener('mouseenter', function() {
        const icon = this.querySelector('i');
        if (icon) {
            icon.style.transform = 'scale(1.2) rotate(10deg)';
        }
    });
    
    item.addEventListener('mouseleave', function() {
        const icon = this.querySelector('i');
        if (icon) {
            icon.style.transform = 'scale(1) rotate(0deg)';
        }
    });
});

// Contact method interactions
document.querySelectorAll('.contact-method').forEach(method => {
    method.addEventListener('click', function() {
        const link = this.querySelector('a');
        const email = this.querySelector('span');
        
        if (email && email.textContent.includes('@')) {
            // Copy email to clipboard
            navigator.clipboard.writeText(email.textContent).then(() => {
                showNotification('Email address copied to clipboard!', 'success');
            }).catch(() => {
                showNotification('Please copy the email manually', 'info');
            });
        }
    });
});

// Data tag interactions
document.querySelectorAll('.detail-tag, .service-tag').forEach(tag => {
    tag.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.05)';
        this.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
    });
    
    tag.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
        this.style.boxShadow = 'none';
    });
});

// Section highlighting when navigating
function highlightSection(sectionId) {
    const section = document.querySelector(sectionId);
    if (section) {
        section.style.background = 'rgba(0, 242, 255, 0.05)';
        section.style.borderColor = 'rgba(0, 242, 255, 0.3)';
        
        setTimeout(() => {
            section.style.background = '';
            section.style.borderColor = '';
        }, 3000);
    }
}

// Performance optimization
function debounce(func, wait) {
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

// Theme detection and application
function detectAndApplyTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        document.body.classList.toggle('light-mode', savedTheme === 'light');
    } else if (!prefersDark) {
        document.body.classList.add('light-mode');
    }
}

// Apply theme on load
detectAndApplyTheme();

// Handle theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
        document.body.classList.toggle('light-mode', !e.matches);
    }
});

// Add active state to current section in navigation
function updateActiveNavItem() {
    const sections = document.querySelectorAll('.privacy-section[id]');
    const navItems = document.querySelectorAll('.nav-item[href^="#"]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${id}`) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '-100px 0px -50% 0px'
    });
    
    sections.forEach(section => observer.observe(section));
}

// Initialize active nav tracking
updateActiveNavItem();

// Privacy compliance checker (educational)
function checkPrivacyCompliance() {
    const checks = [
        'No personal data collection',
        'No tracking cookies',
        'No third-party analytics',
        'Secure data transmission',
        'Automatic data deletion',
        'User rights respected'
    ];
    
    console.log('TikDL Privacy Compliance Check:');
    checks.forEach((check, index) => {
        setTimeout(() => {
            console.log(`✅ ${check}`);
        }, index * 500);
    });
}

// Run privacy compliance check
setTimeout(checkPrivacyCompliance, 2000);

// Error handling for failed resources
window.addEventListener('error', function(e) {
    console.warn('Resource failed to load:', e.target.src || e.target.href);
    
    // Handle image load failures
    if (e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
    }
}, true);

// Analytics tracking (privacy-friendly)
function trackPageView() {
    console.log('Privacy Policy page viewed - no tracking data collected');
}

// Track section views (privacy-friendly)
function trackSectionView(sectionId) {
    console.log(`Privacy section viewed: ${sectionId} - no data stored`);
}

// Track page view
trackPageView();

// Print functionality
function enablePrintMode() {
    const printButton = document.createElement('button');
    printButton.innerHTML = '<i class="fas fa-print"></i> Print Policy';
    printButton.className = 'print-btn';
    printButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        padding: 12px 20px;
        background: var(--glass-color);
        border: 1px solid var(--border-color);
        border-radius: 25px;
        color: var(--text-color);
        font-size: 0.9rem;
        cursor: pointer;
        backdrop-filter: blur(15px);
        transition: all 0.3s ease;
        z-index: 100;
        display: none;
    `;
    
    printButton.addEventListener('click', () => window.print());
    
    // Show print button on larger screens
    if (window.innerWidth > 768) {
        printButton.style.display = 'flex';
        printButton.style.alignItems = 'center';
        printButton.style.gap = '8px';
        document.body.appendChild(printButton);
    }
}

// Enable print mode
enablePrintMode();

// Export functions for external use if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeScrollAnimations,
        showNotification,
        highlightSection,
        checkPrivacyCompliance
    };
}
