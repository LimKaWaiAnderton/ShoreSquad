/**
 * ShoreSquad - Main Application JavaScript
 * Features: Mobile nav, weather API, event loading, animations, accessibility
 */

'use strict';

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Debounce function to limit rate of function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Local Storage helper with error handling
 */
const storage = {
    get: (key) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    },
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            return false;
        }
    },
    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    }
};

// ============================================
// NAVIGATION
// ============================================

class Navigation {
    constructor() {
        this.navToggle = document.querySelector('.nav-toggle');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-menu a');
        this.init();
    }

    init() {
        if (this.navToggle && this.navMenu) {
            this.navToggle.addEventListener('click', () => this.toggleMenu());
            
            // Close menu when clicking on a link
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => this.closeMenu());
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.navbar')) {
                    this.closeMenu();
                }
            });

            // Handle escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.navMenu.classList.contains('active')) {
                    this.closeMenu();
                }
            });
        }
    }

    toggleMenu() {
        const isActive = this.navMenu.classList.toggle('active');
        this.navToggle.setAttribute('aria-expanded', isActive);
    }

    closeMenu() {
        this.navMenu.classList.remove('active');
        this.navToggle.setAttribute('aria-expanded', 'false');
    }
}

// ============================================
// ANIMATED COUNTERS
// ============================================

class AnimatedCounter {
    constructor() {
        this.counters = document.querySelectorAll('.stat-number');
        this.animated = false;
        this.init();
    }

    init() {
        if (this.counters.length > 0) {
            this.observeCounters();
        }
    }

    observeCounters() {
        const options = {
            threshold: 0.5,
            rootMargin: '0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated) {
                    this.animated = true;
                    this.animateCounters();
                }
            });
        }, options);

        const statsSection = document.querySelector('.community-stats');
        if (statsSection) {
            observer.observe(statsSection);
        }
    }

    animateCounters() {
        this.counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // 60fps
            let current = 0;

            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    counter.textContent = Math.floor(current).toLocaleString();
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target.toLocaleString();
                }
            };

            updateCounter();
        });
    }
}

// ============================================
// WEATHER SERVICE
// ============================================

class WeatherService {
    constructor() {
        this.searchBtn = document.getElementById('weather-search-btn');
        this.locationInput = document.getElementById('location-input');
        this.weatherDisplay = document.querySelector('.weather-display');
        this.init();
    }

    init() {
        if (this.searchBtn && this.locationInput) {
            this.searchBtn.addEventListener('click', () => this.searchWeather());
            this.locationInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchWeather();
                }
            });

            // Load saved location
            const savedLocation = storage.get('lastLocation');
            if (savedLocation) {
                this.locationInput.value = savedLocation;
            }
        }
    }

    async searchWeather() {
        const location = this.locationInput.value.trim();
        
        if (!location) {
            this.showMessage('Please enter a location', 'error');
            return;
        }

        this.showLoading();
        storage.set('lastLocation', location);

        try {
            // Note: Replace with actual weather API when available
            // For demo purposes, using mock data
            await this.fetchWeatherData(location);
        } catch (error) {
            console.error('Weather fetch error:', error);
            this.showMessage('Unable to fetch weather data. Please try again.', 'error');
        }
    }

    async fetchWeatherData(location) {
        // Simulate API call with timeout
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock weather data - Replace with actual API call
        const mockData = {
            location: location,
            temperature: Math.floor(Math.random() * 15) + 20,
            condition: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain'][Math.floor(Math.random() * 4)],
            humidity: Math.floor(Math.random() * 30) + 50,
            windSpeed: Math.floor(Math.random() * 10) + 5
        };

        this.displayWeather(mockData);
    }

    displayWeather(data) {
        const weatherIcons = {
            'Sunny': '☀️',
            'Partly Cloudy': '⛅',
            'Cloudy': '☁️',
            'Light Rain': '🌧️'
        };

        const html = `
            <div class="weather-info">
                <h3>${data.location}</h3>
                <div class="weather-main">
                    <span class="weather-icon" role="img" aria-label="${data.condition}">${weatherIcons[data.condition] || '🌤️'}</span>
                    <span class="weather-temp">${data.temperature}°C</span>
                </div>
                <p class="weather-condition">${data.condition}</p>
                <div class="weather-details">
                    <div class="weather-detail">
                        <span>💧 Humidity:</span>
                        <span>${data.humidity}%</span>
                    </div>
                    <div class="weather-detail">
                        <span>💨 Wind:</span>
                        <span>${data.windSpeed} km/h</span>
                    </div>
                </div>
                <p class="weather-tip" style="margin-top: 1rem; padding: 1rem; background: rgba(0, 201, 167, 0.1); border-radius: 8px;">
                    ${this.getCleanupTip(data.condition)}
                </p>
            </div>
        `;

        this.weatherDisplay.innerHTML = html;
    }

    getCleanupTip(condition) {
        const tips = {
            'Sunny': '☀️ Perfect day for a beach cleanup! Don\'t forget sunscreen!',
            'Partly Cloudy': '⛅ Great conditions for outdoor activities. Stay hydrated!',
            'Cloudy': '☁️ Good weather for cleanup. Cooler temperatures ahead!',
            'Light Rain': '🌧️ Light rain expected. Bring waterproof gear if cleaning up!'
        };
        return tips[condition] || '🌤️ Check conditions before heading out!';
    }

    showLoading() {
        this.weatherDisplay.innerHTML = `
            <div class="loading">
                <p>🌊 Fetching weather data...</p>
            </div>
        `;
    }

    showMessage(message, type = 'info') {
        this.weatherDisplay.innerHTML = `
            <div class="message ${type}">
                <p>${message}</p>
            </div>
        `;
    }
}

// ============================================
// EVENTS MANAGER
// ============================================

class EventsManager {
    constructor() {
        this.eventsContainer = document.querySelector('.events-container');
        this.init();
    }

    init() {
        if (this.eventsContainer) {
            this.loadEvents();
        }
    }

    async loadEvents() {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Mock events data - Replace with actual API call
        const mockEvents = [
            {
                id: 1,
                title: 'Bondi Beach Cleanup',
                date: '2024-12-15',
                time: '09:00 AM',
                location: 'Bondi Beach, Sydney',
                participants: 24,
                image: '🏖️'
            },
            {
                id: 2,
                title: 'Manly Cove Squad Session',
                date: '2024-12-18',
                time: '10:30 AM',
                location: 'Manly Cove, Sydney',
                participants: 18,
                image: '🌊'
            },
            {
                id: 3,
                title: 'Coastal Clean Crew',
                date: '2024-12-22',
                time: '08:00 AM',
                location: 'Coogee Beach, Sydney',
                participants: 32,
                image: '🐚'
            }
        ];

        this.displayEvents(mockEvents);
    }

    displayEvents(events) {
        const html = events.map(event => `
            <article class="event-card">
                <div class="event-icon" role="img" aria-label="Event type">${event.image}</div>
                <h3>${event.title}</h3>
                <div class="event-details">
                    <p>📅 ${new Date(event.date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}</p>
                    <p>🕐 ${event.time}</p>
                    <p>📍 ${event.location}</p>
                    <p>👥 ${event.participants} squad members</p>
                </div>
                <button class="btn btn-primary" aria-label="Join ${event.title} event">
                    Join Cleanup
                </button>
            </article>
        `).join('');

        this.eventsContainer.innerHTML = html;
    }
}

// ============================================
// SMOOTH SCROLL
// ============================================

class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href !== '#' && href !== '') {
                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                        
                        // Update focus for accessibility
                        target.setAttribute('tabindex', '-1');
                        target.focus();
                    }
                }
            });
        });
    }
}

// ============================================
// PERFORMANCE OPTIMIZATION
// ============================================

// Lazy load images when Intersection Observer is supported
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ============================================
// INITIALIZATION
// ============================================

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

function initApp() {
    console.log('🌊 ShoreSquad initialized!');
    
    // Initialize all components
    new Navigation();
    new AnimatedCounter();
    new WeatherService();
    new EventsManager();
    new SmoothScroll();

    // Log performance metrics in development
    if (window.performance) {
        window.addEventListener('load', () => {
            const perfData = window.performance.timing;
            const loadTime = perfData.loadEventEnd - perfData.navigationStart;
            console.log(`⚡ Page loaded in ${loadTime}ms`);
        });
    }
}

// ============================================
// SERVICE WORKER REGISTRATION (PWA Support)
// ============================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment when service worker is implemented
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered:', reg))
        //     .catch(err => console.log('Service Worker registration failed:', err));
    });
}

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        storage,
        Navigation,
        AnimatedCounter,
        WeatherService,
        EventsManager
    };
}
