document.addEventListener('DOMContentLoaded', () => {
  const apiKeyInput = document.getElementById('apiKey');
  const backendInput = document.getElementById('backendUrl');
  const modelInput = document.getElementById('modelInput');
  const saveBtn = document.getElementById('saveBtn');
  const analyzeBtn = document.getElementById('analyzeBtn');

  chrome.storage.sync.get(["apiKey", "backendUrl", "model"], (items) => {
    apiKeyInput.value = items.apiKey || '';
    backendInput.value = items.backendUrl || '';
    modelInput.value = items.model || '';
  });

  saveBtn.addEventListener('click', () => {
    const model = modelInput.value.trim() || '';
    chrome.storage.sync.set({
      apiKey: apiKeyInput.value.trim(),
      backendUrl: backendInput.value.trim(),
      model
    }, () => alert('Guardado ✔'));
  });

  analyzeBtn.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => window.postMessage({ type: 'triggerFudAnalysis' }, '*')
      });
    });
  });
});

