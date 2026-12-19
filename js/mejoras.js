/* =========================================================
   SEGUDAB — Mejoras generales (se carga en todas las páginas)
   ========================================================= */
(function () {
  "use strict";
  var WHATSAPP = "5491137286846";

  function iniciar() {
    // Año del pie de página
    document.querySelectorAll("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    // Línea roja de los títulos: centrada si el título está centrado
    document.querySelectorAll(".section-title").forEach(function (t) {
      if (getComputedStyle(t).textAlign === "center") t.classList.add("centrado");
    });

    // Botón flotante de WhatsApp
    var wa = document.createElement("a");
    wa.className = "wa-flotante";
    wa.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Hola Segudab, quisiera hacer una consulta.");
    wa.target = "_blank";
    wa.rel = "noopener noreferrer";
    wa.setAttribute("aria-label", "Escribinos por WhatsApp");
    wa.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.35-.2-3.57.93.96-3.48-.23-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44a9.38 9.38 0 0 1 9.44 9.45c0 5.2-4.24 9.44-9.45 9.44m8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.58 23.7l6.1-1.6a11.32 11.32 0 0 0 5.36 1.37h.01c6.27 0 11.37-5.1 11.37-11.37 0-3.04-1.18-5.9-3.33-8.05"/></svg>';
    document.body.appendChild(wa);

    // Aparición suave de tarjetas al desplazarse
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -40px 0px" });
      document.querySelectorAll(".card-category, .step-card, .service-card, .why-item, .testimonial-card, .stat-item, .payment-box")
        .forEach(function (el, i) { el.classList.add("revelar"); el.style.transitionDelay = (i % 4) * 0.06 + "s"; obs.observe(el); });
    }

    iniciarCarritoFlotante();
  }

  // Solo en el catálogo: botón flotante con el carrito (celular) y aviso al agregar
  function iniciarCarritoFlotante() {
    var contador = document.getElementById("cart-count");
    var totalEl = document.getElementById("cart-total");
    var panel = document.querySelector(".cart-panel");
    if (!contador || !panel) return;
    document.body.classList.add("pagina-catalogo");

    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = "carrito-flotante";
    boton.innerHTML = '<span><span class="cf-cant">0</span> Ver carrito</span><span class="cf-total">$0</span>';
    boton.addEventListener("click", function () { panel.scrollIntoView({ behavior: "smooth", block: "start" }); });
    document.body.appendChild(boton);

    var aviso = document.createElement("div");
    aviso.className = "aviso-agregado";
    aviso.setAttribute("role", "status");
    document.body.appendChild(aviso);
    var timer;

    var anterior = parseInt(contador.textContent, 10) || 0;
    function actualizar() {
      var n = parseInt(contador.textContent, 10) || 0;
      boton.querySelector(".cf-cant").textContent = n;
      boton.querySelector(".cf-total").textContent = totalEl ? totalEl.textContent : "";
      boton.classList.toggle("con-items", n > 0);
      if (n > anterior) {
        aviso.innerHTML = "✓ Agregado al carrito · <b>" + n + (n === 1 ? " producto" : " productos") + "</b>";
        aviso.classList.add("visible");
        clearTimeout(timer);
        timer = setTimeout(function () { aviso.classList.remove("visible"); }, 2200);
      }
      anterior = n;
    }
    new MutationObserver(actualizar).observe(contador, { childList: true, characterData: true, subtree: true });
    if (totalEl) new MutationObserver(actualizar).observe(totalEl, { childList: true, characterData: true, subtree: true });
    actualizar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
