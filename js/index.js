'use strict';

(function () {
  const pageRoot = document.body;
  const queryPage = (selector) => pageRoot.querySelector(selector);
  const queryAllPage = (selector) => pageRoot.querySelectorAll(selector);
  const sidebar = queryPage('#sidebar');
  const btnMenu = queryPage('#btn-menu');
  const btnTema = queryPage('#btn-tema');
  const sidebarNav = sidebar ? sidebar.querySelector('nav') : null;
  const navItems = sidebar ? sidebar.querySelectorAll('a.barra-lateral__enlace') : [];
  const drawerMediaQuery = window.matchMedia('(max-width: 1024px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const content = queryPage('.sitio__contenido');
  const header = queryPage('.cabecera-sitio');
  const readCssToken = (token) => (
    getComputedStyle(document.body).getPropertyValue(token).trim()
    || getComputedStyle(document.documentElement).getPropertyValue(token).trim()
  );

  if (!sidebar || !btnMenu) return;

  const isDrawer = () => drawerMediaQuery.matches;

  // ---- Capa que cierra el menú lateral en pantallas pequeñas. ----
  const overlay = document.createElement('div');
  overlay.className = 'barra-lateral__velo';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);

  overlay.addEventListener('click', () => {
    if (!isDrawer() || sidebar.classList.contains('barra-lateral--cerrada')) return;
    sidebar.classList.add('barra-lateral--cerrada');
    guardarEstadoSidebar();
    actualizarOverlay();
    btnMenu.focus();
  });

  function actualizarOverlay() {
    const isMenuAbierto = isDrawer() && !sidebar.classList.contains('barra-lateral--cerrada');
    overlay.classList.toggle('barra-lateral__velo--activo', isMenuAbierto);
    overlay.setAttribute('aria-hidden', String(!isMenuAbierto));
    btnMenu.setAttribute('aria-expanded', String(!sidebar.classList.contains('barra-lateral--cerrada')));
    if (sidebarNav) {
      sidebarNav.inert = isDrawer() && !isMenuAbierto;
      sidebarNav.setAttribute('aria-hidden', String(sidebarNav.inert));
    }
  }

  function aplicarEstadoSidebar() {
    if (isDrawer()) {
      sidebar.classList.add('barra-lateral--cerrada');
      actualizarOverlay();
      return;
    }
    const estadoGuardado = localStorage.getItem('sidebarState');
    // ---- Por defecto queda cerrado si no hay preferencia guardada. ----
    sidebar.classList.toggle('barra-lateral--cerrada', estadoGuardado !== 'abierto');
    actualizarOverlay();
  }

  function guardarEstadoSidebar() {
    const estado = sidebar.classList.contains('barra-lateral--cerrada') ? 'cerrado' : 'abierto';
    localStorage.setItem('sidebarState', estado);
  }

  function handleMenuClick() {
    sidebar.classList.toggle('barra-lateral--cerrada');
    guardarEstadoSidebar();
    actualizarOverlay();
    reposicionarFlechasHint();
  }

  function reposicionarFlechasHint() {
    const target = queryPage('.linea-tiempo') || queryPage('.formacion__bloques') || queryPage('.experiencia') || queryPage('.formacion');
    if (!target) return;
    const r = target.getBoundingClientRect();
    const h = queryPage('.cabecera-sitio');
    const f = queryPage('.pie-sitio');
    queryAllPage('.indicador-desplazamiento').forEach(function(a) {
      a.style.left = (r.left - 44) + 'px';
      if (a.classList.contains('indicador-desplazamiento--arriba')) {
        a.style.top = (h ? h.getBoundingClientRect().bottom + 8 : 60) + 'px';
      } else {
        const footerTop = f ? f.getBoundingClientRect().top : window.innerHeight - 60;
        a.style.bottom = Math.max(16, window.innerHeight - footerTop + 4) + 'px';
      }
    });
  }

  function handleNavClick() {
    if (isDrawer()) {
      sidebar.classList.add('barra-lateral--cerrada');
      guardarEstadoSidebar();
      actualizarOverlay();
    }
  }

  function marcarPaginaActiva() {
    let currentPath = window.location.pathname;
    if (currentPath === '/' || currentPath === '') {
      currentPath = '/index.html';
    }
    navItems.forEach((item) => {
      const hrefName = item.getAttribute('href');
      const isActive = currentPath.endsWith(hrefName);
      if (isActive) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function aplicarTema(tema) {
    const iconSol = btnTema ? btnTema.querySelector('.cabecera-sitio__icono-tema--sol') : null;
    const iconLuna = btnTema ? btnTema.querySelector('.cabecera-sitio__icono-tema--luna') : null;
    const isClaro = tema === 'claro';
    document.body.classList.toggle('tema--claro', isClaro);
    if (btnTema) btnTema.setAttribute('aria-pressed', String(isClaro));
    if (iconSol) iconSol.style.display = isClaro ? 'none' : 'block';
    if (iconLuna) iconLuna.style.display = isClaro ? 'block' : 'none';
  }

  function handleTemaClick(event) {
    event.preventDefault();
    const isClaro = document.body.classList.contains('tema--claro');
    const nuevoTema = isClaro ? 'oscuro' : 'claro';
    aplicarTema(nuevoTema);
    localStorage.setItem('temaPreferido', nuevoTema);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isDrawer() || sidebar.classList.contains('barra-lateral--cerrada')) return;
    sidebar.classList.add('barra-lateral--cerrada');
    guardarEstadoSidebar();
    actualizarOverlay();
    btnMenu.focus();
  });

  let resizeTimeout;
  function handleResize() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      aplicarEstadoSidebar();
      actualizarHeaderHeight();
    }, 150);
  }

  function actualizarHeaderHeight() {
    if (!header) return;
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  }

  // ---- Aplica una entrada progresiva al texto visible del contenido principal. ----
  function prepararRevealTexto() {
    if (!content) return;
    const candidatos = Array.from(content.querySelectorAll(
      'h1, h2, h3, p, label, .boton, .perfil-hibrido__etiquetas > li, .proyecto-portafolio__metadatos > li, .linea-tiempo__etiquetas > li, [class*="titulo"], [class*="texto"], [class*="linea-tiempo__etiqueta"], [class*="tipo"], [class*="nombre"], [class*="desc"], [class*="periodo"], [class*="empresa"], .presentacion__rol, .linea-tiempo__rol, [class*="label"], [class*="valor"], [class*="estado"], [class*="centro"]'
    ));
    const textos = candidatos.filter((elemento) => (
      !candidatos.some((descendiente) => descendiente !== elemento && elemento.contains(descendiente))
    ));
    if (!textos.length) return;
    textos.forEach((texto, index) => {
      texto.classList.add('aparicion-texto');
      texto.style.transitionDelay = `${Math.min(index % 6, 5) * 0.05}s`;
    });
    if (!('IntersectionObserver' in window)) {
      textos.forEach((texto) => texto.classList.add('aparicion-texto--visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('aparicion-texto--visible');
          observer.unobserve(entry.target);
        });
      },
      {
        root: content,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.15,
      }
    );
    textos.forEach((texto) => observer.observe(texto));
  }

  // ---- Partículas sutiles del fondo de presentación. ----
  function inicializarHeroCanvas() {
    const canvas = queryPage('.presentacion__lienzo');
    if (!canvas || reducedMotionQuery.matches) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];
    let isCanvasVisible = true;
    let animationFrame = null;
    const COUNT = 60;

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
      particles = [];
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 1.5 + 0.5,
        });
      }
    }

    function draw() {
      animationFrame = null;
      if (!isCanvasVisible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(168, 191, 212, 0.3)';
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x, dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(168, 191, 212, ${0.08 * (1 - dist / 140)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animationFrame = requestAnimationFrame(draw);
    }

    function startCanvasAnimation() {
      if (animationFrame || !isCanvasVisible || document.hidden) return;
      animationFrame = requestAnimationFrame(draw);
    }

    function stopCanvasAnimation() {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    resize();
    createParticles();
    startCanvasAnimation();
    window.addEventListener('resize', () => { resize(); createParticles(); });

    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        isCanvasVisible = entry.isIntersecting;
        if (isCanvasVisible) startCanvasAnimation();
        else stopCanvasAnimation();
      });
      visibilityObserver.observe(canvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopCanvasAnimation();
      else startCanvasAnimation();
    });
  }

  // ---- Contadores numéricos animados al entrar en pantalla. ----
  function inicializarContadores() {
    const nums = queryAllPage('.cifras__numero');
    if (!nums.length) return;
    if (reducedMotionQuery.matches) {
      nums.forEach((element) => {
        element.textContent = element.getAttribute('data-count') || '0';
      });
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        if (Number.isNaN(target)) { el.textContent = '0'; observer.unobserve(el); return; }
        let current = 0;
        const step = Math.max(1, Math.floor(target / 60));
        const interval = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(interval); }
          el.textContent = current;
        }, 30);
        observer.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach((el) => observer.observe(el));
  }

  // ---- Aparición progresiva de secciones al hacer scroll. ----
  function inicializarReveals() {
    const els = queryAllPage('.aparicion-bloque');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('aparicion-bloque--visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('aparicion-bloque--visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });
    els.forEach((el) => observer.observe(el));
  }

  // ---- Sincroniza iconos, roles y descripción del bloque de presentación. ----
  function inicializarHeroSkills() {
    const heroFoto = queryPage('.presentacion__foto');
    const icons = queryAllPage('.presentacion__competencia[data-skill]');
    const tags = queryAllPage('.presentacion__rol[data-skill]');
    const desc = queryPage('.presentacion__descripcion');
    if (!heroFoto || !icons.length || !tags.length || !desc) return;

    const defaultDesc = desc.textContent;
    const skillDescriptions = {
      diseno: 'Experto en diseño con una visión global del proceso creativo y su reproducción gráfica en soportes físicos y digitales.',
      'arte-final': 'Amplia experiencia en Artes Finales con una trayectoria consolidada dentro de este sector en Zaragoza.',
      preimpresion: 'Técnico Superior en Diseño y Edición de Publicaciones Impresas y Multimedia, especializado en preimpresión técnica.',
      'ux-ui': 'Prototipado y diseño de interfaces escalables con criterios de usabilidad y experiencia de usuario (ver proyecto Everloop).',
      frontend: 'Diseño web con HTML, CSS, JS (WordPress, VSCode...). Implementación de IA. Control y gestión de archivos vía SFTP.',
      ecommerce: 'Gestión de bases de datos de productos en tienda online vía Microsoft Dynamics NAV y CMS (PrestaShop, NopCommerce...)'
    };

    function clearSelection() {
      icons.forEach((item) => {
        item.classList.remove('presentacion__competencia--activa');
        item.setAttribute('aria-pressed', 'false');
      });
      tags.forEach((item) => {
        item.classList.remove('presentacion__rol--activo');
        item.setAttribute('aria-pressed', 'false');
      });
      heroFoto.classList.remove('presentacion__foto--iluminada');
      desc.textContent = defaultDesc;
    }

    function selectSkill(skill) {
      icons.forEach((item) => {
        const isActive = item.dataset.skill === skill;
        item.classList.toggle('presentacion__competencia--activa', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });
      tags.forEach((item) => {
        const isActive = item.dataset.skill === skill;
        item.classList.toggle('presentacion__rol--activo', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });
      heroFoto.classList.add('presentacion__foto--iluminada');
      desc.textContent = skillDescriptions[skill] || defaultDesc;
    }

    icons.forEach((icon) => {
      icon.addEventListener('click', (event) => {
        event.stopPropagation();
        selectSkill(icon.dataset.skill);
      });
    });

    tags.forEach((tag) => {
      tag.addEventListener('click', (event) => {
        event.stopPropagation();
        selectSkill(tag.dataset.skill);
      });
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('.presentacion__competencia')) return;
      if (event.target.closest('.presentacion__rol')) return;
      clearSelection();
    });
  }

  // ---- Calcula la órbita de los iconos y permite pausar el movimiento al interactuar. ----
  function inicializarBurbujasHero() {
    const heroFoto = queryPage('.presentacion__foto');
    const icons = Array.from(queryAllPage('.presentacion__competencia'));
    if (!heroFoto || icons.length !== 6 || reducedMotionQuery.matches) return;

    const initialAngles = Array.from(
      { length: icons.length },
      (_, index) => (-120 + index * (360 / icons.length)) * Math.PI / 180
    );
    const orbitSize = { x: 0, y: 0 };
    const baseSpeed = 0.125;
    let rotation = 0;
    let motionTime = 0;
    let currentSpeed = baseSpeed;
    let animationFrame = null;
    let lastFrameTime = performance.now();
    let isHeroVisible = true;

    function actualizarOrbita() {
      const rect = heroFoto.getBoundingClientRect();
      orbitSize.x = rect.width * 0.44;
      orbitSize.y = rect.height * 0.41;
    }

    function pintarBurbujas() {
      icons.forEach((icon, index) => {
        const angle = initialAngles[index] + rotation;
        const x = Math.cos(angle) * orbitSize.x;
        const y = Math.sin(angle) * orbitSize.y;

        icon.style.left = '50%';
        icon.style.top = '50%';
        icon.style.right = 'auto';
        icon.style.bottom = 'auto';
        icon.style.opacity = '';
        icon.style.zIndex = '';
        icon.style.setProperty('--orbit-x', `${x.toFixed(2)}px`);
        icon.style.setProperty('--orbit-y', `${y.toFixed(2)}px`);
      });
    }

    function iniciarMovimientoBurbujas() {
      if (animationFrame || !isHeroVisible || document.hidden || heroFoto.classList.contains('presentacion__foto--orbita-pausada')) return;
      lastFrameTime = performance.now();
      animationFrame = requestAnimationFrame(animarBurbujas);
    }

    function detenerMovimientoBurbujas() {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    function animarBurbujas(now) {
      animationFrame = null;
      if (!isHeroVisible || document.hidden || heroFoto.classList.contains('presentacion__foto--orbita-pausada')) return;
      const elapsed = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      const organicSpeed = baseSpeed * (1 + Math.sin(motionTime * 0.18) * 0.012);
      currentSpeed += (organicSpeed - currentSpeed) * Math.min(elapsed * 1.6, 1);
      rotation += currentSpeed * elapsed;
      motionTime += elapsed;
      pintarBurbujas();
      animationFrame = requestAnimationFrame(animarBurbujas);
    }

    function pausarBurbujas(icon) {
      detenerMovimientoBurbujas();
      currentSpeed = 0;
      heroFoto.classList.add('presentacion__foto--orbita-pausada');
    }

    function reanudarBurbujas() {
      if (!heroFoto.classList.contains('presentacion__foto--orbita-pausada')) return;
      heroFoto.classList.remove('presentacion__foto--orbita-pausada');
      iniciarMovimientoBurbujas();
    }

    heroFoto.classList.add('presentacion__foto--orbita-activa');
    actualizarOrbita();
    pintarBurbujas();
    iniciarMovimientoBurbujas();

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        actualizarOrbita();
        pintarBurbujas();
      }).observe(heroFoto);
    } else {
      window.addEventListener('resize', () => {
        actualizarOrbita();
        pintarBurbujas();
      });
    }

    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        isHeroVisible = entry.isIntersecting;
        if (isHeroVisible) iniciarMovimientoBurbujas();
        else detenerMovimientoBurbujas();
      });
      visibilityObserver.observe(heroFoto);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) detenerMovimientoBurbujas();
      else iniciarMovimientoBurbujas();
    });

    icons.forEach((icon) => {
      icon.addEventListener('pointerenter', () => pausarBurbujas(icon));
      icon.addEventListener('pointerleave', reanudarBurbujas);
      icon.addEventListener('focus', () => pausarBurbujas(icon));
      icon.addEventListener('blur', reanudarBurbujas);
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.presentacion__competencia')) reanudarBurbujas();
    });
  }

  // ---- Relaciona iconos y etiquetas de habilidades por categoría. ----
  function inicializarSkillsInteractivas() {
    const icons = queryAllPage('.habilidades__filtro[data-skill]');
    const tags = queryAllPage('.habilidades__etiqueta[data-category]');
    if (!icons.length || !tags.length) return;

    const categoryColorTokens = {
      diseno: '--color-diseno',
      'arte-final': '--color-arte-final',
      preimpresion: '--color-preimpresion',
      'ux-ui': '--color-ux-ui',
      frontend: '--color-frontend',
      ecommerce: '--color-ecommerce'
    };

    function clearHighlights() {
      tags.forEach(tag => {
        tag.classList.remove('habilidades__etiqueta--destacada');
        tag.setAttribute('aria-pressed', 'false');
        tag.style.borderColor = '';
        tag.style.background = '';
        tag.style.boxShadow = '';
      });
      icons.forEach(icon => {
        icon.setAttribute('aria-pressed', 'false');
        icon.style.color = '';
        icon.style.opacity = '';
      });
    }

    function highlightCategory(category) {
      clearHighlights();
      const color = readCssToken(categoryColorTokens[category]);

      tags.forEach(tag => {
        if (tag.dataset.category === category) {
          tag.classList.add('habilidades__etiqueta--destacada');
          tag.setAttribute('aria-pressed', 'true');
          tag.style.borderColor = color;
          tag.style.background = `color-mix(in srgb, ${color} 15%, transparent)`;
          tag.style.boxShadow = `0 4px 12px color-mix(in srgb, ${color} 20%, transparent)`;
        }
      });

      const activeIcon = Array.from(icons).find(i => i.dataset.skill === category);
      if (activeIcon) {
        activeIcon.setAttribute('aria-pressed', 'true');
        activeIcon.style.color = color;
        activeIcon.style.opacity = '1';
      }
    }

    function clearWhenFocusLeaves(element) {
      if (document.activeElement !== element) clearHighlights();
    }

    icons.forEach(icon => {
      const highlightIcon = () => highlightCategory(icon.dataset.skill);
      icon.setAttribute('aria-pressed', 'false');
      icon.addEventListener('mouseenter', highlightIcon);
      icon.addEventListener('mouseleave', () => clearWhenFocusLeaves(icon));
      icon.addEventListener('focus', highlightIcon);
      icon.addEventListener('click', highlightIcon);
      icon.addEventListener('blur', clearHighlights);
    });

    tags.forEach(tag => {
      const highlightTag = () => highlightCategory(tag.dataset.category);
      tag.setAttribute('aria-pressed', 'false');
      tag.addEventListener('mouseenter', highlightTag);
      tag.addEventListener('mouseleave', () => clearWhenFocusLeaves(tag));
      tag.addEventListener('focus', highlightTag);
      tag.addEventListener('click', highlightTag);
      tag.addEventListener('blur', clearHighlights);
    });
  }

  // ---- Scroll guiado del portfolio en escritorio. ----
  function inicializarSnapSuave() {
    const container = queryPage('.portafolio');
    if (!container) return;

    let isScrolling = false;
    let animationFrame = null;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function animarScroll(targetScroll) {
      if (isScrolling) return;
      if (reducedMotionQuery.matches) {
        container.scrollTop = targetScroll;
        return;
      }
      isScrolling = true;
      if (animationFrame) cancelAnimationFrame(animationFrame);

      const start = container.scrollTop;
      const change = targetScroll - start;
      const duration = 520;
      const startTime = performance.now();

      function animate(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        container.scrollTop = start + change * easeOutCubic(progress);

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          container.scrollTop = targetScroll;
          isScrolling = false;
          animationFrame = null;
        }
      }

      animationFrame = requestAnimationFrame(animate);
    }

    function getSections() {
      return Array.from(queryAllPage('.proyecto-portafolio, .pie-sitio--ajustado'));
    }

    function getCurrentIndex(sections) {
      return sections.reduce(function (nearestIndex, section, index) {
        const currentDistance = Math.abs(section.offsetTop - container.scrollTop);
        const nearestDistance = Math.abs(sections[nearestIndex].offsetTop - container.scrollTop);
        return currentDistance < nearestDistance ? index : nearestIndex;
      }, 0);
    }

    container.addEventListener('wheel', (e) => {
      if (window.matchMedia('(max-width: 768px)').matches) return;
      e.preventDefault();
      if (isScrolling) return;
      const direction = e.deltaY > 0 ? 1 : -1;
      const sections = getSections();
      let idx = getCurrentIndex(sections) + direction;
      idx = Math.max(0, Math.min(idx, sections.length - 1));
      animarScroll(sections[idx].offsetTop);
    }, { passive: false });

    // ---- Navegación con las flechas del portfolio. ----
    queryAllPage('.navegacion-proyecto__boton').forEach(function (hint) {
      hint.addEventListener('click', function (e) {
        e.stopPropagation();
        if (isScrolling) return;
        const sections = getSections();
        const currentIdx = getCurrentIndex(sections);
        const isTop = hint.classList.contains('navegacion-proyecto__boton--arriba');
        let idx = isTop ? currentIdx - 1 : currentIdx + 1;
        idx = Math.max(0, Math.min(idx, sections.length - 1));
        if (idx === currentIdx) return;
        animarScroll(sections[idx].offsetTop);
      });
    });
  }

  // ---- Flechas de ayuda en páginas largas de experiencia y formación. ----
  function inicializarScrollHints() {
    const arrows = queryAllPage('.indicador-desplazamiento');
    if (!arrows.length || !content) return;

    function actualizarHints() {
      const maxScroll = content.scrollHeight - content.clientHeight;
      const currentScroll = content.scrollTop;

      arrows.forEach(function(arrow) {
        if (arrow.classList.contains('indicador-desplazamiento--arriba')) {
          arrow.classList.toggle('indicador-desplazamiento--visible', currentScroll > 40);
        } else {
          arrow.classList.toggle('indicador-desplazamiento--visible', maxScroll <= 0 || currentScroll < maxScroll - 40);
        }
      });
    }

    arrows.forEach(function(arrow) {
      arrow.addEventListener('click', function(e) {
        e.stopPropagation();
        const isUp = arrow.classList.contains('indicador-desplazamiento--arriba');
        content.scrollBy({
          top: isUp ? -Math.min(400, content.clientHeight * 0.5) : Math.min(400, content.clientHeight * 0.5),
          behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
        });
      });
    });

    content.addEventListener('scroll', actualizarHints);
    window.addEventListener('resize', function() {
      reposicionarFlechasHint();
      actualizarHints();
    });
    reposicionarFlechasHint();
    setTimeout(reposicionarFlechasHint, 100);
    setTimeout(reposicionarFlechasHint, 500);
    setTimeout(actualizarHints, 150);
  }

  // ---- Controla la escritura inicial del monograma. ----
  function escribirIntroTerminal(intro) {
    const monogram = intro.querySelector('.intro__monograma');
    const typed = intro.querySelector('.intro__texto');
    if (!monogram || !typed) return;

    const finalText = typed.dataset.text || 'JVV';
    typed.textContent = '';
    monogram.classList.remove('intro__monograma--escribiendo', 'intro__monograma--cursor-parpadeando', 'intro__monograma--cursor-oculto');
    monogram.classList.add('intro__monograma--escribiendo');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      typed.textContent = finalText;
      monogram.classList.add('intro__monograma--cursor-oculto');
      return;
    }

    Array.from(finalText).forEach((character, index) => {
      setTimeout(() => {
        typed.textContent = finalText.slice(0, index + 1);
      }, 160 + index * 180);
    });

    setTimeout(() => {
      monogram.classList.remove('intro__monograma--escribiendo');
      monogram.classList.add('intro__monograma--cursor-parpadeando');
    }, 620);

    setTimeout(() => {
      monogram.classList.add('intro__monograma--cursor-oculto');
    }, 1750);
  }

  // ---- Muestra la intro y libera el contenido cuando termina. ----
  async function ejecutarIntro() {
    const intro = queryPage('#intro');
    if (!intro) { prepararRevealTexto(); return; }
    if (reducedMotionQuery.matches) {
      intro.remove();
      prepararRevealTexto();
      return;
    }
    await new Promise(r => setTimeout(r, 100));
    intro.classList.add('intro--activa');
    escribirIntroTerminal(intro);
    await new Promise(r => setTimeout(r, 1900));
    intro.classList.add('intro--oculta');
    setTimeout(() => { prepararRevealTexto(); }, 250);
    setTimeout(() => { intro.remove(); }, 650);
  }

  function inicializarBotonesArriba() {
    const btnArriba = queryPage('#ir-arriba');
    const btnAbajo = queryPage('#ir-abajo');
    if (!btnArriba) return;

    // ---- Usa el contenedor que realmente desplaza en cada vista. ----
    const snapContainer = queryPage('.portafolio');
    const normalContainer = queryPage('.sitio__contenido');
    const internalScrollTarget = snapContainer || normalContainer;

    function getScrollTarget() {
      return window.matchMedia('(max-width: 768px)').matches
        ? window
        : internalScrollTarget || window;
    }

    function handleScroll() {
      const scrollTarget = getScrollTarget();
      const scrollY = (scrollTarget === window) ? window.scrollY : scrollTarget.scrollTop;
      const maxScroll = (scrollTarget === window)
        ? document.documentElement.scrollHeight - window.innerHeight
        : scrollTarget.scrollHeight - scrollTarget.clientHeight;

      if (scrollY > 400) {
        btnArriba.classList.add('boton-arriba--visible');
      } else {
        btnArriba.classList.remove('boton-arriba--visible');
      }

      if (btnAbajo) {
        btnAbajo.classList.toggle('boton-arriba--visible', maxScroll > 40 && scrollY < maxScroll - 40);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    if (internalScrollTarget) internalScrollTarget.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    btnArriba.addEventListener('click', (e) => {
      e.preventDefault();
      getScrollTarget().scrollTo({
        top: 0,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
      });
    });

    if (btnAbajo) {
      btnAbajo.addEventListener('click', (e) => {
        e.preventDefault();
        const scrollTarget = getScrollTarget();
        const maxScroll = (scrollTarget === window)
          ? document.documentElement.scrollHeight - window.innerHeight
          : scrollTarget.scrollHeight - scrollTarget.clientHeight;

        scrollTarget.scrollTo({
          top: maxScroll,
          behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
        });
      });
    }

    handleScroll();
  }

  function inicializarFormularioContacto() {
    const form = queryPage('.formulario-contacto');
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const toast = document.createElement('div');
    toast.className = 'aviso-formulario';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.setAttribute('aria-hidden', 'true');
    document.body.appendChild(toast);

    let toastTimeout;
    function mostrarAviso(mensaje, tipo) {
      clearTimeout(toastTimeout);
      toast.textContent = mensaje;
      toast.classList.toggle('aviso-formulario--exito', tipo === 'success');
      toast.classList.toggle('aviso-formulario--error', tipo === 'error');
      toast.classList.add('aviso-formulario--visible');
      toast.setAttribute('aria-hidden', 'false');

      toastTimeout = setTimeout(() => {
        toast.classList.remove('aviso-formulario--visible');
        toast.setAttribute('aria-hidden', 'true');
      }, 4200);
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';
      }

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });

        if (!response.ok) throw new Error('Formspree error');
        form.reset();
        mostrarAviso('Mensaje enviado. ¡Gracias!', 'success');
      } catch (error) {
        mostrarAviso('No se ha podido enviar el mensaje. Inténtalo de nuevo.', 'error');
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = 'Enviar mensaje';
        }
      }
    });
  }

  function inicializarVisorPdf() {
    const visor = queryPage('#visor-pdf');
    const iframe = queryPage('.visor-pdf__iframe');
    const enlaceExterno = queryPage('.visor-pdf__enlace');
    const enlacesPdf = queryAllPage('.enlace-proyecto--pdf');
    if (!visor || !iframe || !enlaceExterno || !enlacesPdf.length) return;

    const mobileQuery = window.matchMedia('(max-width: 768px)');
    let ultimoFoco = null;

    function esHrefPreparado(href) {
      return !href || href === '#' || href.trim() === '';
    }

    function normalizarPdfGitHub(href) {
      try {
        const url = new URL(href, window.location.href);
        if (url.hostname !== 'github.com') return href;

        const partes = url.pathname.split('/').filter(Boolean);
        const blobIndex = partes.indexOf('blob');
        if (partes.length < 5 || blobIndex < 2) return href;

        const usuario = partes[0];
        const repo = partes[1];
        const rama = partes[blobIndex + 1];
        const ruta = partes.slice(blobIndex + 2).join('/');
        return `https://raw.githubusercontent.com/${usuario}/${repo}/${rama}/${ruta}`;
      } catch (error) {
        return href;
      }
    }

    function abrirVisor(enlace) {
      const href = enlace.getAttribute('href') || '#';
      const sinSrc = esHrefPreparado(href);
      const srcPdf = sinSrc ? 'about:blank' : normalizarPdfGitHub(href);
      const tituloProyecto = enlace.closest('.proyecto-portafolio')?.querySelector('h2')?.textContent?.replace(/^>\s*/, '').trim();
      const modalTitle = queryPage('#visor-pdf-titulo');

      ultimoFoco = enlace;
      visor.classList.toggle('visor-pdf--sin-src', sinSrc);
      visor.classList.add('visor-pdf--visible');
      visor.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('modal-abierto');
      iframe.src = srcPdf;
      enlaceExterno.href = sinSrc ? '#' : href;
      enlaceExterno.setAttribute('aria-disabled', sinSrc ? 'true' : 'false');
      if (modalTitle) modalTitle.textContent = tituloProyecto ? `Vista rápida: ${tituloProyecto}` : 'Vista rápida del proyecto';

      const cerrar = visor.querySelector('.visor-pdf__cerrar');
      if (cerrar) cerrar.focus();
    }

    function cerrarVisor() {
      visor.classList.remove('visor-pdf--visible');
      visor.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('modal-abierto');
      iframe.src = 'about:blank';
      if (ultimoFoco) ultimoFoco.focus();
    }

    enlacesPdf.forEach((enlace) => {
      enlace.addEventListener('click', (event) => {
        if (mobileQuery.matches) return;
        event.preventDefault();
        abrirVisor(enlace);
      });
    });

    visor.addEventListener('click', (event) => {
      if (event.target.closest('[data-pdf-cerrar]')) cerrarVisor();
    });

    enlaceExterno.addEventListener('click', (event) => {
      if (esHrefPreparado(enlaceExterno.getAttribute('href'))) event.preventDefault();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && visor.classList.contains('visor-pdf--visible')) cerrarVisor();
    });
  }

  sidebar.classList.add('barra-lateral--sin-transicion');
  actualizarHeaderHeight();
  aplicarEstadoSidebar();
  marcarPaginaActiva();
  aplicarTema(localStorage.getItem('temaPreferido') || 'oscuro');
  ejecutarIntro();
  inicializarHeroCanvas();
  inicializarContadores();
  inicializarReveals();
  inicializarHeroSkills();
  inicializarBurbujasHero();
  inicializarSkillsInteractivas();
  inicializarSnapSuave();
  inicializarScrollHints();
  inicializarBotonesArriba();
  inicializarFormularioContacto();
  inicializarVisorPdf();

  requestAnimationFrame(() => { sidebar.classList.remove('barra-lateral--sin-transicion'); });
  btnMenu.addEventListener('click', handleMenuClick);
  navItems.forEach((item) => item.addEventListener('click', handleNavClick));
  window.addEventListener('resize', handleResize);
  if (btnTema) btnTema.addEventListener('click', handleTemaClick);
}());
