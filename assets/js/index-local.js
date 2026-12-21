(function () {
  var root = document.documentElement;
  var body = document.body;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var introWords = Array.prototype.slice.call(
    document.querySelectorAll('#intro span[style*="will-change: opacity, transform"]')
  );
  var hero = document.querySelector('[data-framer-name="HeroMain"]');
  var featuredCards = Array.prototype.slice.call(document.querySelectorAll('#featured a[style*="translate"]'));
  var featuredCopy = document.querySelector('#featured .framer-1mh221c');
  var featuredCardOffsets = featuredCards.map(function (card) {
    var transform = card.style.transform || '';
    var match = transform.match(/translateY\((-?[\d.]+)px\)/) || transform.match(/translate3d\([^,]+,\s*(-?[\d.]+)px/);
    return match ? parseFloat(match[1]) : 70;
  });
  var clientScrollSection = document.querySelector('#client .framer-dg33jy');
  var clientSpace = document.querySelector('#client .framer-mq7eps');
  var clientCards = clientSpace ? Array.prototype.slice.call(clientSpace.children) : [];
  var clientCardFaces = clientSpace ? Array.prototype.slice.call(clientSpace.querySelectorAll('[data-framer-cursor="1bsa85u"]')) : [];
  var clientCardTransforms = clientCards.map(function (card) { return card.style.transform; });
  var clientFaceTransforms = clientCardFaces.map(function (face) { return face.style.transform; });
  var clientTicker = document.querySelector('#client .framer-12ww611 > ul');
  var clientTickerItems = [];
  var clientHeading = document.querySelector('#client .framer-x0vsg8');
  var contactTitle = document.querySelector('.framer-1qjfxwd .framer-bgalu0');
  var cursor = document.querySelector('.framer-BbbZ5');
  var cursorLabels = {
    play: document.querySelector('.framer-5igaz6'),
    drag: document.querySelector('.framer-wul58'),
    home: document.querySelector('.framer-1mo76rg')
  };
  var scrollFrame = 0;

  ['lenis', 'lenis-smooth', 'lenis-scrolling', 'lenis-stopped'].forEach(function (className) {
    root.classList.remove(className);
    if (body) body.classList.remove(className);
  });

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateClientTickerDistance() {
    if (!clientTicker || !clientTickerItems.length) return;
    var gap = parseFloat(window.getComputedStyle(clientTicker).columnGap) || 0;
    var distance = clientTickerItems.reduce(function (total, item) {
      return total + item.getBoundingClientRect().width;
    }, 0) + gap * Math.max(0, clientTickerItems.length - 1);
    if (distance > 0) {
      clientTicker.style.setProperty('--local-client-ticker-transform', 'translateX(-' + distance + 'px)');
    }
  }

  function setupClientTicker() {
    if (!clientTicker || reducedMotion || clientTicker.dataset.localTickerReady) return;
    clientTickerItems = Array.prototype.slice.call(clientTicker.children);
    if (!clientTickerItems.length) return;

    clientTickerItems.forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.classList.add('clone-item');
      clone.setAttribute('aria-hidden', 'true');
      clientTicker.appendChild(clone);
    });

    clientTicker.style.width = 'max-content';
    clientTicker.style.maxWidth = 'none';
    clientTicker.dataset.localTickerReady = 'true';
    updateClientTickerDistance();
  }

  function updateClientScrollMotion(scrollTop, viewportHeight) {
    if (!clientScrollSection || !clientSpace) return;

    if ((root.clientWidth || window.innerWidth) <= 809.98) {
      clientSpace.style.transform = 'none';
      clientSpace.style.transformStyle = 'flat';
      clientCards.forEach(function (card) { card.style.transform = 'none'; });
      clientCardFaces.forEach(function (face) { face.style.transform = 'none'; });
      return;
    }

    clientCards.forEach(function (card, index) {
      var transform = clientCardTransforms[index];
      if (transform) card.style.transform = transform;
      else card.style.removeProperty('transform');
    });
    clientCardFaces.forEach(function (face, index) {
      var transform = clientFaceTransforms[index];
      if (transform) face.style.transform = transform;
      else face.style.removeProperty('transform');
    });

    var sectionTop = clientScrollSection.getBoundingClientRect().top + scrollTop;
    var scrollRange = Math.max(1, clientScrollSection.offsetHeight - viewportHeight);
    var progress = clamp((scrollTop - sectionTop) / scrollRange, 0, 1);
    var angle = reducedMotion ? 0 : 90 - progress * 180;
    var offset = reducedMotion ? 0 : 302 * (1 - progress) - 252 * progress;
    clientSpace.style.transformStyle = 'preserve-3d';
    clientSpace.style.transform = 'perspective(1200px) translateY(' + offset + 'px) rotateY(' + angle + 'deg)';
  }

  function updateScrollReveals(viewportHeight) {
    var reveal = function (element, startY, startScale) {
      if (!element) return;
      if (reducedMotion) {
        element.style.opacity = '1';
        element.style.transform = 'none';
        return;
      }

      var progress = clamp(
        (viewportHeight * 0.85 - element.getBoundingClientRect().top) / (viewportHeight * 0.55),
        0,
        1
      );
      var transform = progress >= 1 ? 'none' : 'translateY(' + (startY * (1 - progress)) + 'px)';
      if (startScale !== 1 && progress < 1) {
        transform += ' scale(' + (startScale + (1 - startScale) * progress) + ')';
      }
      element.style.opacity = String(progress);
      element.style.transform = transform;
    };

    featuredCards.forEach(function (card, index) {
      var progress = reducedMotion ? 1 : clamp(
        (viewportHeight * 0.85 - card.getBoundingClientRect().top) / (viewportHeight * 0.55),
        0,
        1
      );
      var offset = featuredCardOffsets[index] * (1 - progress);
      card.style.opacity = String(progress);
      card.style.transform = Math.abs(offset) < 0.5 ? 'none' : 'translateY(' + offset + 'px)';
    });

    reveal(clientHeading, 32, 1);
    reveal(featuredCopy, 32, 1);
    reveal(contactTitle, 50, 0.96);
  }

  function updateScrollMotion() {
    scrollFrame = 0;
    var viewportHeight = window.innerHeight || 1;
    var scrollTop = window.pageYOffset || root.scrollTop || 0;

    introWords.forEach(function (word) {
      if (reducedMotion) {
        word.style.opacity = '1';
        word.style.filter = 'none';
        word.style.transform = 'none';
        return;
      }

      var progress = clamp(
        (viewportHeight * 0.85 - word.getBoundingClientRect().top) / (viewportHeight * 0.55),
        0,
        1
      );
      word.style.opacity = String(0.2 + progress * 0.8);
      word.style.filter = 'blur(' + (10 * (1 - progress)) + 'px)';
      word.style.transform = 'translateY(' + (20 * (1 - progress)) + 'px)';
    });

    if (hero) {
      var scale = reducedMotion ? 1 : 0.7 + 0.3 * clamp(scrollTop / (viewportHeight * 3.2), 0, 1);
      hero.style.transform = 'scale(' + scale + ')';
    }

    updateClientScrollMotion(scrollTop, viewportHeight);
    updateScrollReveals(viewportHeight);
  }

  function scheduleScrollMotion() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateScrollMotion);
  }

  updateScrollMotion();
  setupClientTicker();
  window.addEventListener('scroll', scheduleScrollMotion, { passive: true });
  window.addEventListener('resize', function () {
    scheduleScrollMotion();
    updateClientTickerDistance();
  }, { passive: true });
  window.requestAnimationFrame(updateClientTickerDistance);

  function setCursorLabel(active) {
    Object.keys(cursorLabels).forEach(function (name) {
      if (cursorLabels[name]) cursorLabels[name].style.opacity = name === active ? '1' : '0';
    });
  }

  if (cursor) {
    window.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      cursor.style.transform = 'translate(-50%, -50%) translateX(' + event.clientX + 'px) translateY(' + event.clientY + 'px)';
      var target = event.target;
      setCursorLabel(
        target.closest && target.closest('#showreelmain') ? 'play' :
          target.closest && target.closest('#featured .framer-c6b47q') ? 'drag' :
            target.closest && target.closest('a[href="./"], a[href="/"]') ? 'home' : null
      );
    }, { passive: true });
  }

  window.addEventListener('mousedown', function (event) {
    if (event.button !== 1) return;
    event.stopImmediatePropagation();
    if (body) body.classList.remove('framer-cursor-none');
  }, true);

  window.addEventListener('auxclick', function (event) {
    if (event.button !== 1 || (event.target.closest && event.target.closest('a'))) return;
    event.stopImmediatePropagation();
  }, true);

  window.addEventListener('wheel', function (event) {
    event.stopImmediatePropagation();
  }, { capture: true, passive: true });

  function localPageTarget(href) {
    var url;
    try {
      url = new URL(href, window.location.href);
    } catch (error) {
      return null;
    }
    if (url.origin !== window.location.origin) return null;
    var match = url.pathname.match(/(?:^|\/)(about|work|lab)(?:\/|$)/);
    if (!match) return null;
    return new URL(match[1] + '.html', document.baseURI.replace(/[^/]*$/, '')).href;
  }

  window.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var anchor = event.target.closest && event.target.closest('a[href]');
    var target = anchor && localPageTarget(anchor.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.location.href = target;
  }, true);
})();
