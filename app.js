document.addEventListener("DOMContentLoaded", () => {
  const navButtons = document.querySelectorAll(".nav-btn");
  const views = document.querySelectorAll(".view");
  const liveAnnouncer = document.getElementById("live-announcer");
  const themeToggle = document.getElementById("theme-toggle");
  const htmlEl = document.documentElement;

  // 1. Navegación entre las 3 vistas con soporte ARIA
  function switchView(targetId) {
    views.forEach((view) => {
      const isTarget = view.id === targetId;
      view.hidden = !isTarget;
      view.classList.toggle("active-view", isTarget);
    });

    navButtons.forEach((btn) => {
      const isTarget = btn.dataset.view === targetId;
      btn.classList.toggle("active", isTarget);
      if (isTarget) {
        btn.setAttribute("aria-current", "page");
        liveAnnouncer.textContent = `Sección cargada: ${btn.textContent}`;
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goto));
  });

  // Selección directa desde catálogo hacia el formulario
  document.querySelectorAll(".select-dish").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dish = btn.dataset.dish;
      const selectPlato = document.getElementById("plato");
      selectPlato.value = dish;
      switchView("vista-pedido");
      document.getElementById("nombre").focus();
    });
  });

  // 2. Cambio de tema Claro / Oscuro accesible
  themeToggle.addEventListener("click", () => {
    const isDark = htmlEl.getAttribute("data-theme") === "dark";
    const nextTheme = isDark ? "light" : "dark";
    htmlEl.setAttribute("data-theme", nextTheme);
    themeToggle.setAttribute("aria-pressed", String(!isDark));
    themeToggle.textContent = isDark ? "🌙 Modo Oscuro" : "☀️ Modo Claro";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Cambiar a modo oscuro" : "Cambiar a modo claro"
    );
  });

  // 3. Validación accesible del formulario (WCAG 3.3.1 y 3.3.3)
  const form = document.getElementById("order-form");
  const errorSummary = document.getElementById("error-summary");
  const errorList = document.getElementById("error-list");
  const successBox = document.getElementById("success-message");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    errorList.innerHTML = "";
    successBox.hidden = true;

    const fields = [
      {
        id: "nombre",
        validate: (val) => val.trim().length >= 3,
        msg: "Ingresa tu nombre completo (mínimo 3 caracteres)."
      },
      {
        id: "correo",
        validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
        msg: "Ingresa un correo electrónico válido (ejemplo: usuario@dominio.com)."
      },
      {
        id: "plato",
        validate: (val) => val !== "",
        msg: "Selecciona un plato del menú desplegable."
      },
      {
        id: "direccion",
        validate: (val) => val.trim().length >= 6,
        msg: "Ingresa una dirección de entrega detallada."
      }
    ];

    const errors = [];

    fields.forEach((field) => {
      const input = document.getElementById(field.id);
      const errorSpan = document.getElementById(`${field.id}-error`);
      const isValid = field.validate(input.value);

      if (!isValid) {
        input.setAttribute("aria-invalid", "true");
        errorSpan.textContent = `Error: ${field.msg}`;
        errors.push({ id: field.id, msg: field.msg });
      } else {
        input.removeAttribute("aria-invalid");
        errorSpan.textContent = "";
      }
    });

    if (errors.length > 0) {
      errors.forEach((err) => {
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${err.id}`;
        link.textContent = err.msg;
        link.addEventListener("click", (ev) => {
          ev.preventDefault();
          document.getElementById(err.id).focus();
        });
        li.appendChild(link);
        errorList.appendChild(li);
      });
      errorSummary.hidden = false;
      errorSummary.focus();
    } else {
      errorSummary.hidden = true;
      const nombreVal = document.getElementById("nombre").value.trim();
      const platoVal = document.getElementById("plato").value;
      successBox.textContent = `¡Pedido confirmado, ${nombreVal}! Tu orden de "${platoVal}" está en preparación.`;
      successBox.hidden = false;
      form.reset();
    }
  });
});