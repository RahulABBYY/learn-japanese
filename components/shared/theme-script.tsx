const SCRIPT = `(() => {
  try {
    const ls = localStorage.getItem('nihongo-theme');
    const theme = ls === 'light' || ls === 'dark' ? ls : 'system';
    const resolved = theme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme;
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.documentElement.style.colorScheme = resolved;
  } catch {}
})();`;

export function ThemeBootScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
