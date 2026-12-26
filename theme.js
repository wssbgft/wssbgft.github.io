/* ===========================================================
   theme.js - dual theme switcher (shared by all language pages)
   green (default) / purple, CSS variables in style.css
   - only sets <html data-theme>, colors handled by style.css
   - remembers choice in localStorage['creeper-theme']
   - keeps <meta name="theme-color"> in sync
   - avatar and favicon are NOT touched: always pic/头像.ico
   =========================================================== */
(function () {
    'use strict';

    var STORAGE_KEY = 'creeper-theme';
    var DEFAULT_THEME = 'green';
    var THEMES = {
        green:  { metaColor: '#05070a' },
        purple: { metaColor: '#0a0614' }
    };

    var root = document.documentElement;

    function isTheme(value) {
        return value === 'green' || value === 'purple';
    }

    function normalize(value) {
        return isTheme(value) ? value : DEFAULT_THEME;
    }

    /* read saved theme; fall back to default when localStorage is unavailable */
    function readTheme() {
        try {
            return normalize(window.localStorage.getItem(STORAGE_KEY));
        } catch (error) {
            return DEFAULT_THEME;
        }
    }

    /* save theme; never throw (privacy mode / file:// etc.) */
    function saveTheme(theme) {
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            /* ignore: switching still works for the current session */
        }
    }

    function updateMetaColor(theme) {
        var tag = document.querySelector('meta[name="theme-color"]');
        if (tag) {
            tag.setAttribute('content', THEMES[theme].metaColor);
        }
    }

    function updateButtons(theme) {
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute('aria-pressed', theme === 'purple' ? 'true' : 'false');
            buttons[i].setAttribute('data-theme-state', theme);
        }
    }

    /* apply theme; persist=true writes it to localStorage */
    function applyTheme(theme, persist) {
        var next = normalize(theme);
        root.setAttribute('data-theme', next);
        updateMetaColor(next);
        updateButtons(next);
        if (persist) {
            saveTheme(next);
        }
    }

    function currentTheme() {
        return normalize(root.getAttribute('data-theme'));
    }

    function toggleTheme() {
        applyTheme(currentTheme() === 'purple' ? 'green' : 'purple', true);
    }

    function bindButtons() {
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener('click', function (event) {
                event.preventDefault();
                toggleTheme();
            });
        }
        updateButtons(currentTheme());
    }

    /* 1) apply immediately (script runs in <head>, so no flash of wrong theme) */
    applyTheme(readTheme(), false);

    /* 2) buttons are not parsed yet; bind when the DOM is ready */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindButtons);
    } else {
        bindButtons();
    }

    /* 3) follow theme changes made in another tab */
    try {
        window.addEventListener('storage', function (event) {
            if (event && event.key === STORAGE_KEY) {
                applyTheme(event.newValue, false);
            }
        });
    } catch (error) {
        /* ignore: only loses cross-tab sync */
    }
})();