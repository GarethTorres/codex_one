const seasons = ["Spring", "Summer", "Autumn", "Winter"];
const finalWinter = 8;

const initialState = {
  year: 1,
  seasonIndex: 0,
  food: 8,
  farmers: 4,
  soldiers: 1,
  actionUsed: false,
  gameOver: false,
  won: false,
  log: [
    "Year 1 begins. Four farmers work the fields while one soldier keeps watch.",
  ],
};

let state = structuredClone(initialState);

const elements = {
  season: document.querySelector("#season"),
  year: document.querySelector("#year"),
  food: document.querySelector("#food"),
  farmers: document.querySelector("#farmers"),
  soldiers: document.querySelector("#soldiers"),
  farmerDots: document.querySelector("#farmer-dots"),
  soldierDots: document.querySelector("#soldier-dots"),
  actionNote: document.querySelector("#action-note"),
  trainButton: document.querySelector("#train-button"),
  farmButton: document.querySelector("#farm-button"),
  advanceButton: document.querySelector("#advance-button"),
  forecastHarvest: document.querySelector("#forecast-harvest"),
  forecastRations: document.querySelector("#forecast-rations"),
  forecastThreat: document.querySelector("#forecast-threat"),
  forecastFood: document.querySelector("#forecast-food"),
  log: document.querySelector("#log"),
  ending: document.querySelector("#ending"),
  endingKicker: document.querySelector("#ending-kicker"),
  endingTitle: document.querySelector("#ending-title"),
  endingCopy: document.querySelector("#ending-copy"),
  restartButton: document.querySelector("#restart-button"),
};

function currentSeason() {
  return seasons[state.seasonIndex];
}

function isWinter() {
  return currentSeason() === "Winter";
}

function harvestForSeason() {
  return isWinter() ? 0 : state.farmers * 2;
}

function rationCostForSeason() {
  return state.soldiers * (isWinter() ? 2 : 1);
}

function raidThreatForSeason() {
  return isWinter() ? state.year : 0;
}

function projectedFood() {
  return state.food + harvestForSeason() - rationCostForSeason();
}

function renderDots(target, count, className) {
  target.innerHTML = "";

  for (let index = 0; index < count; index += 1) {
    const dot = document.createElement("span");
    dot.className = `dot ${className}`;
    target.appendChild(dot);
  }
}

function renderLog() {
  elements.log.innerHTML = "";

  state.log
    .slice(-5)
    .reverse()
    .forEach((entry) => {
      const item = document.createElement("li");
      item.textContent = entry;
      elements.log.appendChild(item);
    });
}

function renderForecast() {
  const harvest = harvestForSeason();
  const rations = rationCostForSeason();
  const threat = raidThreatForSeason();
  const food = projectedFood();

  elements.forecastHarvest.textContent = `+${harvest}`;
  elements.forecastRations.textContent = `−${rations}`;
  elements.forecastThreat.textContent = threat ? `${threat} soldiers needed` : "—";
  elements.forecastFood.textContent = `${food}`;
  elements.forecastFood.classList.toggle("danger", food < 0);
}

function renderEnding() {
  elements.ending.classList.toggle("hidden", !state.gameOver);

  if (!state.gameOver) {
    return;
  }

  if (state.won) {
    elements.endingKicker.textContent = "Kingdom secured";
    elements.endingTitle.textContent = "You survived eight winters.";
    elements.endingCopy.textContent =
      "The granaries hold, the walls stand, and Tiny Kingdom lives on.";
  } else {
    elements.endingKicker.textContent = "Kingdom fallen";
    elements.endingTitle.textContent = "The realm could not endure.";
    elements.endingCopy.textContent =
      "Try building your food reserve early, then growing the garrison before winter.";
  }
}

function render() {
  elements.season.textContent = currentSeason();
  elements.year.textContent = `Year ${state.year}`;
  elements.food.textContent = state.food;
  elements.farmers.textContent = state.farmers;
  elements.soldiers.textContent = state.soldiers;
  elements.actionNote.textContent = state.actionUsed
    ? "Reassignment used this season"
    : "1 reassignment available";

  renderDots(elements.farmerDots, state.farmers, "farmer");
  renderDots(elements.soldierDots, state.soldiers, "soldier");
  renderForecast();
  renderLog();
  renderEnding();

  const controlsLocked = state.gameOver;
  elements.trainButton.disabled =
    controlsLocked || state.actionUsed || state.farmers <= 1;
  elements.farmButton.disabled =
    controlsLocked || state.actionUsed || state.soldiers <= 0;
  elements.advanceButton.disabled = controlsLocked;
}

function addLog(entry) {
  state.log.push(entry);
}

function trainSoldier() {
  if (state.actionUsed || state.farmers <= 1 || state.gameOver) {
    return;
  }

  state.farmers -= 1;
  state.soldiers += 1;
  state.actionUsed = true;
  addLog(`A farmer trains for war. The garrison grows to ${state.soldiers}.`);
  render();
}

function returnToFarm() {
  if (state.actionUsed || state.soldiers <= 0 || state.gameOver) {
    return;
  }

  state.soldiers -= 1;
  state.farmers += 1;
  state.actionUsed = true;
  addLog(`A soldier returns to the fields. Farmers now number ${state.farmers}.`);
  render();
}

function resolveSeason() {
  const season = currentSeason();
  const harvest = harvestForSeason();
  const rations = rationCostForSeason();

  state.food += harvest;
  state.food -= rations;

  if (harvest > 0) {
    addLog(`${season}: the fields yield ${harvest} food.`);
  } else {
    addLog("Winter: the fields lie still.");
  }

  if (rations > 0) {
    addLog(`The soldiers consume ${rations} food.`);
  }

  if (state.food < 0) {
    state.gameOver = true;
    addLog("The stores run dry. The garrison starves.");
    return;
  }

  if (season === "Winter") {
    resolveWinterRaid();
  }
}

function resolveWinterRaid() {
  const threat = raidThreatForSeason();

  if (state.soldiers >= threat) {
    addLog(`Winter raid repelled. ${state.soldiers} soldiers hold the line.`);
    return;
  }

  const deficit = threat - state.soldiers;
  const lostFarmers = Math.min(deficit, state.farmers);
  const stolenFood = Math.min(state.food, deficit * 2);

  state.farmers -= lostFarmers;
  state.food -= stolenFood;

  addLog(
    `Raiders break through: ${lostFarmers} farmer${lostFarmers === 1 ? "" : "s"} lost, ${stolenFood} food stolen.`,
  );

  if (state.farmers <= 0) {
    state.gameOver = true;
    addLog("With no farmers left, the kingdom cannot recover.");
  }
}

function advanceCalendar() {
  if (state.seasonIndex < seasons.length - 1) {
    state.seasonIndex += 1;
    state.actionUsed = false;
    return;
  }

  if (state.year === finalWinter && !state.gameOver) {
    state.gameOver = true;
    state.won = true;
    return;
  }

  state.year += 1;
  state.seasonIndex = 0;
  state.actionUsed = false;
  state.farmers += 1;
  addLog(`Spring returns. One new settler joins the farms.`);
}

function advanceSeason() {
  if (state.gameOver) {
    return;
  }

  resolveSeason();

  if (!state.gameOver) {
    advanceCalendar();
  }

  render();
}

function restartGame() {
  state = structuredClone(initialState);
  render();
}

elements.trainButton.addEventListener("click", trainSoldier);
elements.farmButton.addEventListener("click", returnToFarm);
elements.advanceButton.addEventListener("click", advanceSeason);
elements.restartButton.addEventListener("click", restartGame);

window.addEventListener("keydown", (event) => {
  if (state.gameOver) {
    if (event.key.toLowerCase() === "r") {
      restartGame();
    }
    return;
  }

  if (event.key.toLowerCase() === "t") {
    trainSoldier();
  }

  if (event.key.toLowerCase() === "f") {
    returnToFarm();
  }

  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    advanceSeason();
  }
});

render();
