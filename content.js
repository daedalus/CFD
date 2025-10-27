(function() {
  console.log('[FUD Content] Loaded');

  function extract() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n, txt = "";
    while (n = w.nextNode()) {
      let t = n.nodeValue.trim();
      if (!t) continue;
      txt += t + " ";
      if (txt.length > 20000) break;
    }
    return txt.trim();
  }

  function analyzePage() {
    console.log('[FUD Content] Analyzing...');
    const t = extract();
    if (!t) return;
    chrome.runtime.sendMessage({ type: 'analyze_chunk', payload: { text: t, contextUrl: location.href }});
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'analysis_result') render(msg.payload);
  });

  function render(r) {
    const id = "fud-badge";
    document.getElementById(id)?.remove();

    const lvl = r.overall_warning || "none";
    const c = lvl === "high" ? "#b22222" :
              lvl === "medium" ? "#e67e22" :
              lvl === "low" ? "#f1c40f" : "#2ecc71";

    const el = document.createElement('div');
    el.id = id;
    el.textContent = "FUD: " + lvl.toUpperCase();
    el.style.cssText = `
      position:fixed;top:12px;right:12px;z-index:999999;
      padding:6px 10px;border-radius:8px;background:${c};
      color:white;font-size:12px;font-family:Arial;
    `;
    document.body.appendChild(el);
  }

  window.__fud_analyzePage = analyzePage;
  window.addEventListener("message", e => {
    if (e.data?.type === "triggerFudAnalysis") analyzePage();
  });

  window.addEventListener("load", () => setTimeout(analyzePage, 1200));
})();


