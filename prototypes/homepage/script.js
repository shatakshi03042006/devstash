(function () {
  "use strict";

  // Navbar gets more opaque once the page is scrolled.
  const nav = document.getElementById("nav");
  function updateNav() {
    nav.classList.toggle("scrolled", window.scrollY > 24);
  }
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  // Fade elements in as they scroll into view.
  const fadeEls = document.querySelectorAll(".fade-in");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    fadeEls.forEach((el) => observer.observe(el));
  } else {
    fadeEls.forEach((el) => el.classList.add("visible"));
  }

  // Current year in the footer.
  document.getElementById("year").textContent = new Date().getFullYear();

  // Monthly / yearly pricing toggle.
  const PRICING = {
    monthly: { amount: "$8", per: "/month", note: "Billed monthly" },
    yearly: { amount: "$72", per: "/year", note: "Billed yearly, that's $6/month" },
  };
  const toggleButtons = document.querySelectorAll("[data-billing]");
  toggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const plan = PRICING[button.dataset.billing];
      toggleButtons.forEach((b) => b.classList.toggle("active", b === button));
      document.getElementById("pro-amount").textContent = plan.amount;
      document.getElementById("pro-per").textContent = plan.per;
      document.getElementById("pro-note").textContent = plan.note;
    });
  });

  // Chaos icons: drift, bounce off the walls, pulse and flee from the cursor.
  const container = document.getElementById("chaos");
  const icons = Array.from(container.querySelectorAll(".chaos-icon"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SIZE = 48;
  const REPEL_RADIUS = 110;
  const REPEL_FORCE = 0.6;
  const MAX_SPEED = 2.2;

  const mouse = { x: -9999, y: -9999 };
  let width = container.clientWidth;
  let height = container.clientHeight;

  const bodies = icons.map((el) => ({
    el,
    x: Math.random() * Math.max(1, width - SIZE),
    y: Math.random() * Math.max(1, height - SIZE),
    vx: (Math.random() - 0.5) * 2.4,
    vy: (Math.random() - 0.5) * 2.4,
    angle: Math.random() * 360,
    spin: (Math.random() - 0.5) * 1.2,
    phase: Math.random() * Math.PI * 2,
  }));

  container.addEventListener("mousemove", (event) => {
    const rect = container.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  });
  container.addEventListener("mouseleave", () => {
    mouse.x = mouse.y = -9999;
  });
  window.addEventListener("resize", () => {
    width = container.clientWidth;
    height = container.clientHeight;
  });

  function render(body, time) {
    const scale = 1 + Math.sin(time / 600 + body.phase) * 0.08;
    body.el.style.transform =
      "translate(" + body.x.toFixed(1) + "px," + body.y.toFixed(1) + "px) " +
      "rotate(" + body.angle.toFixed(1) + "deg) scale(" + scale.toFixed(3) + ")";
  }

  function step(time) {
    for (const body of bodies) {
      // Push away from the cursor.
      const dx = body.x + SIZE / 2 - mouse.x;
      const dy = body.y + SIZE / 2 - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < REPEL_RADIUS && dist > 0) {
        const push = ((REPEL_RADIUS - dist) / REPEL_RADIUS) * REPEL_FORCE;
        body.vx += (dx / dist) * push;
        body.vy += (dy / dist) * push;
      }

      // Random drift, with speed capped so icons never fly off.
      body.vx += (Math.random() - 0.5) * 0.08;
      body.vy += (Math.random() - 0.5) * 0.08;
      const speed = Math.hypot(body.vx, body.vy);
      if (speed > MAX_SPEED) {
        body.vx = (body.vx / speed) * MAX_SPEED;
        body.vy = (body.vy / speed) * MAX_SPEED;
      }

      body.x += body.vx;
      body.y += body.vy;
      body.angle += body.spin;

      // Bounce off the walls.
      if (body.x < 0) { body.x = 0; body.vx = Math.abs(body.vx); }
      if (body.y < 0) { body.y = 0; body.vy = Math.abs(body.vy); }
      if (body.x > width - SIZE) { body.x = width - SIZE; body.vx = -Math.abs(body.vx); }
      if (body.y > height - SIZE) { body.y = height - SIZE; body.vy = -Math.abs(body.vy); }

      render(body, time);
    }
    requestAnimationFrame(step);
  }

  if (reduceMotion) {
    bodies.forEach((body) => render(body, 0));
  } else {
    requestAnimationFrame(step);
  }
})();
