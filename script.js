// ============================================
// Mobile menu toggle
// ============================================
const menuToggle = document.getElementById('menuToggle');
const mainNavLinks = document.getElementById('main-nav-links');

if (menuToggle && mainNavLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = mainNavLinks.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu after tapping a link
    mainNavLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mainNavLinks.classList.remove('is-open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// ============================================
// Smooth scroll for in-page anchors
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ============================================
// Sticky header shadow on scroll
// ============================================
const header = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
    if (!header) return;
    header.style.boxShadow = window.scrollY > 40
        ? '0 2px 12px rgba(26,29,35,0.08)'
        : 'none';
});

// ============================================
// Gallery filtering
// ============================================
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        filterBtns.forEach(b => {
            b.classList.remove('is-active');
            b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        galleryItems.forEach(item => {
            const match = filter === 'all' || item.dataset.category === filter;
            item.classList.toggle('is-hidden', !match);
        });
    });
});

// ============================================
// File upload UI — shared by hero quote form and Contact form
// ============================================
function setupFileDrop(dropId, inputId, listId) {
    const dropEl = document.getElementById(dropId);
    const inputEl = document.getElementById(inputId);
    const listEl = document.getElementById(listId);

    if (!dropEl || !inputEl) return;

    dropEl.addEventListener('click', () => inputEl.click());

    dropEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputEl.click();
        }
    });
    dropEl.setAttribute('tabindex', '0');
    dropEl.setAttribute('role', 'button');

    inputEl.addEventListener('change', () => {
        updateFileList(listEl, inputEl.files);
    });

    // Basic drag & drop support
    ['dragover', 'dragleave', 'drop'].forEach(evt => {
        dropEl.addEventListener(evt, (e) => e.preventDefault());
    });
    dropEl.addEventListener('dragover', () => dropEl.classList.add('is-dragover'));
    dropEl.addEventListener('dragleave', () => dropEl.classList.remove('is-dragover'));
    dropEl.addEventListener('drop', (e) => {
        dropEl.classList.remove('is-dragover');
        if (e.dataTransfer.files.length) {
            inputEl.files = e.dataTransfer.files;
            updateFileList(listEl, inputEl.files);
        }
    });
}

function updateFileList(listEl, files) {
    if (!listEl) return;
    if (!files || files.length === 0) {
        listEl.textContent = '';
        return;
    }
    const names = Array.from(files).map(f => f.name);
    listEl.textContent = files.length === 1
        ? `1 photo selected: ${names[0]}`
        : `${files.length} photos selected`;
}

// Hero quote form
setupFileDrop('fileDrop', 'qPhotos', 'fileList');
const fileInput = document.getElementById('qPhotos'); // referenced later for quoteForm submit tracking

// Contact form
setupFileDrop('cFileDrop', 'cPhotos', 'cFileList');
const cFileInput = document.getElementById('cPhotos'); // referenced later for contactForm submit tracking

const quoteForm = document.getElementById('quoteForm');
const formSuccess = document.getElementById('formSuccess');

if (quoteForm) {
    quoteForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        trackEvent('quote_form_submit', {
            form_id: 'quoteForm',
            has_photos: fileInput && fileInput.files.length > 0,
            sqft: data.sqft || null,
            service: data.service || null,
            time: new Date().toISOString()
        });

        quoteForm.hidden = true;
        if (formSuccess) formSuccess.hidden = false;

        console.log('Quote form submitted:', data);
    });
}

// ============================================
// Quick contact form (footer/contact section)
// ============================================
const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        trackEvent('contact_form_submit', {
            form_id: 'contactForm',
            service: data.service || null,
            has_photos: cFileInput && cFileInput.files.length > 0,
            time: new Date().toISOString()
        });

        contactForm.hidden = true;
        if (contactSuccess) contactSuccess.hidden = false;

        console.log('Contact form submitted:', data);
    });
}

// ============================================
// Click-to-call tracking (compare vs. form submissions)
// ============================================
document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
        let location = 'page_link';
        if (link.classList.contains('mobile-call-bar')) location = 'sticky_mobile_bar';
        else if (link.classList.contains('phone-link')) location = 'header';
        else if (link.classList.contains('contact-phone-cta')) location = 'contact_section';
        else if (link.closest('.hero')) location = 'hero';

        trackEvent('phone_click', { location, time: new Date().toISOString() });
    });
});

// ============================================
// Dynamic footer year
// ============================================
const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ============================================
// Analytics placeholder
// ============================================
function trackEvent(eventName, data) {
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, data);
    }
}

console.log('Bennett Epoxy Services landing page loaded');