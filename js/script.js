    (function(){
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function initSmoothScroll(){
            document.querySelectorAll('a[href^="#"]').forEach(a=>{
                a.addEventListener('click', (e)=>{
                    const href = a.getAttribute('href');
                    if(!href || href === '#') return;
                    const target = document.querySelector(href);
                    if(target){
                        e.preventDefault();
                        target.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth', block:'start'});
                        // close mobile menu if open
                        const mobile = document.getElementById('mobile-menu');
                        const toggle = document.getElementById('mobile-menu-toggle');
                        if(mobile && !mobile.classList.contains('hidden')){
                            mobile.classList.add('hidden'); mobile.setAttribute('aria-hidden','true');
                            if(toggle){ toggle.setAttribute('aria-expanded','false'); }
                        }
                    }
                })
            });
        }

        function initMobileMenu(){
            const toggle = document.getElementById('mobile-menu-toggle');
            const menu = document.getElementById('mobile-menu');
            if(!toggle || !menu) return;
            function open(){ menu.classList.remove('hidden'); menu.setAttribute('aria-hidden','false'); toggle.setAttribute('aria-expanded','true'); }
            function close(){ menu.classList.add('hidden'); menu.setAttribute('aria-hidden','true'); toggle.setAttribute('aria-expanded','false'); }
            toggle.addEventListener('click', ()=>{ if(menu.classList.contains('hidden')) open(); else close(); });
            // Close when clicking a link
            menu.querySelectorAll('a').forEach(a=> a.addEventListener('click', close));
            // Close on Escape
            document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') close(); });
            // Close when clicking outside
            document.addEventListener('click', (e)=>{ if(!menu.contains(e.target) && !toggle.contains(e.target)) close(); });
        }

        function initScrollAnimations(){
            if(prefersReduced) {
                document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade').forEach(el=> el.classList.add('active'));
                return;
            }
            const observer = new IntersectionObserver((entries, obs)=>{
                entries.forEach(entry=>{
                    if(entry.isIntersecting){
                        entry.target.classList.add('active');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade').forEach(el => observer.observe(el));
        }

        function initHeroAnimation(){
            if(prefersReduced) return;
            const hero = document.querySelector('section[ class*="pt-24"]');
            if(!hero) return;
            const badge = hero.querySelector('.inline-flex');
            const heading = hero.querySelector('h1');
            const desc = hero.querySelector('p');
            const cta = hero.querySelector('button');
            // select the hero image container safely (avoid CSS selector with square brackets)
            const image = hero.querySelector('div.relative.w-full') || hero.querySelector('img');
            const floats = hero.querySelectorAll('.glass-card, .p-5');
            // sequence
            setTimeout(()=> badge && badge.classList.add('active'), 250);
            setTimeout(()=> heading && heading.classList.add('active'), 450);
            setTimeout(()=> desc && desc.classList.add('active'), 650);
            setTimeout(()=> cta && cta.classList.add('active'), 850);
            setTimeout(()=> image && image.classList.add('active'), 1050);
            floats.forEach((f, i)=> setTimeout(()=> f.classList.add('float-subtle','active'), 1150 + i*150));
        }

        function initBeforeAfterSliders(){
            const containers = document.querySelectorAll('.comparison-container');
            containers.forEach(container=>{
                const wrapper = container.querySelector('.after-image-wrapper');
                const divider = container.querySelector('.divider');
                const handle = container.querySelector('.handle');
                const hint = container.querySelector('.hint');
                const MIN = 5, MAX = 95;
                let dragging = false;
                let value = parseFloat(container.getAttribute('data-initial')) || 50;
                // initialize
                function setPos(pct){
                    pct = Math.max(MIN, Math.min(MAX, pct));
                    value = pct;
                    container.style.setProperty('--slider-position', pct + '%');
                    if(handle) handle.setAttribute('aria-valuenow', Math.round(pct));
                }
                setPos(value);

                // hint text for touch devices
                if((('ontouchstart' in window) || navigator.maxTouchPoints > 0) && hint) hint.textContent = 'Swipe to compare';

                let raf = null;
                function updateFromPointer(clientX){
                    const rect = container.getBoundingClientRect();
                    const x = clientX - rect.left;
                    const pct = (x / rect.width) * 100;
                    if(raf) cancelAnimationFrame(raf);
                    raf = requestAnimationFrame(()=> setPos(pct));
                }

                function startDrag(e){
                    e.preventDefault();
                    dragging = true;
                    container.classList.add('dragging');
                    hint && hint.remove();
                    if(e.pointerId && container.setPointerCapture) container.setPointerCapture(e.pointerId);
                    updateFromPointer(e.clientX);
                }
                function moveDrag(e){ if(!dragging) return; updateFromPointer(e.clientX); }
                function endDrag(e){ if(!dragging) return; dragging = false; container.classList.remove('dragging'); try{ if(e.pointerId && container.releasePointerCapture) container.releasePointerCapture(e.pointerId); }catch{} }

                // pointer events: allow dragging by clicking anywhere inside container
                container.addEventListener('pointerdown', startDrag);
                window.addEventListener('pointermove', moveDrag);
                window.addEventListener('pointerup', endDrag);
                window.addEventListener('pointercancel', endDrag);

                // keyboard accessibility
                if(handle){
                    handle.setAttribute('role','slider');
                    handle.setAttribute('tabindex','0');
                    handle.setAttribute('aria-valuemin', String(MIN));
                    handle.setAttribute('aria-valuemax', String(MAX));
                    handle.setAttribute('aria-valuenow', String(Math.round(value)));
                    handle.addEventListener('keydown', (ev)=>{
                        let changed = false;
                        if(ev.key === 'ArrowLeft'){ setPos(value - 5); changed = true; }
                        if(ev.key === 'ArrowRight'){ setPos(value + 5); changed = true; }
                        if(ev.key === 'Home'){ setPos(MIN); changed = true; }
                        if(ev.key === 'End'){ setPos(MAX); changed = true; }
                        if(changed){ ev.preventDefault(); hint && hint.remove(); }
                    });
                    ['pointerdown','keydown'].forEach(ev => handle.addEventListener(ev, ()=> hint && hint.remove()));
                }
            });
        }

        function initProgressAnimations(){
            const progressSection = document.querySelector('.bg-white p-8');
            if(!progressSection) return;
            const observer = new IntersectionObserver((entries, obs)=>{
                entries.forEach(entry=>{
                    if(entry.isIntersecting){
                        // animate circular
                        const circle = progressSection.querySelector('circle');
                        const percent = 86; // based on design
                        if(circle){
                            const total = 2 * Math.PI * 46; // r=46
                            const dash = total;
                            const offset = dash * (1 - percent/100);
                            circle.style.transition = 'stroke-dashoffset 1.2s ease-out';
                            circle.style.strokeDashoffset = offset;
                        }
                        // animate bars
                        progressSection.querySelectorAll('.h-full.bg-primary-container').forEach(el=>{
                            const target = el.className.match(/w-\[(\d+)%\]/);
                            // fallback: read inner width percentage from text sibling
                            let pct = 0;
                            if(target && target[1]) pct = parseInt(target[1],10);
                            else {
                                const label = el.parentElement.previousElementSibling && el.parentElement.previousElementSibling.querySelector('span:last-child');
                                pct = 86;
                            }
                            el.style.width = '0%';
                            requestAnimationFrame(()=> el.style.transition = 'width 1.2s ease-out');
                            setTimeout(()=> el.style.width = pct + '%', 50);
                        });
                        obs.unobserve(entry.target);
                    }
                });
            }, {threshold: 0.2});
            observer.observe(progressSection);
        }

        function initPricingButtons(){
            document.querySelectorAll('#pricing button, .p-8 button').forEach(btn=>{
                btn.addEventListener('click', (e)=>{
                    // scroll to contact/demo CTA
                    const contact = document.querySelector('#contact');
                    if(contact){ contact.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth'}); }
                    // show small confirmation (in-demo)
                    btn.blur();
                    const original = btn.innerHTML;
                    btn.innerHTML = 'Selected ✓';
                    setTimeout(()=> btn.innerHTML = original, 1400);
                });
            });
            // CTAs that should jump to pricing
            document.querySelectorAll('.scroll-to-pricing').forEach(b=> b.addEventListener('click', ()=>{
                const pricing = document.querySelector('#pricing');
                if(pricing) pricing.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth'});
            }));
        }

        function initReviewsResponsive(){
            const reviewsGrid = document.querySelector('#reviews .grid');
            if(!reviewsGrid) return;
            function apply(){
                if(window.innerWidth < 768){
                    reviewsGrid.style.display = 'flex';
                    reviewsGrid.style.flexWrap = 'nowrap';
                    reviewsGrid.style.overflowX = 'auto';
                    reviewsGrid.style.scrollSnapType = 'x mandatory';
                    reviewsGrid.querySelectorAll('> *').forEach(card=>{ card.style.minWidth = '80%'; card.style.scrollSnapAlign = 'center'; card.style.marginRight = '16px'; });
                } else {
                    reviewsGrid.style.display = ''; reviewsGrid.style.overflowX = '';
                    reviewsGrid.querySelectorAll('> *').forEach(card=>{ card.style.minWidth = ''; card.style.scrollSnapAlign = ''; card.style.marginRight = ''; });
                }
            }
            apply(); window.addEventListener('resize', apply);
        }

        function initContactForm(){
            const form = document.querySelector('form');
            if(!form) return;
            form.addEventListener('submit', (e)=>{
                e.preventDefault();
                // simple validation
                const name = form.querySelector('input[type="text"]');
                const email = form.querySelector('input[type="email"]');
                const message = form.querySelector('textarea');
                let valid = true;
                [name,email,message].forEach(el=>{ const err = el.nextElementSibling && el.nextElementSibling.classList && el.nextElementSibling.classList.contains('error-msg'); if(err) el.nextElementSibling.remove(); });
                if(!name.value.trim()){ valid = false; const span = document.createElement('div'); span.className='error-msg text-red-600 text-sm mt-1'; span.textContent='Please enter your name.'; name.after(span); }
                const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if(!re.test(email.value.trim())){ valid = false; const span = document.createElement('div'); span.className='error-msg text-red-600 text-sm mt-1'; span.textContent='Please enter a valid email.'; email.after(span); }
                if(!message.value.trim()){ valid = false; const span = document.createElement('div'); span.className='error-msg text-red-600 text-sm mt-1'; span.textContent='Please add a message.'; message.after(span); }
                if(!valid) return;
                // simulate success
                form.innerHTML = '<div class="text-center p-8"><h3 class="font-headline-md text-headline-md">Thanks! Your message has been received.</h3><p class="text-on-surface-variant mt-2">We\'ll get back to you shortly.</p></div>';
            });
        }

        // Run in sequence on DOMContentLoaded
        document.addEventListener('DOMContentLoaded', ()=>{
            initSmoothScroll();
            initMobileMenu();
            initScrollAnimations();
            initHeroAnimation();
            initBeforeAfterSliders();
            initProgressAnimations();
            initPricingButtons();
            initReviewsResponsive();
            initContactForm();

            // quick sanity scan for old brand reference (no leftover occurrences expected)
        });
    })();
