// YouTube Shorts Blocker - Content Script

let isEnabled = true;

// Load saved state
chrome.storage.sync.get(['shortsBlockerEnabled'], (result) => {
  isEnabled = result.shortsBlockerEnabled !== false; // Default to true
  if (isEnabled) {
    enableBlocker();
  }
});

// Listen for toggle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggle') {
    isEnabled = request.enabled;
    if (isEnabled) {
      enableBlocker();
    } else {
      disableBlocker();
    }
    sendResponse({ success: true });
  }
  return true;
});

function enableBlocker() {
  document.documentElement.classList.add('shorts-blocker-enabled');
  hideShorts();
  redirectIfShortsPage();
}

function disableBlocker() {
  document.documentElement.classList.remove('shorts-blocker-enabled');
  // Remove hidden class from all elements
  document.querySelectorAll('.shorts-blocked-hidden').forEach(el => {
    el.classList.remove('shorts-blocked-hidden');
  });
}

function hideShorts() {
  if (!isEnabled) return;

  // Hide Shorts shelf on home page
  const shortsShelf = document.querySelectorAll('ytd-rich-shelf-renderer[is-shorts]');
  shortsShelf.forEach(shelf => {
    shelf.classList.add('shorts-blocked-hidden');
  });

  // Hide Shorts in the sidebar/navigation
  const sidebarShorts = document.querySelectorAll('ytd-guide-entry-renderer a[title="Shorts"]');
  sidebarShorts.forEach(link => {
    const entry = link.closest('ytd-guide-entry-renderer');
    if (entry) entry.classList.add('shorts-blocked-hidden');
  });

  // Hide mini sidebar Shorts
  const miniSidebarShorts = document.querySelectorAll('ytd-mini-guide-entry-renderer a[title="Shorts"]');
  miniSidebarShorts.forEach(link => {
    const entry = link.closest('ytd-mini-guide-entry-renderer');
    if (entry) entry.classList.add('shorts-blocked-hidden');
  });

  // Hide Shorts tab on channel pages
  const channelTabs = document.querySelectorAll('yt-tab-shape[tab-title="Shorts"]');
  channelTabs.forEach(tab => {
    tab.classList.add('shorts-blocked-hidden');
  });

  // Hide Shorts in search results
  const searchShorts = document.querySelectorAll('ytd-reel-shelf-renderer');
  searchShorts.forEach(shelf => {
    shelf.classList.add('shorts-blocked-hidden');
  });

  // Hide individual Shorts video links
  const shortsLinks = document.querySelectorAll('a[href*="/shorts/"]');
  shortsLinks.forEach(link => {
    // Find the parent video container
    const videoContainer = link.closest('ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer');
    if (videoContainer) {
      videoContainer.classList.add('shorts-blocked-hidden');
    }
  });

  // Hide Shorts section on subscription page
  const subscriptionShorts = document.querySelectorAll('ytd-rich-section-renderer:has(a[href*="/shorts/"])');
  subscriptionShorts.forEach(section => {
    section.classList.add('shorts-blocked-hidden');
  });
}

function redirectIfShortsPage() {
  if (!isEnabled) return;
  
  // Check if we're on a Shorts page
  if (window.location.pathname.startsWith('/shorts/')) {
    // Extract video ID and redirect to regular video page
    const videoId = window.location.pathname.split('/shorts/')[1]?.split('?')[0];
    if (videoId) {
      window.location.replace(`https://www.youtube.com/watch?v=${videoId}`);
    } else {
      // If no video ID, redirect to home
      window.location.replace('https://www.youtube.com/');
    }
  }
}

// Run on initial load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (isEnabled) {
      hideShorts();
      redirectIfShortsPage();
    }
  });
} else {
  if (isEnabled) {
    hideShorts();
    redirectIfShortsPage();
  }
}

// Observe DOM changes to hide dynamically loaded Shorts
const observer = new MutationObserver((mutations) => {
  if (isEnabled) {
    hideShorts();
  }
});

// Start observing when body is available
function startObserver() {
  if (document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  } else {
    requestAnimationFrame(startObserver);
  }
}

startObserver();

// Handle navigation within YouTube (SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    if (isEnabled) {
      redirectIfShortsPage();
      hideShorts();
    }
  }
}).observe(document, { subtree: true, childList: true });

console.log('YouTube Shorts Blocker loaded');
