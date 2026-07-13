// Popup script for YouTube Shorts Blocker

const toggle = document.getElementById('toggleBlocker');
const statusEl = document.getElementById('status');

// Load saved state
chrome.storage.sync.get(['shortsBlockerEnabled'], (result) => {
  const isEnabled = result.shortsBlockerEnabled !== false; // Default to true
  toggle.checked = isEnabled;
  updateStatus(isEnabled);
});

// Handle toggle change
toggle.addEventListener('change', async () => {
  const isEnabled = toggle.checked;
  
  // Save state
  chrome.storage.sync.set({ shortsBlockerEnabled: isEnabled });
  
  // Update UI
  updateStatus(isEnabled);
  
  // Send message to content script in active tab
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url && tab.url.includes('youtube.com')) {
      chrome.tabs.sendMessage(tab.id, { action: 'toggle', enabled: isEnabled });
    }
  } catch (error) {
    console.log('Could not send message to tab:', error);
  }
});

function updateStatus(isEnabled) {
  if (isEnabled) {
    statusEl.textContent = 'Shorts are being blocked';
    statusEl.className = 'status enabled';
  } else {
    statusEl.textContent = 'Shorts blocker is disabled';
    statusEl.className = 'status disabled';
  }
}
