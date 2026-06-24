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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "PROFILE_UPDATED") {
    chrome.storage.local.set({ profile: message.profile });
  }
  if (message.type === "TASKS_UPDATED") {
    const tasks = message.tasks;
    
    chrome.storage.local.set({ tasks: tasks });
    chrome.alarms.clearAll();

    const now = Date.now();
    tasks.forEach(task => {
      if (task.progress >= 1) return;

      const deadlineTime = new Date(task.deadline).getTime();
      const timeRemaining = deadlineTime - now;

      if (timeRemaining > 0) {
        const alarmTime2Hours = deadlineTime - (2 * 60 * 60 * 1000);
        if (alarmTime2Hours > now) {
          chrome.alarms.create(`alarm_2h_${task.id}`, { when: alarmTime2Hours });
        }

        const alarmTime15Mins = deadlineTime - (15 * 60 * 1000);
        if (alarmTime15Mins > now) {
          chrome.alarms.create(`alarm_15m_${task.id}`, { when: alarmTime15Mins });
        }
      }
    });
  }
});

chrome.alarms.onAlarm.addListener((alarm) => {
  const taskId = alarm.name.split('_').pop();
  
  chrome.storage.local.get(["tasks", "profile"], (result) => {
    const tasks = result.tasks || [];
    const profile = result.profile || {};
    const task = tasks.find(t => t.id === taskId);
    
    if (task && task.progress < 1) {
      let timeStr = alarm.name.includes("2h") ? "2 hours" : "15 minutes";
      
      const persona = profile.persona || 'Helpful Assistant';
      const motivationMessage = getLocalMotivation(persona, task.title, timeStr);
      
      chrome.notifications.create(`notif_${task.id}_${Date.now()}`, {
        type: "basic",
        iconUrl: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iI2Y1NjU2NSIvPjwvc3ZnPg==",
        title: `Deadline: ${task.title}`,
        message: motivationMessage,
        priority: 2
      });
    }
  });
});
