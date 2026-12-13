// Smooth in-page navigation is provided by CSS. Add active state to visible nav item.
const links = [...document.querySelectorAll('.topbar nav a')];
const targets = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) links.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
  }), { rootMargin: '-35% 0px -55% 0px' });
  targets.forEach(target => observer.observe(target));
}
