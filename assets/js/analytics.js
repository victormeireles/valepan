/**
 * Google Analytics 4 (gtag) — ID: G-FRN2ZLQS62
 * Meta Pixel — PageView (base), Contact/Lead (WhatsApp), ViewContent (catálogo)
 *
 * Funil GA4: view_item_list (catálogo) → view_item (detalhes) → generate_lead (WhatsApp)
 */
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "G-FRN2ZLQS62");

(function initFunnelEvents() {
  function trackMeta(event, params) {
    if (typeof window.fbq !== "function") return;
    window.fbq("track", event, params || {});
  }

  function trackGa(event, params) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", event, params || {});
  }

  window.valepanTrackMeta = trackMeta;

  window.valepanTrackProductView = function (productName) {
    var name = productName || "Produto";
    trackMeta("ViewContent", {
      content_name: name,
      content_category: "produtos",
      content_type: "product",
    });
    trackGa("view_item", {
      item_name: name,
      item_category: "produtos",
      items: [{ item_name: name, item_category: "produtos" }],
    });
  };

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
    var name = contentName || "Catálogo";
    trackMeta("ViewContent", {
      content_name: name,
      content_category: "catalogo",
      content_type: "product_group",
    });
    trackGa("view_item_list", {
      item_list_name: name,
      item_list_id: "catalogo",
    });
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || typeof target.closest !== "function") return;

    var wa = target.closest('a[href*="wa.me"]');
    if (wa) {
      var name = whatsAppContentName(wa);
      var metaPayload = {
        content_name: name,
        content_category: "whatsapp",
      };
      trackMeta("Contact", metaPayload);
      trackMeta("Lead", metaPayload);
      trackGa("generate_lead", {
        method: "whatsapp",
        item_name: name,
      });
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
