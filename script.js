const counters = document.querySelectorAll('[data-target]');

const animateCounter = (el) => {
  const target = Number(el.dataset.target);
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 24));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = current;
    }
  }, 35);
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counters.forEach((c) => observer.observe(c));
