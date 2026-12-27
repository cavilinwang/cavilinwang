(function () {
  var WHATSAPP = '2348084410493';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement, motion = !matchMedia('(prefers-reduced-motion: reduce)').matches && !!window.gsap && !!window.ScrollTrigger;
  if (motion) root.classList.add('anim'); else root.classList.remove('anim', 'first');
  if (motion) gsap.registerPlugin(ScrollTrigger);
  window.__ready = true;

  var menu = $('.menu'), nav = $('#nav');
  menu.addEventListener('click', function () { menu.setAttribute('aria-expanded', nav.classList.toggle('open')); });

  /* wheels turn by the distance the car has travelled: forward is leftward */
  function roll(car, x) {
    var wheels = $$('.whl', car);
    if (!wheels.length) return;
    var deg = x / (Math.PI * wheels[0].offsetWidth || 1) * 360;
    gsap.set(wheels, { rotation: deg });
  }
  function rock(el) {
    return gsap.timeline().to(el, { rotation: -1.3, duration: .16, ease: 'power2.out' })
      .to(el, { rotation: .6, duration: .2, ease: 'sine.inOut' }).to(el, { rotation: 0, duration: .34, ease: 'sine.out' });
  }
  function flash(car) {
    return gsap.timeline().to($('.lamp', car), { opacity: 1, duration: .08 }).to($('.lamp', car), { opacity: 0, duration: .12 })
      .to($('.lamp', car), { opacity: 1, duration: .08 }).to($('.lamp', car), { opacity: 0, duration: .5 });
  }

  /* ---------- hazard lights: tap any car ---------- */
  /* front x, front y, rear x, rear y, in % of each car picture */
  var LAMPS = { lc250: [7.5, 45, 97, 40], lx570: [9.4, 42, 95.4, 39], gx: [7.3, 45, 95.2, 37], prado: [6, 43, 95.4, 36], hilux: [8, 44, 97, 45],
    hiace: [6, 46, 97.5, 40], sedan: [9.4, 47, 95.4, 39], landcruiser: [8.3, 46, 95.6, 40], lx: [8.3, 40, 97, 35] };
  $$('.car').forEach(function (car) {
    var at = LAMPS[$('img', car).getAttribute('src').replace(/^.*\/|\.webp$/g, '')];
    if (!at) return;
    [0, 2].forEach(function (i) {
      var lamp = document.createElement('b');
      lamp.className = 'haz'; lamp.setAttribute('aria-hidden', 'true');
      lamp.style.left = at[i] + '%'; lamp.style.top = at[i + 1] + '%';
      car.appendChild(lamp);
    });
  });
  document.addEventListener('click', function (e) {
    var car = e.target.closest && e.target.closest('.car');
    if (!car) return;
    car.classList.remove('hazard'); void car.offsetWidth; car.classList.add('hazard');
    clearTimeout(car.hazardOff);
    car.hazardOff = setTimeout(function () { car.classList.remove('hazard'); }, 3200);
  });

  /* ---------- hero showroom ---------- */
  var tabs = $('.tabs');
  if (tabs) {
    var btns = $$('button', tabs), slides = $$('.slide'), tilt = $('.tilt'), road = $('.showroom .road'), word = $('.word'),
      thumb = $('.thumb'), current = 0, busy = null, timer = null, stopped = !motion, dash = 0;
    var pause = $('.pause');
    function moveThumb(scroll) {
      var b = btns[current];
      thumb.style.width = b.offsetWidth + 'px';
      thumb.style.height = b.offsetHeight + 'px';
      thumb.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
      tabs.classList.add('ready');
      if (scroll) tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: motion ? 'smooth' : 'auto' });
    }
    function text(s) {
      $('#v-name').textContent = s.dataset.name; $('#v-line').textContent = s.dataset.line;
      $('#v-type').textContent = s.dataset.type; $('#v-models').textContent = s.dataset.models;
      $('#v-book').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hello, I want to book the ' + s.dataset.name + '.');
      word.textContent = s.dataset.name;
    }
    function driveX(slide, from, to, dur, ease, delay) {
      var car = $('.car', slide), p = { x: from };
      return gsap.to(p, { x: to, duration: dur, ease: ease, delay: delay || 0,
        onStart: function () { car.classList.add('moving'); },
        onUpdate: function () { gsap.set(slide, { x: p.x }); roll(car, p.x); dash += (to - from) > 0 ? 3 : -3; road.style.setProperty('--dash', (p.x * .6 % 140) + 'px'); },
        onComplete: function () { car.classList.remove('moving'); } });
    }
    function enter(slide, delay, dir) {
      var w = window.innerWidth * (dir || 1);
      slide.classList.add('on'); gsap.set(slide, { opacity: 1, x: w });
      var tl = gsap.timeline({ delay: delay || 0 });
      tl.add(driveX(slide, w, 0, 1.15, 'power3.out'))
        .add(rock(tilt), '-=.35').add(flash($('.car', slide)), '-=.2');
      return tl;
    }
    /* dir 1 drives forward, dir -1 reverses back to the car before */
    function show(i, dir) {
      if (i === current) return;
      dir = dir || (i > current ? 1 : -1);
      var out = slides[current], into = slides[i];
      current = i;
      btns.forEach(function (b, n) { b.setAttribute('aria-selected', n === i); });
      moveThumb(true); text(into);
      if (!motion) { out.classList.remove('on'); into.classList.add('on'); return; }
      if (busy) busy.progress(1).kill();
      slides.forEach(function (s) { if (s !== out) { s.classList.remove('on'); gsap.set(s, { x: 0 }); } });
      busy = gsap.timeline();
      busy.to(tilt, { rotation: 1.4 * dir, duration: .2, ease: 'power1.out' })
        .add(driveX(out, 0, -window.innerWidth * dir, .7, 'power3.in'), 0)
        .to(tilt, { rotation: 0, duration: .2 }, .45)
        .add(function () { out.classList.remove('on'); gsap.set(out, { x: 0 }); }, .7)
        .add(enter(into, 0, dir), .55)
        .fromTo(word, { xPercent: 30 * dir, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1, ease: 'power3.out' }, .55)
        .fromTo(['#v-name', '#v-line', '.info dd'], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05 }, .2);
    }
    var stage = $('.stage'), grab = null;
    function next(dir) { show((current + dir + slides.length) % slides.length, dir); }
    /* slides by itself while the cars are on screen; touching it only restarts the wait */
    function play() {
      clearInterval(timer);
      if (!stopped) timer = setInterval(function () {
        var r = stage.getBoundingClientRect();
        if (!document.hidden && !grab && r.bottom > 160 && r.top < window.innerHeight - 100) next(1);
      }, 4500);
    }
    function stop() { stopped = true; clearInterval(timer); pause.setAttribute('aria-pressed', 'true'); pause.textContent = 'Play slideshow'; }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); play(); }); });
    stage.addEventListener('click', play);
    pause.addEventListener('click', function () {
      if (stopped) { stopped = false; pause.setAttribute('aria-pressed', 'false'); pause.textContent = 'Pause slideshow'; next(1); play(); } else stop();
    });
    if (!motion) pause.hidden = true;
    /* drag or swipe: the car follows the finger, left for the next one, right to go back */
    function pull(x) { if (motion) { gsap.set(tilt, { x: x }); roll($('.car', slides[current]), x); } }
    stage.addEventListener('pointerdown', function (e) { grab = { x: e.clientX, d: 0 }; });
    window.addEventListener('pointermove', function (e) {
      if (!grab) return;
      grab.d = e.clientX - grab.x; pull(grab.d * .5);
    });
    function release(e) {
      if (!grab) return;
      var d = grab.d, p = { x: d * .5 };
      grab = null;
      if (motion) gsap.to(p, { x: 0, duration: .45, ease: 'power2.out', onUpdate: function () { pull(p.x); } });
      if (e.type === 'pointerup' && Math.abs(d) > 45) { next(d < 0 ? 1 : -1); play(); }
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('resize', function () { moveThumb(); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { moveThumb(); });

    if (motion) {
      var intro = gsap.timeline(), first = root.classList.contains('first');
      gsap.delayedCall(first ? 1.3 : .15, function () { if (current === 0 && !busy) busy = enter(slides[0]); play(); });
      if (first) {
        intro.to('.bar i', { scaleX: 1, duration: .7, ease: 'power2.inOut' })
          .to('#loader', { yPercent: -100, duration: .6, ease: 'power4.inOut' })
          .add(function () { root.classList.remove('first'); try { sessionStorage.setItem('seen', '1'); } catch (e) {} });
      }
      intro.to('.hero .ln>span', { y: 0, duration: .8, stagger: .12, ease: 'power4.out' }, '-=.25')
        .to('.hero .fade', { opacity: 1, duration: .6 }, '<.2')
        .fromTo(word, { xPercent: 35, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.4, ease: 'power3.out' }, '<')
        .fromTo('.info, .tabrow', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .1 }, '<.3');

      /* scrolling down: the car drives away and the big name slides past */
      var drive = $('.drive');
      ScrollTrigger.create({ trigger: '.showroom', start: 'top 18%', end: 'bottom top', scrub: .6,
        onUpdate: function (st) {
          var x = -st.progress * window.innerWidth * .6;
          gsap.set(drive, { x: x }); roll($('.car', slides[current]), x);
          road.style.setProperty('--dash', (x % 140) + 'px');
          gsap.set(word, { x: -x * .4 });
        } });

      /* pointer parallax, mouse only */
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
        var qx = gsap.quickTo('.stage', 'x', { duration: .8 }), qw = gsap.quickTo(word, 'y', { duration: .8 });
        $('.hero').addEventListener('mousemove', function (e) { var d = e.clientX / window.innerWidth - .5; qx(d * -22); qw((e.clientY / window.innerHeight - .5) * 16); });
      }
    } else moveThumb();
  }

  /* ---------- convoy drives across with the scroll ---------- */
  var line = $('.line');
  if (line && motion) {
    var cars = $$('.car', line), cr = $('.track .road');
    ScrollTrigger.create({ trigger: '.track', start: 'top bottom', end: 'bottom top', scrub: .8, invalidateOnRefresh: true,
      onUpdate: function (st) {
        var far = line.scrollWidth - window.innerWidth + window.innerWidth * .5;
        var x = window.innerWidth * .5 - st.progress * far;
        gsap.set(line, { x: x }); cars.forEach(function (c) { roll(c, x); });
        cr.style.setProperty('--dash', (x % 140) + 'px');
      } });
  }

  /* ---------- how it works ---------- */
  var steps = $('.steps');
  if (steps && motion) {
    var cardsS = $$('.step', steps);
    ScrollTrigger.create({ trigger: steps, start: 'top 75%', end: 'bottom 55%', scrub: .5,
      onUpdate: function (st) {
        steps.style.setProperty('--p', st.progress);
        cardsS.forEach(function (c, i) { c.classList.toggle('lit', st.progress >= i / 3 + .04); });
      } });
    steps.style.setProperty('--p', 0);
  } else if (steps) $$('.step', steps).forEach(function (c) { c.classList.add('lit'); });

  /* ---------- fleet cards: drive into the bay ---------- */
  function park(card, delay) {
    var car = $('.car', card), p = { x: car.parentNode.offsetWidth }, road = $('.road', card);
    gsap.set(car, { x: p.x });
    car.classList.add('moving');
    gsap.to(p, { x: 0, duration: 1.1, delay: delay, ease: 'power3.out',
      onUpdate: function () { gsap.set(car, { x: p.x }); roll(car, p.x); road.style.setProperty('--dash', (p.x % 80) + 'px'); },
      onComplete: function () { car.classList.remove('moving'); rock(car); flash(car); } });
  }
  var vcards = $$('.vcard');
  if (motion && vcards.length) {
    vcards.forEach(function (c) { gsap.set($('.car', c), { x: c.offsetWidth * 1.2 }); });
    ScrollTrigger.batch(vcards, { start: 'top 82%', once: true, onEnter: function (b) { b.forEach(function (c, i) { park(c, i * .14); }); } });
    if (matchMedia('(hover:hover)').matches) vcards.forEach(function (c) {
      c.addEventListener('mouseenter', function () {
        gsap.to($$('.whl', c), { rotation: '-=360', duration: .8, ease: 'power2.inOut', overwrite: true });
        rock($('.car', c));
      });
    });
  }
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filters button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var shown = vcards.filter(function (c) { c.hidden = b.dataset.f !== 'all' && c.dataset.type !== b.dataset.f; return !c.hidden; });
      if (motion) { shown.forEach(function (c, i) { gsap.fromTo(c, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .45, delay: i * .06 }); park(c, i * .1); }); ScrollTrigger.refresh(); }
    });
  });

  /* ---------- page reveals and footer word ---------- */
  if (motion) {
    if (!tabs) { gsap.to('.phead .ln>span', { y: 0, duration: .8, stagger: .1, ease: 'power4.out' }); gsap.to('.phead .fade', { opacity: 1, delay: .3 }); }
    ScrollTrigger.batch('.reveal', { start: 'top 88%', once: true,
      onEnter: function (b) { gsap.fromTo(b, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .1, ease: 'power3.out' }); } });
    gsap.from('.bigword span', { yPercent: 100, stagger: .06, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.bigword', start: 'top 98%' } });
  }

  /* ---------- gallery ---------- */
  var box = $('#box');
  if (box) {
    $$('.shot').forEach(function (s) { s.addEventListener('click', function () {
      $('img', box).src = s.dataset.full; $('img', box).alt = $('img', s).alt; $('p', box).textContent = $('img', s).alt; box.showModal();
    }); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('close')) box.close(); });
  }

  /* ---------- booking forms: everything goes to WhatsApp ---------- */
  var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  $$('input[type=date]').forEach(function (i) { i.min = today; });
  $$('form[data-wa]').forEach(function (form) {
    new URLSearchParams(location.search).forEach(function (v, k) { if (form.elements[k] && v) form.elements[k].value = v; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = ['Hello, I want to book a car.'];
      [['name', 'Name'], ['service', 'Trip'], ['vehicle', 'Vehicle'], ['date', 'Date'], ['pickup', 'Pickup'], ['message', 'Details']].forEach(function (f) {
        var el = form.elements[f[0]];
        if (el && el.value) msg.push(f[1] + ': ' + el.value);
      });
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg.join('\n'));
      var status = $('.status', form);
      if (status) status.textContent = 'WhatsApp is opening. Press send there.';
      if (!window.open(url, '_blank')) location.href = url;
    });
  });

  /* phone: the bottom button steps aside while another WhatsApp button is on screen */
  var dock = $('.dock');
  if (dock && 'IntersectionObserver' in window) {
    var seen = new Set();
    var watch = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      dock.classList.toggle('away', seen.size > 0);
    }, { rootMargin: '-72px 0px 0px 0px' });
    $$('main a[href^="https://wa.me"], main form .btn').forEach(function (b) { watch.observe(b); });
  }
})();
