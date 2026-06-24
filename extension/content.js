// content.js
console.log("Life Saver extension loaded on Dashboard!");

function syncProfile() {
  try {
    const pStr = localStorage.getItem('clutch_profile_v1');
    if (pStr) {
      chrome.runtime.sendMessage({ type: "PROFILE_UPDATED", profile: JSON.parse(pStr) });
    }
  } catch(e) {}
}

window.addEventListener("clutch_tasks_updated", (event) => {
  const tasks = event.detail;
  syncProfile();
  chrome.runtime.sendMessage({ type: "TASKS_UPDATED", tasks: tasks });
});

window.addEventListener("clutch_profile_updated", (event) => {
  const profile = event.detail;
  chrome.runtime.sendMessage({ type: "PROFILE_UPDATED", profile: profile });
});

syncProfile();

// --- Focus Nudge Logic ---
const badSites = ['youtube.com', 'reddit.com', 'twitter.com', 'instagram.com'];
if (badSites.some(site => window.location.hostname.includes(site))) {
  // We are on a distracting site! Check if there's an urgent deadline.
  chrome.storage.local.get(["tasks"], (result) => {
    const tasks = result.tasks || [];
    const now = Date.now();
    const urgentTasks = tasks.filter(t => {
      if (t.progress >= 1) return false;
      const tTime = new Date(t.deadline).getTime();
      const diff = tTime - now;
      return diff > 0 && diff < (2 * 60 * 60 * 1000); // within 2 hours
    });

    if (urgentTasks.length > 0) {
      const task = urgentTasks[0];
      const banner = document.createElement('div');
      banner.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; background: #ef4444; color: white;
        padding: 12px; text-align: center; z-index: 999999; font-family: sans-serif;
        font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      `;
      banner.innerHTML = `⚠️ Hey! "${task.title}" is due very soon. Are you sure you want to be here? 
        <button id="ls-close-banner" style="margin-left: 15px; padding: 4px 10px; background: white; color: #ef4444; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Close</button>`;
      
      document.body.appendChild(banner);
      document.getElementById('ls-close-banner').addEventListener('click', () => {
        banner.remove();
      });
    }
  });
}
