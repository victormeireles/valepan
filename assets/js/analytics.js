/**
 * Google Analytics 4 (gtag) — ID: G-FRN2ZLQS62
 * Meta Pixel — eventos: PageView (base), Contact/Lead (WhatsApp), ViewContent (catálogo)
 */
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "G-FRN2ZLQS62");

(function initMetaEvents() {
  function trackMeta(event, params) {
    if (typeof window.fbq !== "function") return;
    window.fbq("track", event, params || {});
  }

  window.valepanTrackMeta = trackMeta;

  function whatsAppContentName(anchor) {
    var href = anchor.getAttribute("href") || "";
    try {
      var url = new URL(href, window.location.href);
      var text = url.searchParams.get("text") || "";
      var product = text.match(/orçamento para:\s*(.+?)\.?\s*$/i);
      if (product && product[1]) return product[1].trim();
      if (/parceria/i.test(text)) return "WhatsApp parceria distribuidor";
      if (/orçamento|or%C3%A7amento/i.test(text + href)) return "WhatsApp orçamento";
      if (/atendimento/i.test(text)) return "WhatsApp atendimento";
    } catch (e) {
      /* URL inválida */
    }
    var label = (anchor.getAttribute("aria-label") || anchor.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
    return label ? label.slice(0, 80) : "WhatsApp";
  }

  var catalogViewed = false;
  function trackCatalogView(contentName) {
    if (catalogViewed) return;
    catalogViewed = true;
    trackMeta("ViewContent", {
      content_name: contentName || "Catálogo",
      content_category: "catalogo",
      content_type: "product_group",
    });
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || typeof target.closest !== "function") return;

    var wa = target.closest('a[href*="wa.me"]');
    if (wa) {
      var name = whatsAppContentName(wa);
      var payload = {
        content_name: name,
        content_category: "whatsapp",
      };
      trackMeta("Contact", payload);
      trackMeta("Lead", payload);
      return;
    }

    var catalogLink = target.closest('a[href="#produtos"]');
    if (catalogLink) {
      trackCatalogView("Ver catálogo");
    }
  });

  function observeCatalog() {
    var section = document.getElementById("produtos");
    if (!section || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          trackCatalogView("Catálogo");
          io.disconnect();
        });
      },
      { root: null, rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    io.observe(section);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observeCatalog);
  } else {
    observeCatalog();
  }
})();
