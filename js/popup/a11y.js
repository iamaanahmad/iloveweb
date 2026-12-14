/*
 * Accessibility layer shared by the popup pages and the settings page.
 * It does not change tool behaviour. It adds roles, names, keyboard support
 * and state attributes to the existing markup, including nodes that the
 * page scripts create later.
 */
(function () {
  'use strict';

  var uid = 0;
  function ensureId(el, prefix) {
    if (!el.id) el.id = prefix + '-' + (++uid);
    return el.id;
  }
  function setIfMissing(el, name, value) {
    if (!el.hasAttribute(name)) el.setAttribute(name, value);
  }
  function text(el) {
    return (el && el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* ---------- Tabs ---------- */
  function enhanceTabs(root) {
    root.querySelectorAll('.tabs').forEach(function (list) {
      setIfMissing(list, 'role', 'tablist');
      var tabs = list.querySelectorAll('.tab');
      tabs.forEach(function (tab) {
        setIfMissing(tab, 'role', 'tab');
        var selected = tab.classList.contains('active');
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
      });
      // Keep at least one tab reachable by keyboard.
      if (tabs.length && !list.querySelector('.tab[tabindex="0"]')) {
        tabs[0].setAttribute('tabindex', '0');
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('.tabs .tab');
    if (!tab) return;
    var tabs = Array.prototype.slice.call(tab.parentElement.querySelectorAll('.tab'));
    var i = tabs.indexOf(tab);
    var next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (e.key === 'Home') next = tabs[0];
    else if (e.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      e.preventDefault();
      tabs.forEach(function (t) { t.setAttribute('tabindex', t === next ? '0' : '-1'); });
      next.focus();
    }
  });

  /* ---------- Toggles and checkboxes (settings) ---------- */
  function enhanceControls(root) {
    root.querySelectorAll('.toggle').forEach(function (el) {
      setIfMissing(el, 'role', 'switch');
      setIfMissing(el, 'tabindex', '0');
      el.setAttribute('aria-checked', el.getAttribute('active') === 'true' ? 'true' : 'false');
      if (!el.hasAttribute('aria-labelledby')) {
        var row = el.closest('.parallel');
        var h = row && row.querySelector('h3');
        if (h) el.setAttribute('aria-labelledby', ensureId(h, 'lbl'));
      }
    });
    root.querySelectorAll('.checkbox').forEach(function (el) {
      setIfMissing(el, 'role', 'checkbox');
      setIfMissing(el, 'tabindex', '0');
      el.setAttribute('aria-checked', el.getAttribute('active') === 'true' ? 'true' : 'false');
      if (!el.hasAttribute('aria-labelledby')) {
        var t = el.querySelector('.check-title');
        if (t) el.setAttribute('aria-labelledby', ensureId(t, 'lbl'));
      }
      var mark = el.querySelector('.checkmark');
      if (mark) mark.setAttribute('aria-hidden', 'true');
    });
    root.querySelectorAll('[data-role="button"]').forEach(function (el) {
      setIfMissing(el, 'role', 'button');
      setIfMissing(el, 'tabindex', '0');
    });
  }

  /* ---------- State mirrored from classes ---------- */
  function syncState(root) {
    root.querySelectorAll('[aria-pressed]').forEach(function (el) {
      el.setAttribute('aria-pressed', el.classList.contains('active') ? 'true' : 'false');
    });
    root.querySelectorAll('.tool, #pick_colors').forEach(function (el) {
      var off = el.classList.contains('disable') || el.classList.contains('disabled');
      el.setAttribute('aria-disabled', off ? 'true' : 'false');
      el.disabled = off;
    });
  }

  /* ---------- Icon-only actions created by the page scripts ---------- */
  function makeButton(el, label) {
    if (el.getAttribute('data-a11y') === '1') return;
    el.setAttribute('data-a11y', '1');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', label);
    el.querySelectorAll('svg').forEach(function (s) { s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); });
  }

  function enhanceDynamic(root) {
    // Color palette swatches
    root.querySelectorAll('#palette > li').forEach(function (li) {
      makeButton(li, 'Copy color ' + (li.color && li.color.hex ? li.color.hex : li.style.background));
      var action = li.querySelector('.action');
      if (action) {
        var inSaved = !!document.querySelector('#saved.active');
        makeButton(action, inSaved ? 'Remove from saved colors' : 'Save color');
      }
    });
    // Asset cards
    root.querySelectorAll('.assets li').forEach(function (li) {
      var name = text(li.querySelector('.footer h4')) || 'asset';
      li.querySelectorAll('.footer a[download]').forEach(function (a) { setIfMissing(a, 'aria-label', 'Download ' + name); });
      li.querySelectorAll('.footer > svg').forEach(function (s) { makeButton(s, 'Copy file name of ' + name); });
      li.querySelectorAll('img.main,img.background').forEach(function (img) { setIfMissing(img, 'alt', img.classList.contains('main') ? name : ''); });
      li.querySelectorAll('.footer').forEach(function (f) { f.setAttribute('role', 'group'); });
    });
    // Meta tags and built-with rows
    root.querySelectorAll('#meta_tags_body .actions svg').forEach(function (s) { makeButton(s, 'Copy meta tag'); });
    root.querySelectorAll('.container .box ul li').forEach(function (li) {
      var prop = li.querySelector('span.property');
      if (prop && li.querySelector('svg') && !li.closest('#meta_tags_body')) {
        makeButton(li, 'Search the web for ' + text(prop));
      }
    });
    // Status messages that appear after work finishes
    root.querySelectorAll('.message, #loader, .loader').forEach(function (el) { setIfMissing(el, 'role', 'status'); });
  }

  /* ---------- Keyboard activation for non-button controls ---------- */
  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (!el || el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') return;
    var role = el.getAttribute && el.getAttribute('role');
    if (role !== 'button' && role !== 'tab' && role !== 'switch' && role !== 'checkbox' && role !== 'link') return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      el.click();
    }
  });

  /* ---------- Escape goes back to the tool list ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var t = e.target;
    if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    var back = document.querySelector('.header .back[goto]');
    if (back) back.click();
  });

  function run(root) {
    enhanceTabs(root);
    enhanceControls(root);
    enhanceDynamic(root);
    syncState(root);
  }

  function init() {
    run(document);
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; run(document); });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'active'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
