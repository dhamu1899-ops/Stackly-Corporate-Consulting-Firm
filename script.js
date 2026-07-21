/* =========================================================
   STACKLY — shared front-end functionality
   Works across every page: marketing site, auth pages, dashboards
   ========================================================= */

/* ---------------------------------------------------------
   SESSION GUARD — runs immediately (before DOMContentLoaded)
   Protects admin-dashboard.html / client-dashboard.html
   --------------------------------------------------------- */
(function sessionGuard() {
  const dashRole = document.body ? document.body.dataset.role : null;
  if (!dashRole) return; // not a protected dashboard page

  let session = null;
  try { session = JSON.parse(localStorage.getItem('stackly_session') || 'null'); }
  catch (e) { session = null; }

  if (!session) {
    window.location.href = 'login.html';
  } else if (session.role !== dashRole) {
    window.location.href = session.role === 'admin' ? 'admin-dashboard.html' : 'client-dashboard.html';
  }
})();

/* ---------------------------------------------------------
   PAGE LOADER — helpers available immediately
   --------------------------------------------------------- */
function stacklyShowLoader() {
  const el = document.getElementById('pageLoader');
  if (el) el.classList.remove('hide');
}
function stacklyHideLoader() {
  const el = document.getElementById('pageLoader');
  if (el) el.classList.add('hide');
}
function stacklyGoTo(url, delay) {
  stacklyShowLoader();
  setTimeout(() => { window.location.href = url; }, delay || 1750);
}

window.addEventListener('load', () => setTimeout(stacklyHideLoader, 1950));
window.addEventListener('pageshow', (e) => { if (e.persisted) stacklyHideLoader(); });

/* Intercept every internal link click and show the loader before navigating */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('http') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    link.target === '_blank' ||
    link.hasAttribute('data-no-loader')
  ) return;

  e.preventDefault();
  stacklyGoTo(href, 1700);
});

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Quick Contact modal (Request Call Back) ---------- */
  const quickContactBtn = document.getElementById('quickContactBtn');
  const quickContactModal = document.getElementById('quickContactModal');
  if (quickContactBtn && quickContactModal) {
    const quickContactClose = document.getElementById('quickContactClose');
    quickContactBtn.addEventListener('click', () => quickContactModal.classList.add('open'));
    quickContactClose?.addEventListener('click', () => quickContactModal.classList.remove('open'));
    quickContactModal.addEventListener('click', (e) => {
      if (e.target === quickContactModal) quickContactModal.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') quickContactModal.classList.remove('open');
    });

    const quickContactForm = document.getElementById('quickContactForm');
    quickContactForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = quickContactForm.name.value.trim();
      const phone = quickContactForm.phone.value.trim();
      const email = quickContactForm.email.value.trim();
      const msg = document.getElementById('quickContactMsg');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (name.length < 2 || phone.length < 7 || !emailOk) {
        msg.textContent = 'Please fill in all fields with a valid phone and email.';
        msg.className = 'form-msg error';
        [quickContactForm.name, quickContactForm.phone, quickContactForm.email].forEach(f => f.classList.remove('field-valid'));
        return;
      }

      [quickContactForm.name, quickContactForm.phone, quickContactForm.email].forEach(f => f.classList.add('field-valid'));
      msg.textContent = "Thanks! A consultant will call you back shortly.";
      msg.className = 'form-msg success';
      showToast('Call back request received!');
      const quickContactSubmitBtn = quickContactForm.querySelector('button[type="submit"]');
      if (quickContactSubmitBtn) { quickContactSubmitBtn.disabled = true; quickContactSubmitBtn.textContent = 'Sending...'; }
      stacklyGoTo('404.html', 1000);
    });
  }

  /* ---------- Mobile menu toggle ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Active nav link highlight ---------- */
  const currentPage = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  document.querySelectorAll('.nav-links a[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === currentPage);
  });

  /* ---------- Sticky header shadow on scroll ---------- */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    });
  }

  /* ---------- Scroll-to-top button ---------- */
  const scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('show', window.scrollY > 400);
    });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Hero slider (home page) ---------- */
  const heroImg = document.getElementById('heroImg');
  const heroTitle = document.getElementById('heroTitle');
  const heroText = document.getElementById('heroText');
  const heroDots = document.getElementById('heroDots');

  if (heroImg && heroTitle && heroText) {
    const slides = [
      {
        img: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=1400&auto=format&fit=crop',
        title: 'Your Finances are<br>Our Responsibilities',
        text: "Stackly is one of the world's top corporate consulting firms.<br>We help global leaders with their organization's most critical<br>issues and opportunities."
      },
      {
        img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1400&auto=format&fit=crop',
        title: 'Smart Strategy For<br>Smarter Growth',
        text: 'We combine market insight and financial expertise to help<br>your business make confident decisions and unlock<br>sustainable growth.'
      },
      {
        img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1400&auto=format&fit=crop',
        title: 'Trusted Advisors For<br>Every Stage of Business',
        text: 'From startups to global enterprises, our consultants deliver<br>tailored solutions that turn challenges into lasting<br>opportunities.'
      }
    ];
    let heroIndex = 0;

    const renderHero = (i) => {
      heroImg.style.opacity = 0;
      setTimeout(() => {
        heroImg.src = slides[i].img;
        heroTitle.innerHTML = slides[i].title;
        heroText.innerHTML = slides[i].text;
        heroImg.style.opacity = 1;
      }, 200);
      if (heroDots) {
        heroDots.querySelectorAll('button').forEach((d, idx) => d.classList.toggle('active', idx === i));
      }
    };

    if (heroDots) {
      slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        if (idx === 0) dot.classList.add('active');
        dot.addEventListener('click', () => { heroIndex = idx; renderHero(heroIndex); resetHeroTimer(); });
        heroDots.appendChild(dot);
      });
    }

    document.getElementById('heroNext')?.addEventListener('click', () => {
      heroIndex = (heroIndex + 1) % slides.length;
      renderHero(heroIndex);
      resetHeroTimer();
    });
    document.getElementById('heroPrev')?.addEventListener('click', () => {
      heroIndex = (heroIndex - 1 + slides.length) % slides.length;
      renderHero(heroIndex);
      resetHeroTimer();
    });

    let heroTimer = setInterval(() => {
      heroIndex = (heroIndex + 1) % slides.length;
      renderHero(heroIndex);
    }, 6000);

    function resetHeroTimer() {
      clearInterval(heroTimer);
      heroTimer = setInterval(() => {
        heroIndex = (heroIndex + 1) % slides.length;
        renderHero(heroIndex);
      }, 6000);
    }
  }

  /* ---------- Testimonial slider (home page) ---------- */
  const testiText = document.getElementById('testiText');
  const testiName = document.getElementById('testiName');
  const testiAvatar = document.getElementById('testiAvatar');

  if (testiText && testiName) {
    const testimonials = [
      {
        text: "Osed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci sed quia non numquam qui ratione voluptatem sequi nesciunt. Neque porro quisquam est.",
        name: '-Robert Joe',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop'
      },
      {
        text: "Stackly completely transformed how we approach financial planning. Their team's insight into market analysis gave us the confidence to expand into three new regions this year.",
        name: '-Sarah Miles',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
      },
      {
        text: "Professional, responsive, and genuinely invested in our success. The general consultancy package paid for itself within the first quarter.",
        name: '-David Chen',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop'
      }
    ];

    let testiIndex = 0;
    const renderTesti = (i) => {
      testiText.textContent = testimonials[i].text;
      testiName.textContent = testimonials[i].name;
      if (testiAvatar) testiAvatar.src = testimonials[i].avatar;
    };
    document.getElementById('testiNext')?.addEventListener('click', () => {
      testiIndex = (testiIndex + 1) % testimonials.length;
      renderTesti(testiIndex);
    });
    document.getElementById('testiPrev')?.addEventListener('click', () => {
      testiIndex = (testiIndex - 1 + testimonials.length) % testimonials.length;
      renderTesti(testiIndex);
    });
  }

  /* ---------- Practice area pagination (home page) ---------- */
  const practiceGrid = document.getElementById('practiceGrid');
  if (practiceGrid) {
    const pages = [
      [
        { img: 'https://images.unsplash.com/photo-1560264280-88b68371db39?q=80&w=500&auto=format&fit=crop', label: 'Market Analysis' },
        { img: 'https://images.unsplash.com/photo-1554224155-1696413565d3?q=80&w=500&auto=format&fit=crop', label: 'Business Development' },
        { img: 'https://images.unsplash.com/photo-1573497620053-ea5300f94f21?q=80&w=500&auto=format&fit=crop', label: 'General Consultancy' },
        { img: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=500&auto=format&fit=crop', label: 'Financial Analysis' }
      ],
      [
        { img: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=500&auto=format&fit=crop', label: 'Risk Management' },
        { img: 'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?q=80&w=500&auto=format&fit=crop', label: 'Investment Planning' },
        { img: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=500&auto=format&fit=crop', label: 'Wealth Advisory' },
        { img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=500&auto=format&fit=crop', label: 'Corporate Strategy' }
      ]
    ];
    let pageIndex = 0;

    const renderPractice = (i) => {
      practiceGrid.innerHTML = pages[i].map(item => `
        <div class="practice-card" style="background-image:url('${item.img}')">
          <span>${item.label}</span>
        </div>
      `).join('');
    };

    document.getElementById('practiceNext')?.addEventListener('click', () => {
      pageIndex = (pageIndex + 1) % pages.length;
      renderPractice(pageIndex);
    });
    document.getElementById('practicePrev')?.addEventListener('click', () => {
      pageIndex = (pageIndex - 1 + pages.length) % pages.length;
      renderPractice(pageIndex);
    });
  }

  /* ---------- Dashboard skeleton / shimmer loading (perceived performance) ---------- */
  const skeletonables = document.querySelectorAll('.stat-card, .panel-card');
  if (skeletonables.length) {
    skeletonables.forEach(el => el.classList.add('skeleton'));
    setTimeout(() => {
      skeletonables.forEach(el => {
        el.classList.remove('skeleton');
        el.classList.add('skeleton-fade-in');
      });
    }, 1100);
  }

  /* ---------- Scroll-reveal fade-in-up (cards & sections, site-wide) ---------- */
  const revealTargets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom, .reveal-blur, .reveal-rotate, .reveal-stagger');
  if (revealTargets.length) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealTargets.forEach(el => revealObserver.observe(el));
  }

  /* ---------- Animated counters (about page stats) ---------- */
  const counters = document.querySelectorAll('.stat-num[data-count]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(progress * target);
        el.textContent = value + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(c => observer.observe(c));
  }

  /* ---------- Toast helper ---------- */
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
  window.showToast = showToast;

  /* ---------- Newsletter form (footer, all pages) ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletterEmail');
      const msg = document.getElementById('newsletterMsg');
      const email = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = 'Please enter a valid email address.';
        msg.className = 'form-msg error';
        return;
      }
      msg.textContent = "Thanks for subscribing! Check your inbox soon.";
      msg.className = 'form-msg success';
      newsletterForm.reset();
    });
  }

  /* ---------- Contact form (contact page) ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const subject = contactForm.subject.value.trim();
      const message = contactForm.message.value.trim();
      const msg = document.getElementById('contactMsg');

      const fields = [contactForm.name, contactForm.email, contactForm.subject, contactForm.message];
      fields.forEach(f => f.classList.remove('field-valid'));
      clearFieldErrors(contactForm, ['name', 'email', 'subject', 'message']);
      msg.textContent = '';
      msg.className = 'form-msg';

      let hasError = false;
      if (!name) { setFieldError(contactForm, 'name', 'Please enter your name.'); hasError = true; }
      else if (name.length < 2) { setFieldError(contactForm, 'name', 'Name must be at least 2 characters.'); hasError = true; }

      if (!email) { setFieldError(contactForm, 'email', 'Email address is required.'); hasError = true; }
      else if (!emailRegex.test(email)) { setFieldError(contactForm, 'email', 'Please enter a valid email address.'); hasError = true; }

      if (!subject) { setFieldError(contactForm, 'subject', 'Please enter a subject.'); hasError = true; }
      else if (subject.length < 3) { setFieldError(contactForm, 'subject', 'Subject must be at least 3 characters.'); hasError = true; }

      if (!message) { setFieldError(contactForm, 'message', 'Please enter your message.'); hasError = true; }
      else if (message.length < 10) { setFieldError(contactForm, 'message', 'Message should be at least 10 characters.'); hasError = true; }

      if (hasError) return;

      fields.forEach(f => f.classList.add('field-valid'));
      msg.textContent = "Thank you! Your message has been sent — we'll get back to you shortly.";
      msg.className = 'form-msg success';
      showToast('Message sent successfully!');
      const contactSubmitBtn = contactForm.querySelector('button[type="submit"]');
      if (contactSubmitBtn) { contactSubmitBtn.disabled = true; contactSubmitBtn.textContent = 'Sent'; }
      contactForm.reset();
    });
  }

  /* ---------- Blog search + pagination (blog page) ---------- */
  const blogGrid = document.getElementById('blogGrid');
  if (blogGrid) {
    const cards = Array.from(blogGrid.querySelectorAll('.blog-post-card'));
    const searchInput = document.getElementById('blogSearch');
    const pageSize = 4;
    let filtered = cards.slice();
    let currentPage = 1;

    const renderPage = () => {
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      currentPage = Math.min(currentPage, totalPages);
      cards.forEach(c => c.style.display = 'none');
      filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).forEach(c => c.style.display = '');

      const pageInfo = document.getElementById('blogPageInfo');
      if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

      const noResults = document.getElementById('blogNoResults');
      if (noResults) noResults.style.display = filtered.length ? 'none' : 'block';
    };

    document.getElementById('blogPrev')?.addEventListener('click', () => {
      if (currentPage > 1) { currentPage--; renderPage(); }
    });
    document.getElementById('blogNext')?.addEventListener('click', () => {
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      if (currentPage < totalPages) { currentPage++; renderPage(); }
    });

    searchInput?.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      filtered = cards.filter(c => c.dataset.title.toLowerCase().includes(q));
      currentPage = 1;
      renderPage();
    });

    document.querySelectorAll('.category-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const cat = link.dataset.category;
        document.querySelectorAll('.category-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        filtered = cat === 'all' ? cards.slice() : cards.filter(c => c.dataset.category === cat);
        currentPage = 1;
        renderPage();
      });
    });

    renderPage();
  }

  /* ---------- Team filter (team page) ---------- */
  const teamGrid = document.getElementById('teamGrid');
  if (teamGrid) {
    const teamFilters = document.querySelectorAll('.team-filter');
    const teamCards = Array.from(teamGrid.querySelectorAll('.team-card'));
    teamFilters.forEach(btn => {
      btn.addEventListener('click', () => {
        teamFilters.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const dept = btn.dataset.dept;
        teamCards.forEach(card => {
          card.style.display = (dept === 'all' || card.dataset.dept === dept) ? '' : 'none';
        });
      });
    });
  }

  /* ---------- 404 page "Go Back" button ---------- */
  const goBackBtn = document.getElementById('goBackBtn');
  if (goBackBtn) {
    goBackBtn.addEventListener('click', () => {
      stacklyShowLoader();
      setTimeout(() => {
        if (window.history.length > 1) window.history.back();
        else window.location.href = 'index.html';
      }, 400);
    });
  }

  /* ---------- FAQ accordion (services page) ---------- */
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* =========================================================
     AUTH — role tabs shared by login.html & signup.html
     ========================================================= */
  const roleTabs = document.querySelectorAll('.modal-tab[data-role]');
  let selectedRole = 'client';
  if (roleTabs.length) {
    roleTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        roleTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedRole = tab.dataset.role;
      });
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* Show/clear an inline error message beneath a specific field */
  function setFieldError(form, fieldName, message) {
    const input = form[fieldName];
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (message) {
      if (input) input.classList.add('input-error');
      if (errorEl) { errorEl.textContent = message; errorEl.classList.add('show'); }
    } else {
      if (input) input.classList.remove('input-error');
      if (errorEl) { errorEl.textContent = ''; errorEl.classList.remove('show'); }
    }
  }
  function clearFieldErrors(form, fieldNames) {
    fieldNames.forEach(name => setFieldError(form, name, ''));
  }

  /* Password show/hide toggle (login & signup) */
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      const icon = btn.querySelector('i');
      icon.classList.toggle('fa-eye', showing);
      icon.classList.toggle('fa-eye-slash', !showing);
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  /* ---------- Login page ---------- */
  const loginPageForm = document.getElementById('loginPageForm');
  if (loginPageForm) {
    /* Show a banner + prefill email if arriving fresh from a successful signup */
    const params = new URLSearchParams(location.search);
    const pendingEmail = localStorage.getItem('stackly_pending_email');
    if (params.get('signup') === 'success' && pendingEmail) {
      const msg = document.getElementById('loginPageMsg');
      loginPageForm.email.value = pendingEmail;
      msg.textContent = 'Account created successfully! Please log in to continue.';
      msg.className = 'form-msg success';
      localStorage.removeItem('stackly_pending_email');

      const pendingRole = localStorage.getItem('stackly_pending_role');
      if (pendingRole) {
        const roleTab = document.querySelector(`.modal-tab[data-role="${pendingRole}"]`);
        roleTab?.click();
        localStorage.removeItem('stackly_pending_role');
      }
    }

    loginPageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailField = loginPageForm.email;
      const passwordField = loginPageForm.password;
      const email = emailField.value.trim();
      const password = passwordField.value;
      const msg = document.getElementById('loginPageMsg');

      emailField.classList.remove('field-valid');
      passwordField.classList.remove('field-valid');
      clearFieldErrors(loginPageForm, ['email', 'password']);
      msg.textContent = '';
      msg.className = 'form-msg';

      let hasError = false;
      if (!email) { setFieldError(loginPageForm, 'email', 'Email address is required.'); hasError = true; }
      else if (!emailRegex.test(email)) { setFieldError(loginPageForm, 'email', 'Please enter a valid email address.'); hasError = true; }

      if (!password) { setFieldError(loginPageForm, 'password', 'Password is required.'); hasError = true; }
      else if (password.length < 6) { setFieldError(loginPageForm, 'password', 'Password must be at least 6 characters.'); hasError = true; }

      if (hasError) return;

      emailField.classList.add('field-valid');
      passwordField.classList.add('field-valid');

      const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const session = { name, email, role: selectedRole };
      localStorage.setItem('stackly_session', JSON.stringify(session));

      msg.textContent = `Login successful! Redirecting to your ${selectedRole} dashboard...`;
      msg.className = 'form-msg success';
      const loginSubmitBtn = loginPageForm.querySelector('button[type="submit"]');
      if (loginSubmitBtn) { loginSubmitBtn.disabled = true; loginSubmitBtn.textContent = 'Authenticating...'; }
      stacklyGoTo(selectedRole === 'admin' ? 'admin-dashboard.html' : 'client-dashboard.html', 1000);
    });
  }

  /* ---------- Signup page ---------- */
  const signupPageForm = document.getElementById('signupPageForm');
  if (signupPageForm) {
    signupPageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = signupPageForm.name.value.trim();
      const email = signupPageForm.email.value.trim();
      const password = signupPageForm.password.value;
      const confirm = signupPageForm.confirm.value;
      const terms = signupPageForm.terms.checked;
      const msg = document.getElementById('signupPageMsg');
      const fields = [signupPageForm.name, signupPageForm.email, signupPageForm.password, signupPageForm.confirm];
      fields.forEach(f => f.classList.remove('field-valid'));
      clearFieldErrors(signupPageForm, ['name', 'email', 'password', 'confirm', 'terms']);
      msg.textContent = '';
      msg.className = 'form-msg';

      let hasError = false;
      if (!name) { setFieldError(signupPageForm, 'name', 'Full name is required.'); hasError = true; }
      else if (name.length < 2) { setFieldError(signupPageForm, 'name', 'Please enter your full name.'); hasError = true; }

      if (!email) { setFieldError(signupPageForm, 'email', 'Email address is required.'); hasError = true; }
      else if (!emailRegex.test(email)) { setFieldError(signupPageForm, 'email', 'Please enter a valid email address.'); hasError = true; }

      if (!password) { setFieldError(signupPageForm, 'password', 'Password is required.'); hasError = true; }
      else if (password.length < 6) { setFieldError(signupPageForm, 'password', 'Password must be at least 6 characters.'); hasError = true; }

      if (!confirm) { setFieldError(signupPageForm, 'confirm', 'Please confirm your password.'); hasError = true; }
      else if (password && confirm && password !== confirm) { setFieldError(signupPageForm, 'confirm', 'Passwords do not match.'); hasError = true; }

      if (!terms) { setFieldError(signupPageForm, 'terms', 'You must accept the Terms & Conditions.'); hasError = true; }

      if (hasError) return;

      fields.forEach(f => f.classList.add('field-valid'));

      /* Signup does NOT auto-login — hand off to the login page instead */
      localStorage.setItem('stackly_pending_email', email);
      localStorage.setItem('stackly_pending_role', selectedRole);

      msg.textContent = 'Account created! Redirecting you to login...';
      msg.className = 'form-msg success';
      const signupSubmitBtn = signupPageForm.querySelector('button[type="submit"]');
      if (signupSubmitBtn) { signupSubmitBtn.disabled = true; signupSubmitBtn.textContent = 'Creating Account...'; }
      stacklyGoTo('login.html?signup=success', 1000);
    });
  }

  /* =========================================================
     DASHBOARD — populate session info, panel switching, logout
     ========================================================= */
  let currentSession = null;
  try { currentSession = JSON.parse(localStorage.getItem('stackly_session') || 'null'); }
  catch (e) { currentSession = null; }

  if (currentSession) {
    document.querySelectorAll('.user-name-slot').forEach(el => el.textContent = currentSession.name);
    document.querySelectorAll('.user-email-slot').forEach(el => el.textContent = currentSession.email);
    document.querySelectorAll('.user-role-slot').forEach(el => el.textContent = currentSession.role);
    const initials = currentSession.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    document.querySelectorAll('.avatar-circle').forEach(el => el.textContent = initials || 'U');
  }

  document.querySelectorAll('.logout-btn, .client-logout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      localStorage.removeItem('stackly_session');
      stacklyGoTo('index.html', 1500);
    });
  });

  /* Panel switching for admin sidebar + client tabs */
  document.querySelectorAll('[data-panel]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const group = item.parentElement;
      group.querySelectorAll('[data-panel]').forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
      const target = document.getElementById(item.dataset.panel);
      if (target) target.classList.add('active');

      const pageTitle = document.getElementById('dashPageTitle');
      if (pageTitle) pageTitle.textContent = item.dataset.title || item.textContent.trim();
    });
  });

  /* Settings form (admin + client) — fake save */
  document.querySelectorAll('.settings-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Settings saved successfully!');
    });
  });

  /* Support / message form (client dashboard) — fake send */
  const supportForm = document.getElementById('supportForm');
  if (supportForm) {
    supportForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Message sent to your consultant!');
      supportForm.reset();
    });
  }

  /* ---------- Revenue chart (admin reports panel) ---------- */
  const revenueCanvas = document.getElementById('revenueChart');
  if (revenueCanvas && window.Chart) {
    new Chart(revenueCanvas, {
      type: 'bar',
      data: {
        labels: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [{
          label: 'Revenue (₹ Lakh)',
          data: [12.4, 14.1, 13.6, 16.8, 17.9, 18.4],
          backgroundColor: '#ed1b2e',
          borderRadius: 4,
          maxBarThickness: 42
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#eee' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

});
