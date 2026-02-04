const esp32Url = "http://ESP32_IP/data";
const camUrl = "http://ESP32_CAM_IP/capture";

let lastData = {};

function classifyTaste(ph, tds, cond) {
  if (ph < 400) return "Sour";
  if (tds > 600) return "Sweet";
  if (cond > 500) return "Salty";
  return "Bitter";
}

function detectAdulteration(ph, tds) {
  return (tds > 900 || ph > 800) ? "Impure" : "Pure";
}

function fetchData() {
  fetch(esp32Url)
    .then(res => res.json())
    .then(data => {
      lastData = data;

      ph.innerText = data.ph;
      tds.innerText = data.tds;
      cond.innerText = data.cond;

      phBar.value = data.ph;
      tdsBar.value = data.tds;
      condBar.value = data.cond;

      let taste = classifyTaste(data.ph, data.tds, data.cond);
      let purity = detectAdulteration(data.ph, data.tds);

      document.getElementById("taste").innerText = taste;
      document.getElementById("purity").innerText = purity;

      let status = document.getElementById("statusText");
      if (purity === "Pure") {
        status.innerText = "Sample is safe";
        status.style.background = "#dcfce7";
      } else {
        status.innerText = "Adulterated sample detected";
        status.style.background = "#fee2e2";
      }
    });
}

function captureSample() {
  if (!lastData.ph) return;

  let time = new Date().toLocaleTimeString();
  let taste = classifyTaste(lastData.ph, lastData.tds, lastData.cond);
  let purity = detectAdulteration(lastData.ph, lastData.tds);

  document.getElementById("captureStatus").innerText =
    "Sample captured at " + time;

  addToHistory(time, lastData, taste, purity, camUrl);
}

function addToHistory(time, data, taste, purity, imgUrl) {
  let table = document.getElementById("historyTable");
  let row = table.insertRow(0);

  row.insertCell(0).innerText = time;
  row.insertCell(1).innerText = data.ph;
  row.insertCell(2).innerText = data.tds;
  row.insertCell(3).innerText = data.cond;
  row.insertCell(4).innerText = taste;
  row.insertCell(5).innerText = purity;

  let img = document.createElement("img");
  img.src = imgUrl;
  row.insertCell(6).appendChild(img);
}

setInterval(fetchData, 2000);
