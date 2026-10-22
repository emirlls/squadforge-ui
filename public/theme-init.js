// Apply the stored theme before first paint to avoid a light/dark flash.
// A classic (blocking) script in <head> on purpose: the CSP allows no inline scripts and a module would run too late.
(function () {
  try {
    var stored = localStorage.getItem('squadforge.theme');
    var dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
