(function() {
    try {
        const savedTheme = localStorage.getItem('starlink_theme');
        let isDark = false;
        if (savedTheme === 'dark' || savedTheme === 'light') {
            isDark = savedTheme === 'dark';
        } else {
            isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        if (isDark) {
            document.documentElement.classList.add('dark-mode');
        }
        document.addEventListener('DOMContentLoaded', () => {
            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', isDark ? '#121212' : '#ffffff');
        });
    } catch (e) {}
})();
