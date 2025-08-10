const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amount = document.getElementById("amount");
const result = document.getElementById("result");
const fromFlag = document.getElementById("fromFlag");
const toFlag = document.getElementById("toFlag");
const swapBtn = document.getElementById("swapBtn");
const lastUpdated = document.getElementById("lastUpdated");
const themeBtn = document.getElementById("themeBtn");

const apiURL = "https://api.exchangerate-api.com/v4/latest/";
let chartInstance;

async function populateCurrencies() {
  try {
    const res = await fetch(apiURL + "USD");
    const data = await res.json();
    localStorage.setItem("ratesData", JSON.stringify(data));
    localStorage.setItem("lastUpdated", new Date().toLocaleString());

    const currencies = Object.keys(data.rates);
    currencies.forEach(currency => {
      fromCurrency.innerHTML += `<option value="${currency}">${currency}</option>`;
      toCurrency.innerHTML += `<option value="${currency}">${currency}</option>`;
    });

    fromCurrency.value = "USD";
    toCurrency.value = "INR";

    updateFlags();
    convertCurrency();
    showLastUpdated();
  } catch (error) {
    loadOfflineData();
  }
}

function loadOfflineData() {
  const storedData = localStorage.getItem("ratesData");
  if (storedData) {
    const data = JSON.parse(storedData);
    const currencies = Object.keys(data.rates);
    currencies.forEach(currency => {
      fromCurrency.innerHTML += `<option value="${currency}">${currency}</option>`;
      toCurrency.innerHTML += `<option value="${currency}">${currency}</option>`;
    });
    fromCurrency.value = "USD";
    toCurrency.value = "INR";
    updateFlags();
    convertCurrency();
    showLastUpdated();
    alert("⚠ Offline mode: Using last saved rates");
  } else {
    result.innerHTML = "No internet & no saved data.";
  }
}

async function convertCurrency() {
  const from = fromCurrency.value;
  const to = toCurrency.value;
  const amt = amount.value;

  if (amt === "" || amt <= 0) {
    result.innerHTML = "Please enter a valid amount.";
    return;
  }

  try {
    const res = await fetch(apiURL + from);
    const data = await res.json();
    localStorage.setItem("ratesData", JSON.stringify(data));
    localStorage.setItem("lastUpdated", new Date().toLocaleString());
    const rate = data.rates[to];
    const converted = (amt * rate).toFixed(2);
    result.innerHTML = `${amt} ${from} = ${converted} ${to}`;
    showLastUpdated();
    fetchHistory(from, to);
  } catch {
    loadOfflineData();
  }
}

function updateFlags() {
  fromFlag.src = `https://flagsapi.com/${fromCurrency.value.slice(0, 2)}/flat/64.png`;
  toFlag.src = `https://flagsapi.com/${toCurrency.value.slice(0, 2)}/flat/64.png`;
}

function showLastUpdated() {
  const savedTime = localStorage.getItem("lastUpdated");
  if (savedTime) {
    lastUpdated.textContent = `Last updated: ${savedTime}`;
  }
}

// Historical Graph
async function fetchHistory(base, target) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 7);
  
  const formatDate = (date) => date.toISOString().split("T")[0];
  const historyURL = `https://api.exchangerate.host/timeseries?start_date=${formatDate(startDate)}&end_date=${formatDate(endDate)}&base=${base}&symbols=${target}`;

  const res = await fetch(historyURL);
  const data = await res.json();

  const labels = Object.keys(data.rates);
  const values = labels.map(date => data.rates[date][target]);

  renderChart(labels, values, base, target);
}

function renderChart(labels, values, base, target) {
  const ctx = document.getElementById("historyChart").getContext("2d");

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: `${base} to ${target} (last 7 days)`,
        data: values,
        borderColor: "#4facfe",
        backgroundColor: "rgba(79, 172, 254, 0.2)",
        fill: true,
        tension: 0.3
      }]
    }
  });
}

// Dark Mode Toggle
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

fromCurrency.addEventListener("change", () => {
  updateFlags();
  convertCurrency();
});
toCurrency.addEventListener("change", () => {
  updateFlags();
  convertCurrency();
});
amount.addEventListener("input", convertCurrency);
swapBtn.addEventListener("click", () => {
  [fromCurrency.value, toCurrency.value] = [toCurrency.value, fromCurrency.value];
  updateFlags();
  convertCurrency();
});

populateCurrencies();
