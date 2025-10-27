console.log('[FUD SW] Service worker active ✅');

const DEFAULT_MODEL = "gpt-4o-mini";

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log('[FUD SW] onMessage:', msg);

  if (msg.type !== 'analyze_chunk') return;

  const { text, contextUrl } = msg.payload;

chrome.storage.sync.get(["apiKey", "backendUrl", "model"], async (items) => {
  try {
    const model = (items.model || "").trim(); // may be ""

    if (!items.backendUrl && !items.apiKey) {
      console.warn('[FUD SW] No API key or backend configured');
      sendResponse({ ok: false, error: 'No API key or backend' });
      return;
    }

    const prompt = [
      { role: 'system', content: 'Detecta FUD y pseudociencia. Responde JSON válido.' },
      { role: 'user', content: text }
    ];

    /*
    // ✅ Build request payload WITHOUT "model" if empty
    const bodyPayload = { messages: prompt };
    if (model) {
      bodyPayload.model = model; // Only include when provided ✅
    }
    */
    
    // ✅ Build body depending on model existence
let bodyPayload;
if (model) {
  console.log('[FUD SW] Chat Completions mode');
  bodyPayload = {
    model,
    messages: prompt
  };
} else {
  console.log('[FUD SW] Text Completions mode');
  const joined = prompt.map(p => p.content).join("\n\n");
  bodyPayload = {
    prompt: joined,
    max_tokens: 600
  };
}

    

    let data;
    if (items.backendUrl) {
      console.log('[FUD SW] Calling backend:', items.backendUrl,
                  model ? `(model=${model})` : '(model omitted)');
      const r = await fetch(items.backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });
      data = await r.json();
    } else {
      console.log('[FUD SW] Calling OpenAI API...',
                  model ? `(model=${model})` : '(model omitted)');
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${items.apiKey}`
        },
        body: JSON.stringify(bodyPayload)
      });
      data = await r.json();
    }

    const content = data?.choices?.[0]?.message?.content || '{}';
    const parsed = safeParse(content);

    chrome.tabs.sendMessage(sender.tab.id, {
      type: 'analysis_result',
      payload: parsed
    });

    sendResponse({ ok: true });

  } catch (e) {
    console.error('[FUD SW] ERROR', e);
    sendResponse({ ok: false, error: e.message });
  }
});


  return true;
});

function safeParse(s) {
  try { return JSON.parse(s); } catch { return { overall_warning: "none" }; }
}


