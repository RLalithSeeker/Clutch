// popup.js

const PERSONA_TEMPLATES = {
  "Tough Love": [
    "Stop messing around. Your '{title}' is due in {time}. Get it done.",
    "I don't care if you're tired. {time} left for '{title}'. Get to work.",
    "Excuses don't meet deadlines. You have {time} for '{title}'."
  ],
  "Cheerleader": [
    "You're going to crush '{title}'! Only {time} to go, you got this! 🌟",
    "I believe in you! Take a deep breath and tackle '{title}'. We have {time}!",
    "You're so close! Just {time} left on '{title}'. Let's go!"
  ],
  "Chill Friend": [
    "Yo, '{title}' is creeping up in {time}. Just knock out the first part so you can chill later.",
    "Don't stress, but '{title}' is due in {time}. Maybe start looking at it?",
    "Hey... {time} until '{title}'. Let's just get it over with, yeah?"
  ],
  "Helpful Assistant": [
    "Reminder: '{title}' is due in {time}. Time to focus.",
    "Your deadline for '{title}' is approaching in {time}. Please prioritize this.",
    "Action required: '{title}' is due in {time}."
  ]
};

function getLocalMotivation(persona, title, timeStr) {
  const templates = PERSONA_TEMPLATES[persona] || PERSONA_TEMPLATES["Helpful Assistant"];
  const template = templates[Math.floor(Math.random() * templates.length)];
  return template.replace('{title}', title).replace('{time}', timeStr);
}

function formatTimeRemaining(deadlineStr) {
  const deadline = new Date(deadlineStr).getTime();
  const now = Date.now();
  const diff = deadline - now;

  if (diff < 0) return "Overdue!";

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `Due in ${days} day${days > 1 ? 's' : ''}`;
  }
  if (hours > 0) {
    return `Due in ${hours}h ${mins}m`;
  }
  return `Due in ${mins}m!`;
}

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(["tasks", "profile"], (result) => {
    const tasks = result.tasks || [];
    const profile = result.profile || {};
    
    // Filter out completed tasks and sort by deadline
    const pendingTasks = tasks.filter(t => t.progress < 1).sort((a, b) => {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });

    const contentDiv = document.getElementById('content');

    if (pendingTasks.length === 0) {
      contentDiv.innerHTML = `<div class="empty-state">No upcoming tasks! 🎉 Enjoy your free time.</div>`;
      return;
    }

    const nextTask = pendingTasks[0];
    
    contentDiv.innerHTML = `
      <div class="task-card">
        <div class="task-title">${nextTask.title}</div>
        <div class="task-time">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          ${formatTimeRemaining(nextTask.deadline)}
        </div>
        
        <button id="help-btn" class="help-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
          Help Me Start
        </button>
        
        <div id="draft-container" class="draft-container">
          <div id="draft-content" class="draft-content">Generating...</div>
          <button id="copy-btn" class="copy-btn">Copy to Clipboard</button>
        </div>
      </div>
      <div class="motivation" id="motivation-text">Loading encouragement...</div>
    `;

    // Use highly personalized local templates instead of wasting API calls
    const persona = profile.persona || 'Helpful Assistant';
    const motivationMessage = getLocalMotivation(persona, nextTask.title, formatTimeRemaining(nextTask.deadline));
    document.getElementById('motivation-text').innerText = `"${motivationMessage}"`;

    // Handle Help Button Click
    const helpBtn = document.getElementById('help-btn');
    const draftContainer = document.getElementById('draft-container');
    const draftContent = document.getElementById('draft-content');
    const copyBtn = document.getElementById('copy-btn');

    helpBtn.addEventListener('click', () => {
      helpBtn.disabled = true;
      helpBtn.innerText = "Generating draft...";
      draftContainer.style.display = "block";
      
      fetch('http://localhost:3000/api/draftDeliverable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: nextTask.title,
          notes: nextTask.notes,
          deadline: nextTask.deadline
        })
      })
      .then(res => res.json())
      .then(data => {
        draftContent.innerText = data.result;
        helpBtn.style.display = 'none';
      })
      .catch(err => {
        draftContent.innerText = "Failed to generate draft. Please check your dashboard server.";
        helpBtn.disabled = false;
        helpBtn.innerText = "Try Again";
      });
    });

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(draftContent.innerText).then(() => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = "Copied!";
        setTimeout(() => copyBtn.innerText = originalText, 2000);
      });
    });
  });
});
