// נגריה בקליק Design — התנהגויות אתר (ניווט, אקורדיון, טפסים, פופ־אפ ליד, נגישות)

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- תפריט מובייל ---------- */
  var hamburger = document.querySelector('.hamburger');
  var drawer = document.querySelector('.mobile-drawer');
  var overlay = document.querySelector('.drawer-overlay');
  var drawerClose = document.querySelector('.drawer-close');

  function openDrawer() {
    drawer.classList.add('open');
    overlay.classList.add('open');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
  }
  if (hamburger) hamburger.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);

  /* ---------- אקורדיון שאלות ותשובות ---------- */
  var accordionItems = document.querySelectorAll('.accordion-item');
  accordionItems.forEach(function (item) {
    var question = item.querySelector('.accordion-question');
    if (!question) return;
    question.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      accordionItems.forEach(function (i) { i.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- ולידציה בסיסית לטפסים ---------- */
  var forms = document.querySelectorAll('form[data-validate]');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      var fields = form.querySelectorAll('[required]');
      fields.forEach(function (field) {
        var wrapper = field.closest('.form-field');
        var isCheckbox = field.type === 'checkbox';
        var filled = isCheckbox ? field.checked : field.value.trim().length > 0;
        if (!filled) {
          valid = false;
          if (wrapper) wrapper.classList.add('invalid');
        } else if (wrapper) {
          wrapper.classList.remove('invalid');
        }
      });

      var phoneField = form.querySelector('input[type="tel"]');
      if (phoneField && phoneField.value.trim()) {
        var phonePattern = /^0\d{1,2}-?\d{7}$/;
        var wrapper = phoneField.closest('.form-field');
        if (!phonePattern.test(phoneField.value.replace(/\s/g, ''))) {
          valid = false;
          if (wrapper) wrapper.classList.add('invalid');
        }
      }

      if (!valid) return;

      // אין שרת מאחורי האתר, ולכן אי אפשר לשלוח וואטסאפ אוטומטית בלי אישור המשתמש
      // (זה דורש WhatsApp Business API עם חשבון עסקי מאומת). במקום זה, בונים הודעה
      // מנוסחת מראש מתוך שדות הטופס ופותחים את הוואטסאפ של ניסים עם ההודעה מוכנה —
      // הלקוח רק צריך ללחוץ "שליחה".
      var getVal = function (name) {
        var field = form.querySelector('[name="' + name + '"]');
        return field ? field.value.trim() : '';
      };

      var lines = ['פנייה חדשה מהאתר נגריה בקליק Design:'];
      var name = getVal('name');
      var phone = getVal('phone');
      var email = getVal('email');
      var city = getVal('city');
      var type = getVal('type');
      var message = getVal('message');
      if (name) lines.push('שם: ' + name);
      if (phone) lines.push('טלפון: ' + phone);
      if (email) lines.push('אימייל: ' + email);
      if (city) lines.push('עיר: ' + city);
      if (type) lines.push('סוג עבודה: ' + type);
      if (message) lines.push('הודעה: ' + message);
      if (form.querySelector('[name="file"]') && form.querySelector('[name="file"]').files.length) {
        lines.push('(מצורף קובץ תוכנית/השראה — אצרף בצ׳אט הוואטסאפ בנפרד)');
      }

      var whatsappText = encodeURIComponent(lines.join('\n'));
      window.location.href = 'https://wa.me/972546655670?text=' + whatsappText;
    });
  });

  /* ---------- פופ־אפ ליד: אחרי 25 שניות או Exit Intent ---------- */
  var popupOverlay = document.querySelector('.lead-popup-overlay');
  if (popupOverlay && !sessionStorage.getItem('leadPopupShown')) {
    var showPopup = function () {
      if (sessionStorage.getItem('leadPopupShown')) return;
      popupOverlay.classList.add('show');
      sessionStorage.setItem('leadPopupShown', '1');
    };
    var popupTimer = setTimeout(showPopup, 25000);

    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY < 10) {
        showPopup();
        clearTimeout(popupTimer);
      }
    });

    var popupClose = popupOverlay.querySelector('.lead-popup-close');
    if (popupClose) {
      popupClose.addEventListener('click', function () {
        popupOverlay.classList.remove('show');
      });
    }
    popupOverlay.addEventListener('click', function (e) {
      if (e.target === popupOverlay) popupOverlay.classList.remove('show');
    });
  }

  /* ---------- רכיב נגישות ---------- */
  var a11yToggle = document.querySelector('.a11y-toggle');
  var a11yPanel = document.querySelector('.a11y-panel');
  if (a11yToggle && a11yPanel) {
    a11yToggle.addEventListener('click', function () {
      a11yPanel.classList.toggle('open');
    });
    var contrastBtn = a11yPanel.querySelector('[data-a11y="contrast"]');
    var largeBtn = a11yPanel.querySelector('[data-a11y="large"]');
    var motionBtn = a11yPanel.querySelector('[data-a11y="motion"]');
    if (contrastBtn) contrastBtn.addEventListener('click', function () {
      document.body.classList.toggle('a11y-contrast');
    });
    if (largeBtn) largeBtn.addEventListener('click', function () {
      document.body.classList.toggle('a11y-large');
    });
    if (motionBtn) motionBtn.addEventListener('click', function () {
      document.body.classList.toggle('a11y-no-motion');
    });
  }
});
