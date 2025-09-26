// About Us Page JavaScript - FIXED VERSION

document.addEventListener('DOMContentLoaded', function() {
    // Only initialize functions that are relevant to this page
    initializeScrollAnimations();
    initializeLanguageSelector();
    initializeCounterAnimation();
    initializeMobileNavigation();
    initializeParallaxEffects();
    initializeFAQDropdowns(); // Added this line
    
    // Set active navigation
    setActiveNavigation();
    
    // Apply theme
    detectAndApplyTheme();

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

// Counter Animation for Statistics
function initializeCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');
    
    if (counters.length === 0) {
        console.log('No stat counters found on this page');
        return;
    }
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.5
    });

    counters.forEach(counter => {
        observer.observe(counter);
    });
}

function animateCounter(element) {
    if (!element) return;
    
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;
    
    element.classList.add('animated');
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        
        // Format numbers with commas and special handling for percentage
        if (element.textContent.includes('%') || target < 100) {
            element.textContent = Math.floor(current) + (target < 100 ? '%' : '');
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Scroll Animations
function initializeScrollAnimations() {
    const animatedElements = document.querySelectorAll(`
        .hero-container,
        .story-container,
        .mission-card,
        .team-member,
        .value-item,
        .technology-container,
        .cta-container
    `);

    if (animatedElements.length === 0) {
        console.log('No animated elements found on this page');
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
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
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.6s ease-out';
        
        observer.observe(element);
    });
}

// Language Selector - FIXED
function initializeLanguageSelector() {
    const languageSelect = document.getElementById('language-select');
    
    if (!languageSelect) {
        console.log('Language selector not found on this page');
        return;
    }
    
    const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
    languageSelect.value = savedLanguage;
    
    languageSelect.addEventListener('change', function() {
        const selectedLanguage = this.value;
        localStorage.setItem('selectedLanguage', selectedLanguage);
        showNotification('Language preference saved', 'success');
        console.log('Language changed to:', selectedLanguage);
    });
}

// Mobile Navigation - FIXED
function initializeMobileNavigation() {
    const homeFab = document.querySelector('.mobile-fab[href="../index.html"]');
    
    if (!homeFab) {
        console.log('Home FAB not found on this page');
        return;
    }
    
    homeFab.addEventListener('click', function(e) {
        createRippleEffect(this, e);
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });
}

// Parallax Effects - FIXED
function initializeParallaxEffects() {
    const techCircles = document.querySelectorAll('.tech-circle');
    
    if (techCircles.length === 0) {
        console.log('No tech circles found for parallax');
        return;
    }
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        techCircles.forEach((circle, index) => {
            const speed = 0.1 + (index * 0.05);
            circle.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Set Active Navigation - FIXED
function setActiveNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname;
    
    navLinks.forEach(link => {
        if (link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '../about-us/' || 
                link.getAttribute('href') === '/about-us/' ||
                currentPath.includes('about-us')) {
                link.classList.add('active');
            }
        }
    });
}

// FAQ Dropdown Functionality
function initializeFAQDropdowns() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    if (faqItems.length === 0) {
        console.log('No FAQ items found on this page');
        return;
    }

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', function() {
                // Close other open FAQ items (optional - for accordion behavior)
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                    }
                });
                
                // Toggle current FAQ item
                item.classList.toggle('active');
            });
        }
    });
}

// Utility Functions - FIXED
function createRippleEffect(element, event) {
    if (!element || !event) return;
    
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
    
    setTimeout(() => {
        if (ripple.parentNode) {
            ripple.remove();
        }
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
    
    setTimeout(() => notification.classList.add('show'), 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Theme detection and application - FIXED
function detectAndApplyTheme() {
    try {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            document.body.classList.toggle('light-mode', savedTheme === 'light');
        } else if (!prefersDark) {
            document.body.classList.add('light-mode');
        }
    } catch (error) {
        console.log('Theme detection error:', error);
    }
}

// Handle theme changes
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            document.body.classList.toggle('light-mode', !e.matches);
        }
    });
}

// Error handling - FIXED
window.addEventListener('error', function(e) {
    if (e.target && e.target !== window) {
        console.warn('Resource failed to load:', e.target.src || e.target.href || 'unknown resource');
        
        if (e.target.tagName === 'IMG') {
            e.target.style.display = 'none';
        }
    }
}, true);

console.log('About Us page scripts loaded successfully');
