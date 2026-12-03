const timer = document.getElementById("timer");
const start = document.getElementById("start");
const counter = document.getElementById("counter");
const pause = document.getElementById("pause");
const reset = document.getElementById("reset");
const history = document.querySelector(".history");
const checkbox = document.getElementById("checkbox");
const sessionLabel = document.getElementById("sessionLabel");
const clearHistory = document.querySelector(".clearHistory");

let sessionHistory = JSON.parse(localStorage.getItem("sessionHistory")) || [];

function saveHistory() {
  localStorage.setItem("sessionHistory", JSON.stringify(sessionHistory));
}

let completedSessions =
  JSON.parse(localStorage.getItem("completedSessions")) || 0;

function saveCompletedSession() {
  localStorage.setItem("completedSessions", JSON.stringify(completedSessions));
}

const alarm = new Audio("audio.mp3");
start.disabled = false;
pause.disabled = true;
checkbox.checked = false;
let timerInterval = null;
let currentSession =
  JSON.parse(localStorage.getItem("currentSession")) || "work";

function saveCurrentSession() {
  localStorage.setItem("currentSession", JSON.stringify(currentSession));
}

let sessionDuration =
  currentSession === "work" ? 1500 : currentSession === "break" ? 300 : 600;

let savedTime = JSON.parse(localStorage.getItem("timeleft"));

let timeLeft = savedTime !== null ? savedTime : sessionDuration;

function savetimeLeft() {
  localStorage.setItem("timeleft", JSON.stringify(timeLeft));
}

function switchSession() {
  if (currentSession === "work") {
    if (completedSessions > 0 && completedSessions % 4 === 0) {
      currentSession = "longBreak";
    } else {
      currentSession = "break";
    }
  } else {
    currentSession = "work";
  }
  saveCurrentSession();
  sessionDuration =
    currentSession === "work" ? 1500 : currentSession === "break" ? 300 : 600;
  timeLeft = sessionDuration;
  savetimeLeft();
  updateSessionLabel();
  updatedTime();
}

function updateSessionLabel() {
  sessionLabel.textContent =
    currentSession === "work"
      ? "Work Session"
      : currentSession === "break"
        ? "Break Session"
        : "Long Break Session";
  checkbox.style.accentColor = currentSession === "work" ? "red": currentSession === "break" ? "green" : "blue";
}
updateSessionLabel();

function updatedTime() {
  const minutes = Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");
  const formattedTime = `${minutes}:${seconds}`;
  document.title = `${formattedTime} | Pomodoro Timer`;
  timer.textContent = formattedTime;
}
updatedTime();

function renderHistory() {
  history.innerHTML = "";
  sessionHistory.forEach((element) => {
    const div = document.createElement("div");
    const sessionName =
      element.session === "work"
        ? "Work Session"
        : element.session === "break"
          ? "Break Session"
          : "Long Break";
    div.innerHTML = `<p>${sessionName} : <span>${element.status}</span></p>`;
    history.appendChild(div);
  });
}
renderHistory();

function updateCounter() {
  counter.textContent = `Completed Work Sessions: ${completedSessions}`;
}
updateCounter();

function startTimer() {
  if (timerInterval === null && timeLeft > 0) {
    start.disabled = true;
    pause.disabled = false;
    timerInterval = setInterval(() => {
      timeLeft--;
      savetimeLeft();

      if (timeLeft === 0) {
        alarm.currentTime = 0;
        alarm.play();
        clearInterval(timerInterval);
        timerInterval = null;
        if (currentSession === "work") {
          completedSessions++;
          saveCompletedSession();
          updateCounter();
        }
        let pushedItem = {
          session: currentSession,
          status: "Completed",
          id: Date.now(),
        };
        sessionHistory.push(pushedItem);
        saveHistory();
        console.log(sessionHistory);
        renderHistory();

        switchSession();
        if (checkbox.checked) {
          startTimer();
        } else {
          start.disabled = false;
          pause.disabled = true;
        }
      }
      updatedTime();
    }, 1000);
  }
}

start.addEventListener("click", () => {
  startTimer();
});

pause.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  alarm.pause();
  alarm.currentTime = 0;
  start.disabled = false;
  pause.disabled = true;
});

reset.addEventListener("click", () => {
  clearInterval(timerInterval);
  alarm.pause();
  alarm.currentTime = 0;
  sessionDuration =
    currentSession === "work" ? 1500 : currentSession === "break" ? 300 : 600;
  timeLeft = sessionDuration;
  savetimeLeft();
  start.disabled = false;
  pause.disabled = true;
  updatedTime();
  timerInterval = null;
});
clearHistory.addEventListener("click", () => {
  const firm = confirm(
    "Are you sure you want to permanently delete your history",
  );
  if (firm === true) {
    sessionHistory.length = 0;
    saveHistory();
    renderHistory();
    console.log(sessionHistory);
    completedSessions = 0;
    updateCounter();
    saveCompletedSession();
    console.log(completedSessions);
  }
});
