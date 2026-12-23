(() => {
  const id = "G-NF0K7R5Q2J";
  if (!id || location.hostname !== "queryable.dev") return;

  const key = "queryable-analytics";
  let choice;
  try {
    choice = localStorage.getItem(key);
  } catch {
    return;
  }

  function enable() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
  }

  const panel = document.createElement("aside");
  panel.setAttribute("aria-label", "Analytics preferences");
  panel.style.cssText = "background:#fff;color:#203044;padding:16px;text-align:center;font:15px/1.5 system-ui";
  document.body.append(panel);

  function button(label, action) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.cssText = "margin:4px;padding:6px 12px;background:white;color:#174575;border:1px solid;border-radius:6px;cursor:pointer";
    b.onclick = action;
    panel.append(b);
  }

  function save(value) {
    localStorage.setItem(key, value);
    if (choice === "yes" && value === "no") {
      window["ga-disable-" + id] = true;
      for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        document.cookie = name + "=; Max-Age=0; Path=/; Domain=queryable.dev";
      }
      location.reload();
      return;
    }
    if (choice !== "yes" && value === "yes") enable();
    choice = value;
    settings();
  }

  function settings() {
    panel.style.position = "static";
    panel.replaceChildren();
    button("Cookie settings", promptChoice);
  }

  function promptChoice() {
    panel.style.cssText += ";position:fixed;bottom:0;left:0;right:0;z-index:1100;box-shadow:0 -2px 14px #0002";
    panel.textContent = "With your permission, we use Google Analytics cookies to understand how visitors use this site. Change your choice anytime in Cookie settings. ";
    button("Decline", () => save("no"));
    button("Accept", () => save("yes"));
  }

  if (choice === "yes") enable();
  if (choice) settings();
  else promptChoice();
})();
