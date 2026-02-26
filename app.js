/* ===== ICARUS - Interactive Effects Engine ===== */

(function() {
    'use strict';

    // ===== LOADING SCREEN =====
    const loadingScreen = document.getElementById('loadingScreen');
    const loaderBarFill = document.getElementById('loaderBarFill');
    let loadProgress = 0;
    
    const loadInterval = setInterval(() => {
        loadProgress += Math.random() * 15 + 5;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(loadInterval);
            setTimeout(() => {
                loadingScreen.classList.add('loaded');
                document.body.style.overflow = '';
                initAllEffects();
            }, 400);
        }
        loaderBarFill.style.width = loadProgress + '%';
    }, 150);

    document.body.style.overflow = 'hidden';

    // ===== INIT ALL EFFECTS =====
    function initAllEffects() {
        initCustomCursor();
        initParticles();
        initNavbar();
        initScrollProgress();
        initRevealAnimations();
        initTiltCards();
        initMagneticButtons();
        initTextMorph();
        initCounters();
        initSVGDraw();
        initContactForm();
        initSmoothScroll();
        initParallaxOrbs();
        initHeroStarInteraction();
    }

    // ===== CUSTOM CURSOR =====
    function initCustomCursor() {
        const dot = document.getElementById('cursorDot');
        const ring = document.getElementById('cursorRing');
        
        if (!dot || !ring) return;
        if (window.innerWidth <= 768) return;

        let mouseX = 0, mouseY = 0;
        let dotX = 0, dotY = 0;
        let ringX = 0, ringY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        // Hover detection
        const hoverTargets = 'a, button, input, select, textarea, .tilt-card, .magnetic-btn, .video-play-btn';
        
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(hoverTargets)) {
                dot.classList.add('hovering');
                ring.classList.add('hovering');
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.closest(hoverTargets)) {
                dot.classList.remove('hovering');
                ring.classList.remove('hovering');
            }
        });

        // Trail effect
        const trailContainer = document.getElementById('cursorTrail');
        const trailDots = [];
        const TRAIL_COUNT = 8;

        for (let i = 0; i < TRAIL_COUNT; i++) {
            const trailDot = document.createElement('div');
            trailDot.style.cssText = `
                position: fixed;
                width: ${3 - (i * 0.3)}px;
                height: ${3 - (i * 0.3)}px;
                background: rgba(200, 200, 240, ${0.15 - (i * 0.015)});
                border-radius: 50%;
                pointer-events: none;
                z-index: 99996;
                transform: translate(-50%, -50%);
            `;
            trailContainer.appendChild(trailDot);
            trailDots.push({ el: trailDot, x: 0, y: 0 });
        }

        function animateCursor() {
            // Smooth follow
            dotX += (mouseX - dotX) * 0.25;
            dotY += (mouseY - dotY) * 0.25;
            ringX += (mouseX - ringX) * 0.12;
            ringY += (mouseY - ringY) * 0.12;

            dot.style.left = dotX + 'px';
            dot.style.top = dotY + 'px';
            ring.style.left = ringX + 'px';
            ring.style.top = ringY + 'px';

            // Trail
            for (let i = trailDots.length - 1; i > 0; i--) {
                trailDots[i].x = trailDots[i - 1].x;
                trailDots[i].y = trailDots[i - 1].y;
            }
            trailDots[0].x = dotX;
            trailDots[0].y = dotY;

            trailDots.forEach((td) => {
                td.el.style.left = td.x + 'px';
                td.el.style.top = td.y + 'px';
            });

            requestAnimationFrame(animateCursor);
        }

        animateCursor();
    }

    // ===== PARTICLE SYSTEM =====
    function initParticles() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        let width, height;
        const particles = [];
        const PARTICLE_COUNT = 80;
        let mouseX = -1000, mouseY = -1000;

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        resize();
        window.addEventListener('resize', resize);

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.5 + 0.3;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.speedY = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.3 + 0.05;
                this.baseOpacity = this.opacity;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Mouse interaction
                const dx = mouseX - this.x;
                const dy = mouseY - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    this.x -= (dx / dist) * force * 0.8;
                    this.y -= (dy / dist) * force * 0.8;
                    this.opacity = this.baseOpacity + force * 0.3;
                } else {
                    this.opacity += (this.baseOpacity - this.opacity) * 0.05;
                }

                // Wrap around
                if (this.x < -10) this.x = width + 10;
                if (this.x > width + 10) this.x = -10;
                if (this.y < -10) this.y = height + 10;
                if (this.y > height + 10) this.y = -10;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(180, 180, 240, ${this.opacity})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }

        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        const opacity = (1 - dist / 120) * 0.08;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(180, 180, 240, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            drawConnections();
            requestAnimationFrame(animate);
        }

        animate();
    }

    // ===== NAVBAR =====
    function initNavbar() {
        const navbar = document.getElementById('navbar');
        const navToggle = document.getElementById('navToggle');
        const navLinks = document.getElementById('navLinks');

        window.addEventListener('scroll', () => {
            if (window.scrollY > 80) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        if (navToggle && navLinks) {
            navToggle.addEventListener('click', () => {
                navToggle.classList.toggle('active');
                navLinks.classList.toggle('open');
            });

            navLinks.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navToggle.classList.remove('active');
                    navLinks.classList.remove('open');
                });
            });
        }
    }

    // ===== SCROLL PROGRESS =====
    function initScrollProgress() {
        const progressBar = document.getElementById('scrollProgress');
        if (!progressBar) return;

        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;
            progressBar.style.width = progress + '%';
        });
    }

    // ===== REVEAL ANIMATIONS =====
    function initRevealAnimations() {
        const elements = document.querySelectorAll('.reveal-element');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = parseFloat(entry.target.dataset.delay) || 0;
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, delay * 1000);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach(el => observer.observe(el));
    }

    // ===== 3D TILT CARDS =====
    function initTiltCards() {
        const cards = document.querySelectorAll('.tilt-card');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                if (window.innerWidth <= 768) return;
                
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / centerY * -6;
                const rotateY = (x - centerX) / centerX * 6;
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
                
                // Mouse light effect
                card.style.setProperty('--mouse-x', (x / rect.width * 100) + '%');
                card.style.setProperty('--mouse-y', (y / rect.height * 100) + '%');
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    // ===== MAGNETIC BUTTONS =====
    function initMagneticButtons() {
        if (window.innerWidth <= 768) return;
        
        const buttons = document.querySelectorAll('.magnetic-btn');
        
        buttons.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ===== TEXT MORPH =====
    function initTextMorph() {
        const morphEl = document.getElementById('morphText');
        if (!morphEl) return;

        const words = ['solucoes', 'estrategia', 'inovacao', 'resultados', 'sucesso', 'futuro'];
        let currentIndex = 0;
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

        function scrambleText(element, newText, duration) {
            const oldText = element.textContent;
            const maxLen = Math.max(oldText.length, newText.length);
            let frame = 0;
            const totalFrames = duration / 16;
            
            const interval = setInterval(() => {
                frame++;
                let output = '';
                
                for (let i = 0; i < maxLen; i++) {
                    const progress = frame / totalFrames;
                    const charProgress = progress * maxLen;
                    
                    if (i < charProgress - 2) {
                        output += newText[i] || '';
                    } else if (i < charProgress + 2) {
                        output += chars[Math.floor(Math.random() * chars.length)];
                    } else {
                        output += oldText[i] || '';
                    }
                }
                
                element.textContent = output;
                
                if (frame >= totalFrames) {
                    clearInterval(interval);
                    element.textContent = newText;
                }
            }, 16);
        }

        setInterval(() => {
            currentIndex = (currentIndex + 1) % words.length;
            scrambleText(morphEl, words[currentIndex], 800);
        }, 3000);
    }

    // ===== COUNTER ANIMATION =====
    function initCounters() {
        const counters = document.querySelectorAll('.counter');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.dataset.target);
                    animateCounter(counter, target);
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));

        function animateCounter(element, target) {
            const duration = 2000;
            const startTime = performance.now();
            
            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(eased * target);
                
                element.textContent = current;
                
                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    element.textContent = target;
                }
            }
            
            requestAnimationFrame(update);
        }
    }

    // ===== SVG DRAW ON SCROLL =====
    function initSVGDraw() {
        const svgElements = document.querySelectorAll('.svg-draw');
        
        svgElements.forEach(el => {
            const length = el.getTotalLength ? el.getTotalLength() : 200;
            el.style.strokeDasharray = length;
            el.style.strokeDashoffset = length;
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const svgs = entry.target.querySelectorAll('.svg-draw');
                    svgs.forEach((svg, i) => {
                        setTimeout(() => {
                            svg.style.strokeDashoffset = '0';
                        }, i * 100);
                    });
                }
            });
        }, { threshold: 0.3 });

        document.querySelectorAll('.about-card, .ai-feature, .pricing-card, .service-block').forEach(el => {
            observer.observe(el);
        });
    }

    // ===== CONTACT FORM =====
    function initContactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const btn = form.querySelector('.btn-submit');
            const originalHTML = btn.innerHTML;
            
            btn.innerHTML = `
                <span>Enviando...</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin-icon">
                    <circle cx="12" cy="12" r="10" stroke-dasharray="31.4" stroke-dashoffset="10"/>
                </svg>
            `;
            btn.style.pointerEvents = 'none';

            // Simulate sending
            setTimeout(() => {
                btn.innerHTML = `
                    <span>Enviado com Sucesso!</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                `;
                btn.style.background = 'rgba(100, 200, 100, 0.15)';
                btn.style.borderColor = 'rgba(100, 200, 100, 0.3)';

                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.style.pointerEvents = '';
                    btn.style.background = '';
                    btn.style.borderColor = '';
                    form.reset();
                }, 3000);
            }, 2000);
        });

        // Animate spin icon
        const style = document.createElement('style');
        style.textContent = `
            .spin-icon { animation: spinIcon 1s linear infinite; }
            @keyframes spinIcon { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `;
        document.head.appendChild(style);
    }

    // ===== SMOOTH SCROLL =====
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    const offset = 80;
                    const top = target.getBoundingClientRect().top + window.scrollY - offset;
                    window.scrollTo({
                        top: top,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // ===== PARALLAX ORBS =====
    function initParallaxOrbs() {
        const orbs = document.querySelectorAll('.hero-gradient-orb');
        
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            orbs.forEach((orb, i) => {
                const speed = (i + 1) * 0.15;
                orb.style.transform = `translateY(${scrollY * speed}px)`;
            });
        });

        // Mouse parallax
        if (window.innerWidth > 768) {
            document.addEventListener('mousemove', (e) => {
                const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
                const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
                
                orbs.forEach((orb, i) => {
                    const speed = (i + 1) * 8;
                    orb.style.transform = `translate(${mouseX * speed}px, ${mouseY * speed}px)`;
                });
            });
        }
    }

    // ===== HERO STAR INTERACTION =====
    function initHeroStarInteraction() {
        const starContainer = document.getElementById('heroStar');
        if (!starContainer || window.innerWidth <= 768) return;

        const starSvg = starContainer.querySelector('.hero-star-svg');
        
        starContainer.addEventListener('mousemove', (e) => {
            const rect = starContainer.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            
            starSvg.style.transform = `
                perspective(800px)
                rotateX(${y * -15}deg)
                rotateY(${x * 15}deg)
                scale(1.05)
            `;
            starSvg.style.filter = `drop-shadow(0 0 ${40 + Math.abs(x * 20)}px rgba(180,180,240,${0.15 + Math.abs(x * 0.1)}))`;
        });

        starContainer.addEventListener('mouseleave', () => {
            starSvg.style.transform = '';
            starSvg.style.filter = '';
        });
    }

    // ===== INITIALIZE ON DOM READY (fallback) =====
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {});
    }

})();
