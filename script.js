document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       CUSTOM CURSOR CONTROLLER
       ========================================================================== */
    const cursor = document.querySelector('.custom-cursor');
    const cursorDot = document.querySelector('.custom-cursor-dot');
    let mouseX = 0, mouseY = 0; // Current mouse coords
    let posX = 0, posY = 0; // Eased follower coords

    // Track mouse coordinates
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Instant position for the inner dot
        if (cursorDot) {
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        }
    });

    // Spring/Easing loop for the outer cursor ring
    function updateCursorPosition() {
        // Easing calculation (current + distance * speed factor)
        posX += (mouseX - posX) * 0.15;
        posY += (mouseY - posY) * 0.15;

        if (cursor) {
            cursor.style.left = `${posX}px`;
            cursor.style.top = `${posY}px`;
        }
        
        requestAnimationFrame(updateCursorPosition);
    }
    updateCursorPosition();

    // Trigger cursor scaling on interactive hover elements
    const hoverables = document.querySelectorAll('a, button, input, textarea, .skill-card, .project-card, .hamburger');
    
    hoverables.forEach(item => {
        item.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });
        item.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hover');
        });
    });

    /* ==========================================================================
       STICKY HEADER & NAV STATE
       ========================================================================== */
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* ==========================================================================
       ACTIVE NAV HIGH LIGHT BY SCROLL
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    function highlightNavMenu() {
        let scrollY = window.scrollY;
        
        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            // Highlight a little early as scroll progresses
            const sectionTop = section.offsetTop - 150;
            const sectionId = section.getAttribute('id');
            
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    
    window.addEventListener('scroll', highlightNavMenu);

    /* ==========================================================================
       MOBILE DRAWER TOGGLE (HAMBURGER)
       ========================================================================== */
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navMenu = document.getElementById('nav-menu');
    
    if (hamburgerBtn && navMenu) {
        hamburgerBtn.addEventListener('click', () => {
            hamburgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            // Prevent body scroll when menu is active
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
        
        // Close menu drawer when clicking a navigation link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    /* ==========================================================================
       SCROLL REVEAL INTERSECTION OBSERVER
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Unobserve once active animation has triggered
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15, // Trigger when 15% of element is visible
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach((element, index) => {
        // Add staggering animations automatically for grids/lists
        if (element.parentElement.classList.contains('skills-grid') || 
            element.parentElement.classList.contains('projects-grid') || 
            element.parentElement.classList.contains('about-cards-wrapper')) {
            const delayClass = `reveal-delay-${(index % 3) + 1}`;
            element.classList.add(delayClass);
        }
        revealObserver.observe(element);
    });

    /* ==========================================================================
       ANTIGRAVITY / PARALLAX FLOATING HERO TAGS
       ========================================================================== */
    const heroSection = document.getElementById('home');
    const floatingTags = document.querySelectorAll('.floating-tag');

    if (heroSection && floatingTags.length > 0) {
        heroSection.addEventListener('mousemove', (e) => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            // Calculate normalized mouse coordinates from screen center (-1 to 1)
            const mouseXNormalized = (e.clientX - width / 2) / (width / 2);
            const mouseYNormalized = (e.clientY - height / 2) / (height / 2);
            
            floatingTags.forEach(tag => {
                // Read speed variable from element data-speed
                const speed = parseFloat(tag.getAttribute('data-speed')) || 1;
                
                // Displace tag coordinate relative to speed factor
                const displacementX = mouseXNormalized * 20 * speed;
                const displacementY = mouseYNormalized * 20 * speed;
                
                tag.style.transform = `translate(${displacementX}px, ${displacementY}px)`;
            });
        });
        
        // Reset floating tags displacement on mouse leave
        heroSection.addEventListener('mouseleave', () => {
            floatingTags.forEach(tag => {
                tag.style.transform = 'translate(0px, 0px)';
            });
        });
    }

    /* ==========================================================================
       TOAST NOTIFICATION SYSTEM
       ========================================================================== */
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        // Select icon based on status
        const icon = type === 'success' ? '✓' : '✗';
        
        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-content">${message}</div>
        `;
        
        // Append to container
        container.appendChild(toast);
        
        // Force reflow and add active class to slide in
        setTimeout(() => toast.classList.add('show'), 50);
        
        // Auto-remove toast after 4.5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            // Remove from DOM after transition finishes
            setTimeout(() => toast.remove(), 500);
        }, 4500);
    }

    /* ==========================================================================
       CONTACT FORM VALIDATION & REAL EMAIL DISPATCH (WEB3FORMS)
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const formFeedback = document.getElementById('form-feedback');
    
    // Web3Forms API Configuration
    // To receive actual emails in your inbox, register for a free key at https://web3forms.com/
    // It takes 10 seconds (no credit card required) - paste your access key here!
    const WEB3FORMS_ACCESS_KEY = "YOUR_WEB3FORMS_ACCESS_KEY_HERE";
    
    // Quick helper to validate emails
    const isValidEmail = email => {
        const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    };

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const messageInput = document.getElementById('message');
            
            let isFormValid = true;
            
            // Validate name
            if (!nameInput.value.trim()) {
                nameInput.classList.add('invalid');
                isFormValid = false;
            } else {
                nameInput.classList.remove('invalid');
            }
            
            // Validate email
            if (!emailInput.value.trim() || !isValidEmail(emailInput.value)) {
                emailInput.classList.add('invalid');
                isFormValid = false;
            } else {
                emailInput.classList.remove('invalid');
            }
            
            // Validate message
            if (!messageInput.value.trim()) {
                messageInput.classList.add('invalid');
                isFormValid = false;
            } else {
                messageInput.classList.remove('invalid');
            }
            
            // Stop and alert if validation fails
            if (!isFormValid) {
                showToast("Please fill out all fields correctly.", "error");
                return;
            }
            
            // Show loading spinner/progress state on button
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
            formFeedback.style.display = 'none';
            
            // Check if key is configured, otherwise operate in demo mode
            if (WEB3FORMS_ACCESS_KEY === "YOUR_WEB3FORMS_ACCESS_KEY_HERE" || !WEB3FORMS_ACCESS_KEY.trim()) {
                // DEMO MODE fallback
                setTimeout(() => {
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                    
                    // Show double notifications (inline box + sliding toast alert!)
                    formFeedback.textContent = "Demo Mode: Form is working! To receive emails, configure your Web3Forms key inside script.js.";
                    formFeedback.className = "form-feedback success";
                    
                    showToast("Form working! Message sent successfully (Demo Mode).", "success");
                    
                    // Reset fields
                    contactForm.reset();
                    
                    setTimeout(() => {
                        formFeedback.style.display = 'none';
                    }, 6000);
                    
                }, 1500);
            } else {
                // REAL SERVICE SUBMISSION (Web3Forms API POST)
                fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        access_key: WEB3FORMS_ACCESS_KEY,
                        name: nameInput.value.trim(),
                        email: emailInput.value.trim(),
                        message: messageInput.value.trim()
                    })
                })
                .then(async (response) => {
                    let json = await response.json();
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                    
                    if (response.status == 200) {
                        formFeedback.textContent = "Thank you! Your message was sent successfully. Darshan will get back to you soon.";
                        formFeedback.className = "form-feedback success";
                        
                        showToast("Message sent successfully! I'll contact you soon.", "success");
                        contactForm.reset();
                    } else {
                        console.log(response);
                        formFeedback.textContent = json.message || "Oops! Submission failed.";
                        formFeedback.className = "form-feedback error";
                        
                        showToast(json.message || "Oops! Submission failed.", "error");
                    }
                })
                .catch((error) => {
                    console.log(error);
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                    
                    formFeedback.textContent = "Oops! Something went wrong with the server. Please try again.";
                    formFeedback.className = "form-feedback error";
                    
                    showToast("Server error. Please check your internet connection.", "error");
                })
                .finally(() => {
                    setTimeout(() => {
                        formFeedback.style.display = 'none';
                    }, 5000);
                });
            }
        });
        
        // Remove error outline instantly as user starts writing
        const formInputs = contactForm.querySelectorAll('.form-input');
        formInputs.forEach(input => {
            input.addEventListener('input', () => {
                if (input.value.trim()) {
                    input.classList.remove('invalid');
                }
            });
        });
    }
});
