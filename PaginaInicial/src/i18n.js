import i18next from 'i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

// Initialize the i18next engine
i18next
  .use(HttpBackend)
  .use(LanguageDetector)
  .init({
    fallbackLng: 'pt',
    debug: false,
    backend: {
      loadPath: '/locales/{{lng}}/translation.json',
    }
  })
  .then(() => {
    // Export globally for main_v3.js to use
    window.i18next = i18next;
    window.t = i18next.t.bind(i18next);
    
    // Function to translate the whole DOM
    window.translateDOM = function() {
      if (!window.t) return;
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.innerHTML = window.t(key);
      });
    };

    // Initial translation when engine is ready
    window.translateDOM();
    console.log("i18n Motor inicializado com sucesso no idioma:", i18next.language);
  })
  .catch(err => {
    console.error("Erro ao inicializar i18n:", err);
  });

// Expose a global function to change language easily
window.changeLanguage = function(lng) {
  if (window.i18next) {
    window.i18next.changeLanguage(lng).then(() => {
      window.translateDOM();
      // Optional: trigger re-renders if some JS engines need it
      if (typeof window.renderAllEngines === 'function') {
        window.renderAllEngines();
      }
    });
  }
};
