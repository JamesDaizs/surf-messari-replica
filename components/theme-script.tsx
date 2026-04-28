/**
 * Inline script that runs before React hydration, setting the `dark` class on
 * <html> based on user preference (localStorage) or system. Prevents FOUC.
 *
 * Defaults to dark — matches Messari Pro / pro analyst tools.
 */
export function ThemeScript() {
  const code = `
    (function () {
      try {
        var stored = localStorage.getItem('osr-theme');
        var sys = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        var theme = stored || 'dark';
        if (theme === 'system') theme = sys;
        if (theme === 'dark') document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = theme;
      } catch (e) {
        document.documentElement.classList.add('dark');
      }
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
