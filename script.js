// DOM Elements
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const backToTopBtn = document.getElementById('back-to-top');
const filterBtns = document.querySelectorAll('.filter-btn');
const menuItems = document.querySelectorAll('.menu-item');
const galleryPrev = document.getElementById('gallery-prev');
const galleryNext = document.getElementById('gallery-next');
const gallerySlides = document.querySelectorAll('.gallery-slide');
const galleryDots = document.querySelectorAll('.dot');
const reservationForm = document.getElementById('reservation-form');
const newsletterForm = document.querySelector('.newsletter-form');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const loadingScreen = document.getElementById('loading-screen');
const offerTimers = document.querySelectorAll('.offer-timer');

// Food Section Elements
const locationInput = document.getElementById('location-input');
const searchBtn = document.getElementById('search-btn');
const cuisineFilter = document.getElementById('cuisine-filter');
const priceFilter = document.getElementById('price-filter');
const distanceFilter = document.getElementById('distance-filter');
const categoryTabs = document.querySelectorAll('.category-tab');
const foodCards = document.querySelectorAll('.food-card');
const foodGrid = document.getElementById('food-grid');
const loadMoreBtn = document.getElementById('load-more-food');

// State
let currentSlide = 0;
let isScrolling = false;
let currentTheme = localStorage.getItem('theme') || 'light';
let countdownIntervals = [];
let currentFoodCategory = 'all';
let currentFoodFilters = {
    location: '',
    cuisine: '',
    price: '',
    distance: '10'
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initLoadingScreen();
    initMobileMenu();
    initScrollEffects();
    initMenuFilter();
    initGallery();
    initForms();
    initScrollAnimations();
    initCountdowns();
    initFoodSection();
    setMinDate();
    initMicroInteractions();
});

// Food Section Initialization
function initFoodSection() {
    initLocationSearch();
    initFoodFilters();
    initLoadMore();
}

// Location Search Functionality
function initLocationSearch() {
    if (searchBtn && locationInput) {
        searchBtn.addEventListener('click', performSearch);
        locationInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });

        // Auto-complete simulation
        locationInput.addEventListener('input', function() {
            const value = this.value.trim();
            if (value.length > 2) {
                showLocationSuggestions(value);
            } else {
                hideLocationSuggestions();
            }
        });
    }
}

function performSearch() {
    const location = locationInput.value.trim();
    const cuisine = cuisineFilter.value;
    const price = priceFilter.value;
    const distance = distanceFilter.value;

    if (!location) {
        showNotification('Please enter a location', 'error');
        return;
    }

    currentFoodFilters = { location, cuisine, price, distance };
    
    // Show loading state
    searchBtn.textContent = 'Searching...';
    searchBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        filterFoodCards();
        showNotification(`Found restaurants in ${location}`, 'success');
        searchBtn.textContent = 'Search';
        searchBtn.disabled = false;
    }, 1500);
}

function showLocationSuggestions(query) {
    // Remove existing suggestions
    hideLocationSuggestions();

    const suggestions = [
        `${query}, Downtown`,
        `${query} City Center`,
        `${query} Mall Area`,
        `${query} Business District`
    ];

    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'location-suggestions';
    suggestionsContainer.innerHTML = suggestions.map(suggestion => 
        `<div class="suggestion-item">${suggestion}</div>`
    ).join('');

    // Position suggestions
    const inputRect = locationInput.getBoundingClientRect();
    suggestionsContainer.style.cssText = `
        position: absolute;
        top: ${inputRect.bottom + 5}px;
        left: ${inputRect.left}px;
        width: ${inputRect.width}px;
        background: var(--bg-primary);
        border: 1px solid var(--border-color);
        border-radius: 8px;
        box-shadow: var(--shadow-medium);
        z-index: 1000;
        max-height: 200px;
        overflow-y: auto;
    `;

    locationInput.parentNode.appendChild(suggestionsContainer);

    // Add click handlers
    suggestionsContainer.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', function() {
            locationInput.value = this.textContent;
            hideLocationSuggestions();
            performSearch();
        });
    });
}

function hideLocationSuggestions() {
    const existingSuggestions = document.querySelector('.location-suggestions');
    if (existingSuggestions) {
        existingSuggestions.remove();
    }
}

// Food Category Filters
function initFoodFilters() {
    categoryTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            categoryTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');

            currentFoodCategory = this.getAttribute('data-category');
            filterFoodCards();
        });
    });

    // Filter dropdowns
    [cuisineFilter, priceFilter, distanceFilter].forEach(filter => {
        filter.addEventListener('change', function() {
            currentFoodFilters[this.id.replace('-filter', '')] = this.value;
            filterFoodCards();
        });
    });
}

function filterFoodCards() {
    const filteredCards = Array.from(foodCards).filter(card => {
        const category = card.getAttribute('data-category');
        const cuisine = card.getAttribute('data-cuisine');
        const price = card.getAttribute('data-price');
        
        // Category filter
        if (currentFoodCategory !== 'all' && category !== currentFoodCategory) {
            return false;
        }
        
        // Cuisine filter
        if (currentFoodFilters.cuisine && cuisine !== currentFoodFilters.cuisine) {
            return false;
        }
        
        // Price filter
        if (currentFoodFilters.price && price !== currentFoodFilters.price) {
            return false;
        }
        
        return true;
    });

    // Hide all cards first
    foodCards.forEach(card => {
        card.style.display = 'none';
        card.classList.add('hidden');
    });

    // Show filtered cards with staggered animation
    filteredCards.forEach((card, index) => {
        setTimeout(() => {
            card.style.display = 'block';
            card.classList.remove('hidden');
            card.style.animation = `fadeInUp 0.5s ease forwards`;
        }, index * 100);
    });

    // Update load more button visibility
    if (loadMoreBtn) {
        loadMoreBtn.style.display = filteredCards.length > 6 ? 'block' : 'none';
    }
}

// Load More Functionality
function initLoadMore() {
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreFood);
    }
}

function loadMoreFood() {
    // Simulate loading more restaurants
    loadMoreBtn.textContent = 'Loading...';
    loadMoreBtn.disabled = true;

    setTimeout(() => {
        // Add more food cards (simulation)
        const newCards = createFoodCards(3);
        newCards.forEach((card, index) => {
            foodGrid.appendChild(card);
            setTimeout(() => {
                card.style.animation = `fadeInUp 0.5s ease forwards`;
            }, index * 100);
        });

        loadMoreBtn.textContent = 'Load More Restaurants';
        loadMoreBtn.disabled = false;
        showNotification('More restaurants loaded', 'success');
    }, 1000);
}

function createFoodCards(count) {
    const cards = [];
    const restaurantData = [
        { name: 'Taco Fiesta', cuisine: 'mexican', price: 'budget', rating: 4.3, distance: 1.8, time: '15-25 min' },
        { name: 'Pasta Paradise', cuisine: 'italian', price: 'moderate', rating: 4.5, distance: 3.2, time: '20-30 min' },
        { name: 'Sushi Express', cuisine: 'japanese', price: 'expensive', rating: 4.7, distance: 4.5, time: '30-40 min' }
    ];

    for (let i = 0; i < count; i++) {
        const data = restaurantData[i % restaurantData.length];
        const card = document.createElement('div');
        card.className = 'food-card';
        card.setAttribute('data-category', 'restaurants');
        card.setAttribute('data-cuisine', data.cuisine);
        card.setAttribute('data-price', data.price);
        card.style.display = 'none';
        
        card.innerHTML = `
            <div class="food-image">
                <img src="https://picsum.photos/seed/${data.name}/400/200" alt="${data.name}">
                <div class="food-rating">⭐ ${data.rating}</div>
            </div>
            <div class="food-content">
                <h3>${data.name}</h3>
                <p class="food-cuisine">${data.cuisine.charAt(0).toUpperCase() + data.cuisine.slice(1)} • Restaurant</p>
                <p class="food-description">Delicious ${data.cuisine} cuisine with authentic flavors</p>
                <div class="food-meta">
                    <span class="food-distance">${data.distance} km away</span>
                    <span class="food-price">${getPriceSymbol(data.price)}</span>
                    <span class="food-time">${data.time}</span>
                </div>
                <div class="food-actions">
                    <button class="btn btn-outline">View Menu</button>
                    <button class="btn btn-primary">Book Table</button>
                </div>
            </div>
        `;
        
        cards.push(card);
    }
    
    return cards;
}

function getPriceSymbol(price) {
    const symbols = {
        'budget': '$',
        'moderate': '$$',
        'expensive': '$$$',
        'fine-dining': '$$$$'
    };
    return symbols[price] || '$';
}

// Theme Management
function initTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon();
    
    themeToggle.addEventListener('click', toggleTheme);
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeIcon();
    
    // Add animation
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    // Show notification
    showNotification(`Switched to ${currentTheme} mode`, 'success');
}

function updateThemeIcon() {
    themeIcon.textContent = currentTheme === 'light' ? '🌙' : '☀️';
}

// Loading Screen
function initLoadingScreen() {
    // Hide loading screen after content loads
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 2000);
    
    // Add progress simulation
    simulateLoadingProgress();
}

function simulateLoadingProgress() {
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position: absolute;
        bottom: 50px;
        left: 50%;
        transform: translateX(-50%);
        width: 200px;
        height: 4px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 2px;
        overflow: hidden;
    `;
    
    const progressFill = document.createElement('div');
    progressFill.style.cssText = `
        height: 100%;
        background: white;
        width: 0;
        transition: width 2s ease;
    `;
    
    progressBar.appendChild(progressFill);
    loadingScreen.querySelector('.loading-content').appendChild(progressBar);
    
    // Animate progress
    setTimeout(() => {
        progressFill.style.width = '100%';
    }, 100);
}

// Mobile Menu
function initMobileMenu() {
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Add animation class
        if (navMenu.classList.contains('active')) {
            navMenu.style.animation = 'slideInDown 0.3s ease';
        }
    });

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

// Scroll Effects
function initScrollEffects() {
    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
            backToTopBtn.classList.add('show');
        } else {
            navbar.classList.remove('scrolled');
            backToTopBtn.classList.remove('show');
        }

        // Throttle scroll animations
        if (!isScrolling) {
            window.requestAnimationFrame(function() {
                handleScrollAnimation();
                isScrolling = false;
            });
            isScrolling = true;
        }
    });

    // Back to top button
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - navbar.offsetHeight;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Menu Filter
function initMenuFilter() {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');

            const filterValue = this.getAttribute('data-filter');
            
            // First hide all items
            menuItems.forEach(item => {
                item.style.display = 'none';
                item.classList.add('hidden');
            });
            
            // Then show filtered items with staggered animation
            const filteredItems = Array.from(menuItems).filter(item => {
                return filterValue === 'all' || item.getAttribute('data-category') === filterValue;
            });
            
            filteredItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.display = 'block';
                    item.classList.remove('hidden');
                    item.style.animation = `fadeInUp 0.5s ease forwards`;
                }, index * 100);
            });
        });
    });
}

// Gallery Slider
function initGallery() {
    function showSlide(index) {
        // Hide all slides
        gallerySlides.forEach(slide => slide.classList.remove('active'));
        galleryDots.forEach(dot => dot.classList.remove('active'));

        // Show current slide
        gallerySlides[index].classList.add('active');
        galleryDots[index].classList.add('active');
        currentSlide = index;
        
        // Add zoom effect to active slide
        gallerySlides[index].style.animation = 'zoomIn 0.5s ease';
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % gallerySlides.length;
        showSlide(currentSlide);
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + gallerySlides.length) % gallerySlides.length;
        showSlide(currentSlide);
    }

    // Event listeners
    galleryNext.addEventListener('click', nextSlide);
    galleryPrev.addEventListener('click', prevSlide);

    // Dot navigation
    galleryDots.forEach((dot, index) => {
        dot.addEventListener('click', function() {
            showSlide(index);
        });
    });

    // Auto-play gallery
    const galleryInterval = setInterval(nextSlide, 5000);

    // Pause on hover
    const galleryContainer = document.querySelector('.gallery-slider');
    galleryContainer.addEventListener('mouseenter', () => clearInterval(galleryInterval));
    galleryContainer.addEventListener('mouseleave', () => {
        setInterval(nextSlide, 5000);
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
    });
}

// Form Handling
function initForms() {
    // Reservation form
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateReservationForm()) {
                // Show loading state
                const submitBtn = this.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Submitting...';
                submitBtn.disabled = true;
                
                // Simulate API call
                setTimeout(() => {
                    showNotification('Reservation request submitted successfully! We will contact you soon.', 'success');
                    reservationForm.reset();
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }, 2000);
            }
        });
        
        // Add real-time validation
        const inputs = reservationForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                if (this.classList.contains('error')) {
                    validateField(this);
                }
            });
        });
    }

    // Newsletter form
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            
            if (validateEmail(email)) {
                showNotification('Thank you for subscribing to our newsletter!', 'success');
                this.reset();
            } else {
                showNotification('Please enter a valid email address.', 'error');
            }
        });
    }
}

// Enhanced Form Validation
function validateField(field) {
    const fieldName = field.name;
    const fieldValue = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Remove previous error
    clearFieldError(field);
    
    // Validation rules
    switch(fieldName) {
        case 'name':
            if (fieldValue.length < 2) {
                isValid = false;
                errorMessage = 'Please enter your full name';
            }
            break;
        case 'email':
            if (!validateEmail(fieldValue)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
            break;
        case 'phone':
            if (!validatePhone(fieldValue)) {
                isValid = false;
                errorMessage = 'Please enter a valid phone number';
            }
            break;
        case 'date':
            if (!fieldValue) {
                isValid = false;
                errorMessage = 'Please select a date';
            } else {
                const selectedDate = new Date(fieldValue);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                if (selectedDate < today) {
                    isValid = false;
                    errorMessage = 'Please select a future date';
                }
            }
            break;
        case 'time':
            if (!fieldValue) {
                isValid = false;
                errorMessage = 'Please select a time';
            }
            break;
        case 'guests':
            if (!fieldValue) {
                isValid = false;
                errorMessage = 'Please select number of guests';
            }
            break;
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.classList.add('error');
    
    // Create error message element
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    
    // Insert error message after the field
    field.parentNode.insertBefore(errorElement, field.nextSibling);
    
    // Shake animation
    field.style.animation = 'shake 0.5s ease';
}

function clearFieldError(field) {
    field.classList.remove('error');
    const errorMessage = field.parentNode.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
    field.style.animation = '';
}

// Countdown Timers
function initCountdowns() {
    offerTimers.forEach(timer => {
        const endDate = timer.getAttribute('data-end');
        if (endDate) {
            startCountdown(timer, new Date(endDate));
        }
    });
}

function startCountdown(element, endDate) {
    const updateCountdown = () => {
        const now = new Date().getTime();
        const distance = endDate.getTime() - now;
        
        if (distance < 0) {
            element.innerHTML = '<span>Offer Expired</span>';
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        
        const countdownEl = element.querySelector('.countdown');
        if (countdownEl) {
            countdownEl.innerHTML = `
                <span class="days">${String(days).padStart(2, '0')}</span>d
                <span class="hours">${String(hours).padStart(2, '0')}</span>h
                <span class="minutes">${String(minutes).padStart(2, '0')}</span>m
            `;
        }
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 60000); // Update every minute
    countdownIntervals.push(interval);
}

// Micro-interactions
function initMicroInteractions() {
    // Add hover effects to cards
    const cards = document.querySelectorAll('.menu-item, .offer-card, .testimonial-card, .feature');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.5);
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Add parallax effect to hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
    
    // Add typing effect to hero title
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        let index = 0;
        
        const typeWriter = () => {
            if (index < text.length) {
                heroTitle.textContent += text.charAt(index);
                index++;
                setTimeout(typeWriter, 100);
            }
        };
        
        setTimeout(typeWriter, 1500);
    }
}

// Enhanced Form Validation
function validateReservationForm() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const guests = document.getElementById('guests').value;

    // Reset previous errors
    clearFormErrors();

    let isValid = true;

    // Validate each field
    const fields = [
        { id: 'name', value: name, validator: (v) => v.length >= 2, message: 'Please enter your full name' },
        { id: 'email', value: email, validator: validateEmail, message: 'Please enter a valid email address' },
        { id: 'phone', value: phone, validator: validatePhone, message: 'Please enter a valid phone number' },
        { id: 'date', value: date, validator: (v) => v && new Date(v) >= new Date().setHours(0,0,0,0), message: 'Please select a future date' },
        { id: 'time', value: time, validator: (v) => v, message: 'Please select a time' },
        { id: 'guests', value: guests, validator: (v) => v, message: 'Please select number of guests' }
    ];

    fields.forEach(field => {
        if (!field.validator(field.value)) {
            showFormError(field.id, field.message);
            isValid = false;
        }
    });

    return isValid;
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.length >= 10;
}

function showFormError(fieldId, message) {
    const field = document.getElementById(fieldId);
    field.classList.add('error');
    
    // Create error message element
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    
    // Insert error message after the field
    field.parentNode.insertBefore(errorElement, field.nextSibling);
}

function clearFormErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    const errorFields = document.querySelectorAll('.error');
    
    errorMessages.forEach(msg => msg.remove());
    errorFields.forEach(field => field.classList.remove('error'));
}

// Set minimum date for reservation
function setMinDate() {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
}

// Enhanced Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 0;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        max-width: 350px;
        animation: slideInRight 0.3s ease;
        overflow: hidden;
    `;

    // Add content styles
    const content = notification.querySelector('.notification-content');
    content.style.cssText = `
        display: flex;
        align-items: center;
        padding: 15px 20px;
        gap: 10px;
    `;

    // Add message styles
    const messageEl = notification.querySelector('.notification-message');
    messageEl.style.cssText = `
        flex: 1;
        font-family: 'Inter', sans-serif;
        font-size: 0.95rem;
    `;

    // Add close button styles
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.2s ease;
    `;

    closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.background = 'rgba(255, 255, 255, 0.2)';
    });

    closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.background = 'none';
    });

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Add fade-in class to elements
    const animateElements = document.querySelectorAll('.about-text, .about-image, .menu-item, .testimonial-card, .info-item, .offer-card, .feature');
    
    animateElements.forEach((element, index) => {
        element.classList.add('fade-in');
        element.style.animationDelay = `${index * 0.1}s`;
        observer.observe(element);
    });
}

function handleScrollAnimation() {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.hero');
    
    parallaxElements.forEach(element => {
        const speed = 0.5;
        element.style.transform = `translateY(${scrolled * speed}px)`;
    });
    
    // Add reveal animations for sections
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isVisible && !section.classList.contains('revealed')) {
            section.classList.add('revealed');
            section.style.animation = 'fadeInUp 0.8s ease forwards';
        }
    });
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    @keyframes slideInDown {
        from {
            transform: translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes zoomIn {
        from {
            transform: scale(0.8);
            opacity: 0;
        }
        to {
            transform: scale(1);
            opacity: 1;
        }
    }

    @keyframes shake {
        0%, 100% {
            transform: translateX(0);
        }
        10%, 30%, 50%, 70%, 90% {
            transform: translateX(-5px);
        }
        20%, 40%, 60%, 80% {
            transform: translateX(5px);
        }
    }

    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    .error {
        border-color: #e74c3c !important;
    }

    .error-message {
        color: #e74c3c;
        font-size: 0.9rem;
        margin-top: 5px;
        animation: slideInDown 0.3s ease;
    }

    .notification {
        font-family: 'Inter', sans-serif;
        font-size: 0.95rem;
    }

    .section {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.8s ease;
    }

    .section.revealed {
        opacity: 1;
        transform: translateY(0);
    }
`;
document.head.appendChild(style);

// Loading animation
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Utility functions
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

// Optimize scroll performance
const optimizedScroll = debounce(function() {
    // Scroll-based optimizations
}, 10);

window.addEventListener('scroll', optimizedScroll);

// Touch support for mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    if (touchEndX < touchStartX - 50) {
        // Swipe left - next slide
        if (document.querySelector('.gallery:hover')) {
            document.getElementById('gallery-next').click();
        }
    }
    
    if (touchEndX > touchStartX + 50) {
        // Swipe right - previous slide
        if (document.querySelector('.gallery:hover')) {
            document.getElementById('gallery-prev').click();
        }
    }
}

// Performance optimization - lazy loading for images
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    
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
}

// Initialize lazy loading
lazyLoadImages();

// Enhanced keyboard navigation
document.addEventListener('keydown', function(e) {
    // ESC key to close mobile menu
    if (e.key === 'Escape') {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }
    
    // Tab navigation enhancement
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// Add keyboard navigation styles
const keyboardStyles = document.createElement('style');
keyboardStyles.textContent = `
    .keyboard-navigation *:focus {
        outline: 2px solid var(--primary-color) !important;
        outline-offset: 2px !important;
    }
`;
document.head.appendChild(keyboardStyles);

// Console welcome message
console.log('%c🍽️ Welcome to Bella Vista Restaurant Website!', 'font-size: 20px; color: #c0392b; font-weight: bold;');
console.log('%cBuilt with HTML, CSS, and JavaScript', 'font-size: 14px; color: #2c3e50;');
console.log('%cFeatures: Dark Mode, Advanced Animations, Micro-interactions', 'font-size: 12px; color: #7f8c8d;');
