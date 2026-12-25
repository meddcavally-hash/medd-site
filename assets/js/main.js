// MEDD — site vitrine
// Script volontairement minimal : menu mobile + lightbox pour les images des actualités.
// Aucune dépendance externe, aucun appel réseau.

document.addEventListener("DOMContentLoaded", function () {
  // ---------- Apparition douce des blocs au défilement ----------
  // Sans IntersectionObserver ou si l'utilisateur préfère moins d'animations,
  // tout reste affiché normalement.
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    var selector = "main h2, main .card, main .doc-card, main .org-card, main .callout, " +
      "main .argument-card, main .two-col > *, main .contact-item, main .news-card";
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add("is-visible");
          io.unobserve(el);
          // Une fois apparu, on retire les classes pour que les effets
          // d'appui et de survol fonctionnent normalement
          setTimeout(function () {
            el.classList.remove("reveal", "is-visible");
          }, 1600);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -8% 0px" });
    var count = 0;
    var prepare = function () {
      document.querySelectorAll(selector).forEach(function (el) {
        if (el.hasAttribute("data-reveal")) return;
        el.setAttribute("data-reveal", "");
        el.classList.add("reveal");
        // Léger décalage entre éléments voisins (max. 3 pas)
        el.style.setProperty("--reveal-delay", ((count++ % 4) * 0.15) + "s");
        io.observe(el);
      });
    };
    document.documentElement.classList.add("js");
    prepare();
    // Les actualités sont ajoutées après le chargement de la page
    var main = document.getElementById("main");
    if (main && "MutationObserver" in window) {
      new MutationObserver(prepare).observe(main, { childList: true, subtree: true });
    }
  }

  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Ferme le menu mobile si on clique un lien (navigation vers une autre page)
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------- Lightbox : agrandissement des images des cartes actualités ----------
  // Délégation d'événement : fonctionne aussi pour les cartes affichées après le
  // chargement de la page (actualités lues depuis content/actualites.json).
  // La fenêtre d'agrandissement n'est créée qu'au premier clic sur une image.
  var overlay = null;
  var lightboxImg = null;

  function closeLightbox() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    lightboxImg.src = "";
  }

  function openLightbox(img) {
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "lightbox-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", "Image agrandie");
      overlay.innerHTML =
        '<button type="button" class="lightbox-close" aria-label="Fermer">&times;</button>' +
        '<img class="lightbox-img" src="" alt="">';
      document.body.appendChild(overlay);
      lightboxImg = overlay.querySelector(".lightbox-img");
      // Un clic n'importe où sur la fenêtre (y compris le bouton ×) la ferme
      overlay.addEventListener("click", closeLightbox);
    }
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    overlay.classList.add("is-open");
  }

  document.addEventListener("click", function (e) {
    var img = e.target.closest ? e.target.closest(".news-card img") : null;
    if (img) openLightbox(img);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });
});
