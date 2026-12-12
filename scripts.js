(function () {
  'use strict';

  function initialize() {
    var root = document.documentElement;
    root.classList.add('js');
    var languageButtons = Array.from(document.querySelectorAll('.lang-switch [data-lang]'));
    var UR = window.ALITTIHAD_UR || { text: {}, services: {}, messages: {}, request: {} };
    var menuToggle = document.getElementById('mobile-menu-toggle');
    var mainNav = document.getElementById('main-nav');
    var form = document.getElementById('consultation-form');
    var consultationDialog = document.getElementById('consultation-dialog');
    var requestPreview = document.getElementById('request-preview');
    var whatsappLink = document.getElementById('send-whatsapp');
    var practiceDialog = document.getElementById('practice-dialog');
    var practiceTitle = document.getElementById('practice-dialog-title');
    var practiceDescription = document.getElementById('practice-dialog-description');
    var practiceConsultation = document.getElementById('practice-consultation');
    var textElements = Array.from(document.querySelectorAll('[data-en]'));
    var placeholderElements = Array.from(document.querySelectorAll('input[data-placeholder-en], textarea[data-placeholder-en]'));
    var originalTexts = new WeakMap();
    var originalPlaceholders = new WeakMap();
    var storageKey = 'alittihad-language';
    var language = 'ar';
    var currentPractice = null;
    var previewRequest = null;
    var focusTimer = null;
    var invalidFields = new Set();
    var attemptedSubmit = false;
    var fieldNames = ['fullname', 'phone', 'practice', 'details'];
    var fields = {};
    var errorElements = {};

    var services = {
      civil: {
        ar: { title: 'القضايا المدنية والتجارية والمنازعات العقارية', description: 'نقدم المشورة والتمثيل القانوني في المنازعات المدنية والتجارية والعقارية والمطالبات المرتبطة بها، مع دراسة المستندات والعقود وتوضيح الإجراءات والخيارات القانونية المتاحة بحسب ظروف كل مسألة.' },
        en: { title: 'Civil, Commercial & Real Estate', description: 'Advice and legal representation in civil, commercial and real-estate disputes and related claims, including document and contract review and an explanation of procedures and available legal options for each matter.' }
      },
      criminal: {
        ar: { title: 'القضايا الجزائية والجرائم الإلكترونية', description: 'نقدم الاستشارات والتمثيل في المسائل الجزائية والجرائم الإلكترونية، ونراجع الوقائع والمستندات ونوضح الحقوق والإجراءات ذات الصلة، مع مراعاة السرية وخصوصية كل قضية.' },
        en: { title: 'Criminal Law & Cybercrime', description: 'Consultation and representation in criminal and cybercrime matters, with a review of the facts and documents and an explanation of relevant rights and procedures, respecting the confidentiality of each case.' }
      },
      family: {
        ar: { title: 'الأحوال الشخصية', description: 'نقدم الدعم القانوني في مسائل الأسرة، بما فيها الزواج والطلاق والحضانة والنفقة والتركات، مع الاهتمام بالخصوصية وتوضيح المسارات القانونية المناسبة لظروف كل أسرة.' },
        en: { title: 'Family Law', description: 'Legal support for family matters, including marriage, divorce, custody, maintenance and estates, with attention to privacy and an explanation of legal processes relevant to each family.' }
      },
      employment: {
        ar: { title: 'القضايا العمالية', description: 'نقدم المشورة للموظفين وأصحاب العمل بشأن عقود العمل والحقوق والالتزامات والمنازعات العمالية، مع مراجعة الوثائق وتوضيح إجراءات التسوية والتقاضي ذات الصلة.' },
        en: { title: 'Employment Law', description: 'Advice for employees and employers on employment contracts, rights, obligations and workplace disputes, including document review and an explanation of relevant settlement and litigation procedures.' }
      },
      corporate: {
        ar: { title: 'الشركات والأعمال', description: 'ندعم الشركات في تأسيس الأعمال وصياغة العقود ومراجعتها والحوكمة والمسائل التجارية، من خلال خدمات قانونية تراعي طبيعة النشاط واحتياجاته التنظيمية والتعاقدية.' },
        en: { title: 'Corporate & Commercial Law', description: 'Support for businesses with company formation, contract drafting and review, governance and commercial matters, tailored to their activities and regulatory and contractual needs.' }
      },
      arbitration: {
        ar: { title: 'منازعات التنفيذ والتحكيم', description: 'نقدم المشورة والتمثيل في منازعات التنفيذ ومتابعة إجراءاته، والتحكيم ووسائل تسوية المنازعات، بما يشمل مراجعة بنود التحكيم وتحضير المستندات ودراسة مسارات التفاوض والتسوية بحسب طبيعة النزاع.' },
        en: { title: 'Enforcement & Arbitration', description: 'Advice and representation in enforcement disputes and proceedings, arbitration and dispute resolution, including the review of arbitration clauses, preparation of documents and consideration of negotiation and settlement options for each dispute.' }
      }
    };

    Object.keys(services).forEach(function (key) {
      services[key].ur = (UR.services && UR.services[key]) || services[key].en;
    });

    var messages = {
      ar: {
        fullnameRequired: 'يرجى إدخال الاسم الكامل.',
        fullnameShort: 'يرجى إدخال اسم لا يقل عن 3 أحرف.',
        phoneRequired: 'يرجى إدخال رقم الهاتف.',
        phoneInvalid: 'يرجى إدخال رقم هاتف صحيح من 8 إلى 15 رقمًا، مع رمز الدولة إن وجد.',
        practiceRequired: 'يرجى اختيار مجال الاستشارة.',
        detailsRequired: 'يرجى كتابة تفاصيل موجزة عن طلبك.',
        detailsShort: 'يرجى كتابة تفاصيل لا تقل عن 15 حرفًا.',
        detailsLong: 'يجب ألا تتجاوز التفاصيل 2000 حرف.'
      },
      en: {
        fullnameRequired: 'Please enter your full name.',
        fullnameShort: 'Please enter a name with at least 3 characters.',
        phoneRequired: 'Please enter your phone number.',
        phoneInvalid: 'Please enter a valid phone number with 8–15 digits, including a country code if applicable.',
        practiceRequired: 'Please select a practice area.',
        detailsRequired: 'Please briefly describe your request.',
        detailsShort: 'Please provide at least 15 characters of detail.',
        detailsLong: 'Details must not exceed 2,000 characters.'
      }
    };
    messages.ur = Object.assign({}, messages.en, UR.messages || {});

    function urText(en) { return (UR.text && UR.text[en]) || en; }

    // Keep the original Arabic content in memory rather than inferring it later.
    textElements.forEach(function (element) {
      originalTexts.set(element, element.innerHTML);
    });
    placeholderElements.forEach(function (element) {
      originalPlaceholders.set(element, element.getAttribute('placeholder') || '');
    });

    if (form) {
      form.noValidate = true;
      fieldNames.forEach(function (name) {
        fields[name] = form.elements.namedItem(name);
        errorElements[name] = document.querySelector('[data-error-for="' + name + '"]');
        var field = fields[name];
        var error = errorElements[name];
        if (!field) return;
        if (error) {
          if (!error.id) error.id = 'consultation-error-' + name;
          var descriptions = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
          if (descriptions.indexOf(error.id) === -1) descriptions.push(error.id);
          field.setAttribute('aria-describedby', descriptions.join(' '));
          error.setAttribute('aria-live', 'polite');
          error.setAttribute('aria-atomic', 'true');
        }
        field.addEventListener('input', function () {
          if (attemptedSubmit || invalidFields.has(name)) validateField(name);
        });
        field.addEventListener('change', function () {
          if (attemptedSubmit || invalidFields.has(name)) validateField(name);
        });
      });
    }

    function normalizePhone(value) {
      return String(value).trim()
        .replace(/[\u0660-\u0669]/g, function (digit) {
          return String(digit.charCodeAt(0) - 0x0660);
        })
        .replace(/[\u06f0-\u06f9]/g, function (digit) {
          return String(digit.charCodeAt(0) - 0x06f0);
        })
        .replace(/[\s()\-]/g, '');
    }

    function validPhone(value) {
      var number = normalizePhone(value);
      var digits = number;
      if (number.indexOf('+') === 0) digits = number.slice(1);
      else if (number.indexOf('00') === 0) digits = number.slice(2);
      return /^[0-9]{8,15}$/.test(digits);
    }

    function getValue(name) {
      return fields[name] ? String(fields[name].value || '').trim() : '';
    }

    function validationError(name) {
      var value = getValue(name);
      if (name === 'fullname') {
        if (!value) return 'fullnameRequired';
        if (Array.from(value).length < 3) return 'fullnameShort';
      } else if (name === 'phone') {
        if (!value) return 'phoneRequired';
        if (!validPhone(value)) return 'phoneInvalid';
      } else if (name === 'practice') {
        if (!Object.prototype.hasOwnProperty.call(services, value)) return 'practiceRequired';
      } else if (name === 'details') {
        if (!value) return 'detailsRequired';
        if (Array.from(value).length < 15) return 'detailsShort';
        if (Array.from(value).length > 2000) return 'detailsLong';
      }
      return '';
    }

    function validateField(name) {
      var key = validationError(name);
      if (fields[name]) fields[name].setAttribute('aria-invalid', key ? 'true' : 'false');
      if (errorElements[name]) errorElements[name].textContent = key ? messages[language][key] : '';
      if (key) invalidFields.add(name);
      else invalidFields.delete(name);
      return !key;
    }

    function practiceLabel(value) {
      if (fields.practice) {
        var option = Array.from(fields.practice.options).find(function (item) {
          return item.value === value;
        });
        if (option && option.textContent.trim()) return option.textContent.trim();
      }
      return services[value] ? services[value][language].title : value;
    }

    function renderRequest() {
      if (!previewRequest) return;
      var request = previewRequest;
      var R = UR.request || {};
      var lines = language === 'ur' ? [
        R.heading || 'Legal consultation request — Alittihad Advocates',
        '',
        (R.name || 'Name: ') + request.fullname,
        (R.phone || 'Phone: ') + '\u2066' + request.phone + '\u2069',
        (R.practice || 'Practice area: ') + practiceLabel(request.practice),
        '',
        R.details || 'Request details:',
        request.details
      ] : language === 'ar' ? [
        'طلب استشارة قانونية — مكتب الاتحاد',
        '',
        'الاسم: ' + request.fullname,
        'الهاتف: ' + '\u2066' + request.phone + '\u2069',
        'مجال الاستشارة: ' + practiceLabel(request.practice),
        '',
        'تفاصيل الطلب:',
        request.details
      ] : [
        'Legal consultation request — Alittihad Advocates',
        '',
        'Name: ' + request.fullname,
        'Phone: ' + '\u2066' + request.phone + '\u2069',
        'Practice area: ' + practiceLabel(request.practice),
        '',
        'Request details:',
        request.details
      ];
      var message = lines.join('\n');
      if (requestPreview) requestPreview.textContent = message;
      if (whatsappLink) {
        whatsappLink.href = 'https://wa.me/971509605082?text=' + encodeURIComponent(message);
        whatsappLink.target = '_blank';
        whatsappLink.rel = 'noopener noreferrer';
      }
    }

    function renderPractice() {
      if (!currentPractice || !services[currentPractice]) return;
      var service = services[currentPractice][language];
      if (practiceTitle) practiceTitle.textContent = service.title;
      if (practiceDescription) practiceDescription.textContent = service.description;
    }

    function applyLanguage(nextLanguage, persist) {
      language = (nextLanguage === 'en' || nextLanguage === 'ur') ? nextLanguage : 'ar';
      root.lang = language;
      root.dir = language === 'en' ? 'ltr' : 'rtl';
      textElements.forEach(function (element) {
        var en = element.getAttribute('data-en');
        if (language === 'en') element.textContent = en;
        else if (language === 'ur') element.textContent = urText(en);
        else element.innerHTML = originalTexts.get(element);
      });
      placeholderElements.forEach(function (element) {
        var en = element.getAttribute('data-placeholder-en');
        element.setAttribute('placeholder', language === 'en' ? en : language === 'ur' ? urText(en) : originalPlaceholders.get(element));
      });
      languageButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === language));
      });
      Array.from(invalidFields).forEach(validateField);
      renderPractice();
      renderRequest();
      if (persist) {
        try { window.localStorage.setItem(storageKey, language); } catch (error) { /* Storage may be unavailable. */ }
      }
    }

    function setMenuOpen(open) {
      if (mainNav) mainNav.classList.toggle('is-open', open);
      if (menuToggle) menuToggle.setAttribute('aria-expanded', String(open));
    }

    if (menuToggle && mainNav) {
      menuToggle.setAttribute('aria-controls', mainNav.id);
      setMenuOpen(false);
      menuToggle.addEventListener('click', function () {
        var opening = !mainNav.classList.contains('is-open');
        setMenuOpen(opening);
        if (opening) {
          var firstLink = mainNav.querySelector('a[href]');
          if (firstLink) firstLink.focus();
        }
      });
      mainNav.querySelectorAll('a[href]').forEach(function (link) {
        link.addEventListener('click', function () {
          var wasOpen = mainNav.classList.contains('is-open');
          setMenuOpen(false);
          var href = link.getAttribute('href') || '';
          var target = href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
          if (wasOpen && target) {
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
          }
        });
      });
      document.addEventListener('click', function (event) {
        if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
      });
    }

    function openDialog(dialog) {
      if (!dialog || dialog.open) return;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        // Older browsers retain access to the content without a dialog polyfill.
        dialog.setAttribute('open', '');
        var focusable = dialog.querySelector('button, a[href], input, select, textarea, [tabindex]');
        if (focusable) focusable.focus();
      }
    }

    function closeDialog(dialog) {
      if (!dialog || !dialog.open) return;
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }

    [consultationDialog, practiceDialog].forEach(function (dialog) {
      if (!dialog) return;
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) closeDialog(dialog);
      });
    });

    [
      ['consultation-dialog-close', consultationDialog],
      ['practice-dialog-close', practiceDialog]
    ].forEach(function (entry) {
      var button = document.getElementById(entry[0]);
      if (button) button.addEventListener('click', function (event) {
        event.preventDefault();
        closeDialog(entry[1]);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (mainNav && mainNav.classList.contains('is-open')) {
        setMenuOpen(false);
        if (menuToggle && !document.querySelector('dialog[open]')) menuToggle.focus();
      }
      // Native modal dialogs handle Escape and focus restoration themselves.
      [consultationDialog, practiceDialog].forEach(function (dialog) {
        if (dialog && typeof dialog.showModal !== 'function') closeDialog(dialog);
      });
    });

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        attemptedSubmit = true;
        var firstInvalid = null;
        fieldNames.forEach(function (name) {
          if (!validateField(name) && !firstInvalid) firstInvalid = fields[name];
        });
        if (invalidFields.size) {
          if (firstInvalid) firstInvalid.focus();
          return;
        }
        var phone = normalizePhone(getValue('phone'));
        if (phone.indexOf('00') === 0) phone = '+' + phone.slice(2);
        previewRequest = {
          fullname: getValue('fullname'),
          phone: phone,
          practice: getValue('practice'),
          details: getValue('details')
        };
        renderRequest();
        openDialog(consultationDialog);
      });
    }

    if (whatsappLink) {
      whatsappLink.target = '_blank';
      whatsappLink.rel = 'noopener noreferrer';
      whatsappLink.addEventListener('click', function () {
        // Following the explicit confirmation link is the only WhatsApp action.
        closeDialog(consultationDialog);
      });
    }

    document.querySelectorAll('[data-practice]').forEach(function (button) {
      button.addEventListener('click', function (event) {
        var value = button.getAttribute('data-practice');
        if (!Object.prototype.hasOwnProperty.call(services, value)) return;
        event.preventDefault();
        currentPractice = value;
        renderPractice();
        openDialog(practiceDialog);
      });
    });

    if (practiceConsultation) {
      practiceConsultation.setAttribute('href', '#contact');
      practiceConsultation.addEventListener('click', function () {
        closeDialog(practiceDialog);
        if (fields.practice && currentPractice) {
          fields.practice.value = currentPractice;
          fields.practice.dispatchEvent(new Event('change', { bubbles: true }));
        }
        window.clearTimeout(focusTimer);
        focusTimer = window.setTimeout(function () {
          if (fields.fullname) fields.fullname.focus({ preventScroll: true });
        }, 200);
      });
    }

    languageButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        applyLanguage(button.getAttribute('data-lang'), true);
      });
    });
    try {
      var saved = window.localStorage.getItem(storageKey);
      if (saved === 'en' || saved === 'ur') language = saved;
    } catch (error) { /* Arabic is the default when storage is unavailable. */ }
    applyLanguage(language, false);

    var year = document.getElementById('copyright-year');
    if (year) year.textContent = String(new Date().getFullYear());

    var navLinks = Array.from(document.querySelectorAll('[data-nav][href^="#"]'));
    var sectionLinks = new Map();
    navLinks.forEach(function (link) {
      var id;
      try { id = decodeURIComponent(link.getAttribute('href').slice(1)); } catch (error) { return; }
      var section = document.getElementById(id);
      if (!section) return;
      if (!sectionLinks.has(section)) sectionLinks.set(section, []);
      sectionLinks.get(section).push(link);
    });

    function markActive(section) {
      var activeLinks = sectionLinks.get(section) || [];
      navLinks.forEach(function (link) {
        var active = activeLinks.indexOf(link) !== -1;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    if (sectionLinks.size) {
      var initialSection = Array.from(sectionLinks.keys()).find(function (section) {
        return '#' + section.id === window.location.hash;
      }) || sectionLinks.keys().next().value;
      markActive(initialSection);
      sectionLinks.forEach(function (links, section) {
        links.forEach(function (link) {
          link.addEventListener('click', function () { markActive(section); });
        });
      });
      if ('IntersectionObserver' in window) {
        var visibleSections = new Map();
        var navigationObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) visibleSections.set(entry.target, true);
            else visibleSections.delete(entry.target);
          });
          var candidates = Array.from(visibleSections.keys());
          candidates.sort(function (a, b) {
            return Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top);
          });
          if (candidates.length) markActive(candidates[0]);
        }, { rootMargin: '-15% 0px -55% 0px', threshold: [0, 0.15, 0.4, 0.7, 1] });
        sectionLinks.forEach(function (links, section) { navigationObserver.observe(section); });
      }
    }

    var header = document.querySelector('.site-header');
    var toTop = document.getElementById('to-top');
    function onScroll() {
      var y = window.scrollY || 0;
      if (header) header.classList.toggle('is-scrolled', y > 10);
      if (toTop) toTop.classList.toggle('is-shown', y > 700);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    var revealElements = Array.from(document.querySelectorAll('[data-reveal]'));
    var reducedMotion = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var revealObserver = null;
    function revealAll() {
      revealElements.forEach(function (element) { element.classList.add('is-visible'); });
      if (revealObserver) revealObserver.disconnect();
    }
    if ((reducedMotion && reducedMotion.matches) || !('IntersectionObserver' in window)) {
      revealAll();
    } else {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
      revealElements.forEach(function (element) { revealObserver.observe(element); });
    }
    if (reducedMotion) {
      var onMotionChange = function (event) { if (event.matches) revealAll(); };
      if (typeof reducedMotion.addEventListener === 'function') reducedMotion.addEventListener('change', onMotionChange);
      else if (typeof reducedMotion.addListener === 'function') reducedMotion.addListener(onMotionChange);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
