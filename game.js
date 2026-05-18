const seasons = ["Spring", "Summer", "Autumn", "Winter"];
const finalWinter = 8;

const initialState = {
  year: 1,
  seasonIndex: 0,
  food: 8,
  farmers: 4,
  soldiers: 1,
  coins: 0,
  knights: 0,
  doctors: 0,
  princess: 0, // 0 or 1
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
  coins: document.querySelector("#coins"),
  knights: document.querySelector("#knights"),
  doctors: document.querySelector("#doctors"),
  princess: document.querySelector("#princess"),
  farmerDots: document.querySelector("#farmer-dots"),
  soldierDots: document.querySelector("#soldier-dots"),
  actionNote: document.querySelector("#action-note"),
  trainButton: document.querySelector("#train-button"),
  farmButton: document.querySelector("#farm-button"),
  advanceButton: document.querySelector("#advance-button"),
  sellButton: document.querySelector("#sell-button"),
  buyKnightButton: document.querySelector("#buy-knight-button"),
  hireDoctorButton: document.querySelector("#hire-doctor-button"),
  buyPrincessButton: document.querySelector("#buy-princess-button"),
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
  // Soldiers and knights consume rations; knights cost equivalent of 2 soldiers in defense but consume like soldiers.
  const consumerCount = state.soldiers + state.knights;
  return consumerCount * (isWinter() ? 2 : 1);
}

function raidThreatForSeason() {
  // Princess reduces the threat by 1 (if present).
  return isWinter() ? Math.max(0, state.year - state.princess) : 0;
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
  elements.coins.textContent = state.coins;
  elements.knights.textContent = state.knights;
  elements.doctors.textContent = state.doctors;
  elements.princess.textContent = state.princess;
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

  elements.sellButton.disabled = controlsLocked || state.food < 2;
  elements.buyKnightButton.disabled = controlsLocked || state.coins < 5;
  elements.hireDoctorButton.disabled = controlsLocked || state.coins < 3;
  elements.buyPrincessButton.disabled = controlsLocked || state.coins < 10 || state.princess >= 1;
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

function sellGrain() {
  if (state.gameOver || state.food < 2) return;
  state.food -= 2;
  state.coins += 1;
  addLog(`Sold 2 grain for 1 coin. Coins: ${state.coins}.`);
  render();
}

function buyKnight() {
  const cost = 5;
  if (state.gameOver || state.coins < cost) return;
  state.coins -= cost;
  state.knights += 1;
  addLog(`A knight takes the oath. Knights: ${state.knights}.`);
  render();
}

function hireDoctor() {
  const cost = 3;
  if (state.gameOver || state.coins < cost) return;
  state.coins -= cost;
  state.doctors += 1;
  addLog(`A doctor arrives to tend the people. Doctors: ${state.doctors}.`);
  render();
}

function buyPrincess() {
  const cost = 10;
  if (state.gameOver || state.coins < cost || state.princess >= 1) return;
  state.coins -= cost;
  state.princess = 1;
  addLog(`The princess arrives; her presence comforts the realm.`);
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
    addLog(`The soldiers and knights consume ${rations} food.`);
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
  const defense = state.soldiers + state.knights * 2;

  if (defense >= threat) {
    const reward = Math.floor(threat / 2);
    if (reward > 0) {
      state.coins += reward;
      addLog(`Winter raid repelled. ${state.soldiers} soldiers and ${state.knights} knights hold the line. Earned ${reward} coins.`);
    } else {
      addLog(`Winter raid repelled. ${state.soldiers} soldiers and ${state.knights} knights hold the line.`);
    }
    return;
  }

  const deficit = threat - defense;
  let lostFarmers = Math.min(deficit, state.farmers);
  const savedByDoctors = Math.min(state.doctors, lostFarmers);
  lostFarmers -= savedByDoctors;
  const stolenFood = Math.min(state.food, deficit * 2);

  if (savedByDoctors > 0) {
    addLog(`${savedByDoctors} doctor${savedByDoctors === 1 ? "" : "s"} saved ${savedByDoctors} farmer${savedByDoctors === 1 ? "" : "s"}.`);
  }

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
elements.sellButton.addEventListener("click", sellGrain);
elements.buyKnightButton.addEventListener("click", buyKnight);
elements.hireDoctorButton.addEventListener("click", hireDoctor);
elements.buyPrincessButton.addEventListener("click", buyPrincess);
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

  if (event.key.toLowerCase() === "s") {
    sellGrain();
  }

  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    advanceSeason();
  }
});

render();