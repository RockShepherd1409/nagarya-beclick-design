// נגריה בקליק Design — התנהגויות אתר (ניווט, אקורדיון, טפסים, פופ־אפ ליד, נגישות)

(function () {
  'use strict';

  var WHATSAPP = '972545631820'; // פרחן — מספר יחיד לכל האתר

  // sessionStorage זורק חריגה בחלק ממצבי הגלישה הפרטית — לא מפילים בגללו את הדף
  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* noop */ } }
  };

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- תפריט מובייל ---------- */
    var hamburger = document.querySelector('.hamburger');
    var drawer = document.querySelector('.mobile-drawer');
    var overlay = document.querySelector('.drawer-overlay');
    var drawerClose = document.querySelector('.drawer-close');

    function openDrawer() {
      if (!drawer) return;
      drawer.removeAttribute('inert');
      drawer.classList.add('open');
      if (overlay) overlay.classList.add('open');
      if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (drawerClose) drawerClose.focus();
    }

    function closeDrawer() {
      if (!drawer) return;
      drawer.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
      if (hamburger) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.focus();
      }
      document.body.style.overflow = '';
      // ממתינים לסיום האנימציה לפני שמנטרלים, כדי שלא ייעלם באמצע
      window.setTimeout(function () {
        if (!drawer.classList.contains('open')) drawer.setAttribute('inert', '');
      }, 260);
    }

    if (hamburger) hamburger.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);
    // סגירה בבחירת קישור מהתפריט
    if (drawer) {
      drawer.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', closeDrawer);
      });
    }

    /* ---------- אקורדיון שאלות ותשובות ---------- */
    var accordionItems = Array.prototype.slice.call(document.querySelectorAll('.accordion-item'));

    function setAccordion(item, open) {
      item.classList.toggle('open', open);
      var btn = item.querySelector('.accordion-question');
      var icon = item.querySelector('.accordion-toggle-icon');
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (icon) icon.textContent = open ? '−' : '+';
    }

    accordionItems.forEach(function (item) {
      var question = item.querySelector('.accordion-question');
      if (!question) return;
      question.addEventListener('click', function () {
        var wasOpen = item.classList.contains('open');
        accordionItems.forEach(function (i) { setAccordion(i, false); });
        if (!wasOpen) setAccordion(item, true);
      });
    });

    /* ---------- טפסים: ולידציה + מסירה לוואטסאפ ---------- */
    var forms = document.querySelectorAll('form[data-validate]');

    forms.forEach(function (form) {
      // ניקוי מצב שגיאה ברגע שהמשתמש מתקן
      form.querySelectorAll('input, select, textarea').forEach(function (field) {
        field.addEventListener('input', function () {
          var w = field.closest('.form-field');
          if (w && w.classList.contains('invalid')) {
            w.classList.remove('invalid');
            field.setAttribute('aria-invalid', 'false');
          }
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var valid = true;
        var firstBad = null;

        function markInvalid(field) {
          valid = false;
          var w = field.closest('.form-field');
          if (w) w.classList.add('invalid');
          field.setAttribute('aria-invalid', 'true');
          if (!firstBad) firstBad = field;
        }

        form.querySelectorAll('[required]').forEach(function (field) {
          var w = field.closest('.form-field');
          var filled = field.type === 'checkbox' ? field.checked : field.value.trim().length > 0;
          if (!filled) {
            markInvalid(field);
          } else {
            if (w) w.classList.remove('invalid');
            field.setAttribute('aria-invalid', 'false');
          }
        });

        var phoneField = form.querySelector('input[type="tel"]');
        if (phoneField && phoneField.value.trim()) {
          // נייד/קווי ישראלי, עם או בלי מקף
          var phonePattern = /^0\d{1,2}-?\d{7}$/;
          if (!phonePattern.test(phoneField.value.replace(/[\s()]/g, ''))) {
            markInvalid(phoneField);
          }
        }

        if (!valid) {
          if (firstBad) firstBad.focus();
          return;
        }

        // אין שרת מאחורי האתר, ולכן אי אפשר לשלוח וואטסאפ אוטומטית בלי אישור המשתמש
        // (זה דורש WhatsApp Business API). במקום זה, בונים הודעה מנוסחת מראש מתוך
        // שדות הטופס ופותחים את הוואטסאפ של פרחן — הלקוח רק לוחץ "שליחה".
        function val(name) {
          var field = form.querySelector('[name="' + name + '"]');
          return field ? field.value.trim() : '';
        }

        var lines = ['פנייה חדשה מהאתר נגריה בקליק Design:'];
        [['שם', 'name'], ['טלפון', 'phone'], ['אימייל', 'email'],
         ['עיר', 'city'], ['סוג עבודה', 'type'], ['הודעה', 'message']]
          .forEach(function (pair) {
            var v = val(pair[1]);
            if (v) lines.push(pair[0] + ': ' + v);
          });

        var fileField = form.querySelector('[name="file"]');
        if (fileField && fileField.files && fileField.files.length) {
          lines.push('(מצורף קובץ תוכנית/השראה — אצרף בצ׳אט הוואטסאפ בנפרד)');
        }

        window.location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      });
    });

    /* ---------- פופ־אפ ליד: אחרי 25 שניות או Exit Intent ---------- */
    var popupOverlay = document.querySelector('.lead-popup-overlay');
    if (popupOverlay && !store.get('leadPopupShown')) {
      var lastFocused = null;

      var showPopup = function () {
        if (store.get('leadPopupShown')) return;
        popupOverlay.removeAttribute('hidden');
        popupOverlay.classList.add('show');
        store.set('leadPopupShown', '1');
        lastFocused = document.activeElement;
        var firstInput = popupOverlay.querySelector('input, button');
        if (firstInput) firstInput.focus();
      };

      var hidePopup = function () {
        popupOverlay.classList.remove('show');
        popupOverlay.setAttribute('hidden', '');
        if (lastFocused && lastFocused.focus) lastFocused.focus();
      };

      var popupTimer = window.setTimeout(showPopup, 25000);

      document.addEventListener('mouseout', function (e) {
        if (!e.relatedTarget && e.clientY < 10) {
          showPopup();
          window.clearTimeout(popupTimer);
        }
      });

      var popupClose = popupOverlay.querySelector('.lead-popup-close');
      if (popupClose) popupClose.addEventListener('click', hidePopup);
      popupOverlay.addEventListener('click', function (e) {
        if (e.target === popupOverlay) hidePopup();
      });

      // מלכודת פוקוס בתוך הדיאלוג
      popupOverlay.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab' || !popupOverlay.classList.contains('show')) return;
        var f = popupOverlay.querySelectorAll('a[href], button, input, select, textarea');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });

      popupOverlay.__hide = hidePopup;
    }

    /* ---------- רכיב נגישות ---------- */
    var a11yToggle = document.querySelector('.a11y-toggle');
    var a11yPanel = document.querySelector('.a11y-panel');

    if (a11yToggle && a11yPanel) {
      a11yToggle.addEventListener('click', function () {
        var open = a11yPanel.classList.toggle('open');
        a11yToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) a11yPanel.removeAttribute('hidden');
        else a11yPanel.setAttribute('hidden', '');
      });

      // ההעדפות נשמרות בין עמודים
      var prefs = { contrast: 'a11y-contrast', large: 'a11y-large', motion: 'a11y-no-motion' };
      Object.keys(prefs).forEach(function (key) {
        var btn = a11yPanel.querySelector('[data-a11y="' + key + '"]');
        if (!btn) return;
        if (store.get('a11y-' + key) === '1') document.body.classList.add(prefs[key]);
        btn.setAttribute('aria-pressed', document.body.classList.contains(prefs[key]) ? 'true' : 'false');
        btn.addEventListener('click', function () {
          var on = document.body.classList.toggle(prefs[key]);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          store.set('a11y-' + key, on ? '1' : '0');
        });
      });
    }

    /* ---------- Escape סוגר כל שכבה פתוחה ---------- */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (popupOverlay && popupOverlay.classList.contains('show') && popupOverlay.__hide) {
        popupOverlay.__hide();
      } else if (drawer && drawer.classList.contains('open')) {
        closeDrawer();
      } else if (a11yPanel && a11yPanel.classList.contains('open')) {
        a11yPanel.classList.remove('open');
        a11yPanel.setAttribute('hidden', '');
        if (a11yToggle) {
          a11yToggle.setAttribute('aria-expanded', 'false');
          a11yToggle.focus();
        }
      }
    });
  });
})();
