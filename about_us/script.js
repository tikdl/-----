// About Us Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initializeCounterAnimation();
    initializeScrollAnimations();
    initializeLanguageSelector();
    initializeMobileNavigation();
    initializeParallaxEffects();
    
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

// Counter Animation for Statistics
function initializeCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');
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
            
            // You can implement actual language switching logic here
            console.log('Language changed to:', selectedLanguage);
        });
    }
}

// Mobile Navigation - Simplified for About page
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

// Parallax Effects
function initializeParallaxEffects() {
    const techCircles = document.querySelectorAll('.tech-circle');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        // Animate tech circles based on scroll
        techCircles.forEach((circle, index) => {
            const speed = 0.1 + (index * 0.05);
            circle.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Set Active Navigation
function setActiveNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname;
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '../about-us/' || 
            link.getAttribute('href') === '/about-us/' ||
            currentPath.includes('about-us')) {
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

// Smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Enhanced team leader interactions
document.querySelector('.team-leader').addEventListener('mouseenter', function() {
    const avatar = this.querySelector('.member-avatar');
    avatar.style.transform = 'scale(1.1) rotate(5deg)';
});

document.querySelector('.team-leader').addEventListener('mouseleave', function() {
    const avatar = this.querySelector('.member-avatar');
    avatar.style.transform = 'scale(1) rotate(0deg)';
});

// Mission card interactions
document.querySelectorAll('.mission-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        const icon = this.querySelector('.mission-icon');
        icon.style.transform = 'scale(1.1) rotate(10deg)';
    });
    
    card.addEventListener('mouseleave', function() {
        const icon = this.querySelector('.mission-icon');
        icon.style.transform = 'scale(1) rotate(0deg)';
    });
});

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

// Optimize scroll events
const optimizedScrollHandler = debounce(() => {
    // Scroll-based animations can be added here
}, 16); // ~60fps

window.addEventListener('scroll', optimizedScrollHandler);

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

// Intersection Observer for progressive image loading (if needed)
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        images.forEach(img => {
            img.src = img.dataset.src;
            img.classList.remove('lazy');
        });
    }
}

// Initialize lazy loading if needed
initializeLazyLoading();

// Error handling for failed resources
window.addEventListener('error', function(e) {
    console.warn('Resource failed to load:', e.target.src || e.target.href);
    
    // Handle image load failures
    if (e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
    }
}, true);

// Analytics tracking (if needed)
function trackPageView() {
    // Add your analytics tracking code here
    console.log('About Us page viewed');
}

// Track page view
trackPageView();

// Export functions for external use if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeCounterAnimation,
        initializeScrollAnimations,
        showNotification
    };
}
