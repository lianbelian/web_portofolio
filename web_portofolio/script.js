// script.js — 3D Lanyard Spring Physics, Scroll Progress Bar & Star Sparkle, Liquid Glass Dropdown, Carousel & Collab Form
document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     1. ORANGE SCROLL READING PROGRESS BAR & STAR GLITTER TRACKER
     "di navbarnya ada progres bar dari yang kita scroll warnanya oren
      nahh kalau scroll bar yang disamping kanan itu warnanya biru
      gradasi putih dengan efect kemling bintang gitu"
     ============================================================ */
  const scrollProgressBar = document.getElementById('navScrollProgressBar');
  const scrollStarGlitter = document.getElementById('scrollStarGlitter');

  function updateScrollProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    // Fill orange navbar progress bar
    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${Math.min(100, Math.max(0, scrollPercent))}%`;
    }

    // Move floating star glitter alongside the right scrollbar
    if (scrollStarGlitter) {
      // Map percentage to top: 6% to 92% of the viewport height
      const targetTop = 6 + (scrollPercent * 0.86);
      scrollStarGlitter.style.top = `${targetTop}%`;
    }
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* ============================================================
     2. LIQUID GLASS MOBILE MENU DROPDOWN
     ============================================================ */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const liquidMenu    = document.getElementById('liquidGlassMenu');
  const liquidLinks   = document.querySelectorAll('.liquid-glass-link');

  if (mobileMenuBtn && liquidMenu) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = liquidMenu.classList.toggle('open');
      mobileMenuBtn.textContent = isOpen ? '✕' : '☰';
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!mobileMenuBtn.contains(e.target) && !liquidMenu.contains(e.target)) {
        liquidMenu.classList.remove('open');
        mobileMenuBtn.textContent = '☰';
      }
    });

    // Close on link click & smooth scroll
    liquidLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        liquidMenu.classList.remove('open');
        mobileMenuBtn.textContent = '☰';
        
        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
          e.preventDefault();
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }

  /* ============================================================
     3. NAVBAR ACTIVE SECTION TRACKER (Orange indicator)
     ============================================================ */
  const navLinks    = document.querySelectorAll('.nav-link');
  const allSections = document.querySelectorAll('section[id]');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute('id');

        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
        });

        liquidLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
        });
      }
    });
  }, {
    rootMargin: '-25% 0px -40% 0px',
    threshold: 0.1
  });

  allSections.forEach(section => navObserver.observe(section));

  /* ============================================================
     4. SCROLL ENTRANCE REVEAL ANIMATIONS
     ============================================================ */
  const revealSections = document.querySelectorAll('.reveal-section');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
  });

  revealSections.forEach(sec => revealObserver.observe(sec));

  /* ============================================================
     5. 3D INTERACTIVE HANGING LANYARDS (Pull & Spring Rebound Physics)
     ============================================================ */
  const lanyards = [
    document.getElementById('lanyard1'),
    document.getElementById('lanyard2')
  ].filter(Boolean);

  lanyards.forEach((lanyard, idx) => {
    let isDragging = false;
    let startY = 0;
    let currentPull = 0;
    const maxPull = 120; // maximum stretch distance in px
    const baseAngle = idx === 0 ? -2 : 3;

    function startDrag(clientY) {
      isDragging = true;
      startY = clientY;
      currentPull = 0;
      lanyard.classList.remove('snapping');
      lanyard.style.transition = 'none';
    }

    function onDrag(clientY) {
      if (!isDragging) return;
      const deltaY = clientY - startY;
      if (deltaY > 0) {
        currentPull = Math.min(deltaY * 0.75, maxPull);
        const rotateTilt = baseAngle + (currentPull * 0.05 * (idx === 0 ? 1 : -1));
        lanyard.style.transform = `translateY(${currentPull}px) rotateZ(${rotateTilt}deg) scale(1.02)`;
      }
    }

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;

      const snapPullY = currentPull > 10 ? currentPull : 70;
      lanyard.style.setProperty('--pulled-y', `${snapPullY}px`);
      lanyard.style.transform = '';
      lanyard.classList.add('snapping');

      setTimeout(() => {
        lanyard.classList.remove('snapping');
        lanyard.style.transform = `translateY(0px) rotateZ(${baseAngle}deg)`;
      }, 750);
    }

    // Mouse Listeners
    lanyard.addEventListener('mousedown', (e) => {
      startDrag(e.clientY);
      function moveHandler(ev) { onDrag(ev.clientY); }
      function upHandler() {
        endDrag();
        window.removeEventListener('mousemove', moveHandler);
        window.removeEventListener('mouseup', upHandler);
      }
      window.addEventListener('mousemove', moveHandler);
      window.addEventListener('mouseup', upHandler);
    });

    // Touch Listeners for Mobile
    lanyard.addEventListener('touchstart', (e) => {
      startDrag(e.touches[0].clientY);
    }, { passive: true });

    lanyard.addEventListener('touchmove', (e) => {
      onDrag(e.touches[0].clientY);
    }, { passive: true });

    lanyard.addEventListener('touchend', () => {
      endDrag();
    });

    // Click / Tap Fallback
    lanyard.addEventListener('click', () => {
      if (currentPull === 0) {
        lanyard.style.setProperty('--pulled-y', '65px');
        lanyard.classList.add('snapping');
        setTimeout(() => {
          lanyard.classList.remove('snapping');
          lanyard.style.transform = `translateY(0px) rotateZ(${baseAngle}deg)`;
        }, 750);
      }
    });
  });

  /* ============================================================
     6. 3D COVERFLOW PROJECT CAROUSEL
     ============================================================ */
  const stage = document.getElementById('carouselStage');
  const slides = Array.from(document.querySelectorAll('.project-slide'));
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  
  if (stage && slides.length > 0) {
    let currentIndex = 0;
    const total = slides.length;

    function updateCarousel(newIndex) {
      currentIndex = (newIndex + total) % total;

      slides.forEach((slide, index) => {
        slide.classList.remove(
          'is-active', 
          'is-prev', 
          'is-next', 
          'is-hidden-left', 
          'is-hidden-right'
        );

        const diff = (index - currentIndex + total) % total;

        if (diff === 0) {
          slide.classList.add('is-active');
        } else if (diff === total - 1 || diff === -1) {
          slide.classList.add('is-prev');
        } else if (diff === 1) {
          slide.classList.add('is-next');
        } else if (diff > 1 && diff <= Math.floor(total / 2)) {
          slide.classList.add('is-hidden-right');
        } else {
          slide.classList.add('is-hidden-left');
        }
      });

      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }

    updateCarousel(0);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => updateCarousel(currentIndex - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => updateCarousel(currentIndex + 1));
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => updateCarousel(idx));
    });

    slides.forEach((slide) => {
      slide.addEventListener('click', (e) => {
        const slideIdx = parseInt(slide.getAttribute('data-index'), 10);
        if (slideIdx !== currentIndex) {
          e.preventDefault();
          updateCarousel(slideIdx);
        }
      });
    });

    // Mobile Swipe Handling
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;

    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    stage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      if (Math.abs(deltaX) > 35 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) {
          updateCarousel(currentIndex + 1);
        } else {
          updateCarousel(currentIndex - 1);
        }
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        updateCarousel(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        updateCarousel(currentIndex + 1);
      }
    });
  }

  /* ============================================================
     7. COLLABORATION FORM SUBMIT HANDLER
     ============================================================ */
  const collabForm = document.getElementById('collabForm');
  const collabSuccess = document.getElementById('collabSuccess');

  if (collabForm) {
    collabForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name    = document.getElementById('collabName').value;
      const origin  = document.getElementById('collabOrigin').value;
      const contact = document.getElementById('collabContact').value;
      const type    = document.getElementById('collabType').value;
      const detail  = document.getElementById('collabDetail').value;

      const subject = encodeURIComponent(`[Kolaborasi Portfolio] ${type} - ${name} (${origin})`);
      const body = encodeURIComponent(
        `Halo Lian,\n\nNama: ${name}\nAsal: ${origin}\nKontak: ${contact}\nKategori Project: ${type}\n\nDetail Project:\n${detail}\n\nSalam,\n${name}`
      );
      const mailtoUrl = `mailto:lianbelian51@gmail.com?subject=${subject}&body=${body}`;

      if (collabSuccess) {
        collabSuccess.style.display = 'block';
        collabSuccess.textContent = `Terima kasih ${name}! Pesan kerja sama Anda telah dipersiapkan. Membuka email...`;
      }

      setTimeout(() => {
        window.location.href = mailtoUrl;
      }, 700);

      collabForm.reset();
    });
  }

  /* ============================================================
     8. CV DOWNLOAD LOGGING
     ============================================================ */
  document.querySelectorAll('a[download]').forEach(link => {
    link.addEventListener('click', () => {
      console.log('CV Lian diunduh oleh pengunjung.');
    });
  });

});
