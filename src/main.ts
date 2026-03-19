import "./style.css";
import { calendarData } from "./data/calendarData";
import { createCalendar } from "./calendar/createCalendar";

import { getSankalp } from "./sankalp/getSankalp";
import { vaarMap } from "./sankalp/maps";

const app = document.querySelector<HTMLDivElement>("#app")!;

let year = 2026;
let month = 2;

function render() {
  const days = createCalendar(year, month);

  const weekNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const today = new Date();

  const todayKey =
    today.getFullYear() +
    "-" +
    String(today.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(today.getDate()).padStart(2, "0");

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const tomorrowKey =
    tomorrow.getFullYear() +
    "-" +
    String(tomorrow.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(tomorrow.getDate()).padStart(2, "0");

  const todayNames = calendarData[todayKey] || [];
  const tomorrowNames = calendarData[tomorrowKey] || [];

  let html = `

<div class="today-card">

  <div class="today-top">
    <div>Today</div>
    <div>${today.toDateString()}</div>
  </div>

  <div class="today-main">

    <div>
      <div class="today-small">Tithi</div>
      <div class="today-big">
        ${todayNames.join(", ")}
      </div>
    </div>

    <div>
      <div class="today-small">Tomorrow</div>
      <div class="today-big">
        ${tomorrowNames.join(", ")}
      </div>
    </div>

  </div>

</div>


<div class="title">
  <button id="prevBtn">◀</button>
  ${monthNames[month]} ${year}
  <button id="nextBtn">▶</button>
</div>


<div class="header">
  ${weekNames.map((d) => `<div>${d}</div>`).join("")}
</div>

<div class="grid">
`;

  days.forEach((d) => {
    if (d === null) {
      html += `<div></div>`;
    } else {
      const key =
        year +
        "-" +
        String(month + 1).padStart(2, "0") +
        "-" +
        String(d).padStart(2, "0");

      const name = calendarData[key]?.join(", ") || "";

      const isToday = key === todayKey;

      html += `
        <div class="cell ${isToday ? "selected" : ""}" data-date="${key}">
          <b>${d}</b>
          <div class="name">${name}</div>
        </div>
      `;
    }
  });

  html += `
</div>


<div id="sheet" class="sheet hidden">

  <div class="sheet-box">

    <div class="drag"></div>

    <div class="sheet-top">

      <div>
        <div id="sheet-week"></div>
        <div id="sheet-date" class="sheet-date"></div>
      </div>

      <div class="sheet-icons">
        <div id="shareBtn" class="circle red">⇪</div>
        <div id="closeBtn" class="circle dark">✕</div>
      </div>

    </div>


    <div class="sheet-card red">
      <div class="label">TITHI</div>
      <div id="sheet-tithi" class="big"></div>
    </div>


    <div class="sheet-card green">
      <div class="label">FESTIVALS</div>
      <div id="sheet-events"></div>
    </div>


    <div class="sheet-card brown">
      <div class="label">TOMORROW</div>
      <div id="sheet-tomorrow"></div>
    </div>


    <div class="sheet-card brown">

      <div class="label">TARPAN / SANKALP</div>

      <div id="sheet-sankalp"></div>

      <span id="speakBtn" class="icon-btn">🔊</span>

    </div>

  </div>

</div>
`;

  app.innerHTML = html;

  // month buttons

  document.getElementById("prevBtn")!.onclick = () => {
    month--;
    if (month < 0) {
      month = 11;
      year--;
    }
    render();
  };

  document.getElementById("nextBtn")!.onclick = () => {
    month++;
    if (month > 11) {
      month = 0;
      year++;
    }
    render();
  };

  // popup logic

  const cells = document.querySelectorAll(".cell");

  const sheet = document.getElementById("sheet")!;
  const closeBtn = document.getElementById("closeBtn")!;
  const shareBtn = document.getElementById("shareBtn")!;
  const speakBtn = document.getElementById("speakBtn")!;

  const sheetWeek = document.getElementById("sheet-week")!;
  const sheetDate = document.getElementById("sheet-date")!;
  const sheetTithi = document.getElementById("sheet-tithi")!;
  const sheetEvents = document.getElementById("sheet-events")!;
  const sheetTomorrow = document.getElementById("sheet-tomorrow")!;
  const sheetSankalp = document.getElementById("sheet-sankalp")!;

  cells.forEach((cell) => {
    cell.addEventListener("click", () => {

      cells.forEach((c) => c.classList.remove("selected"));
      cell.classList.add("selected");

      const date = cell.getAttribute("data-date");
      if (!date) return;

      const names = calendarData[date] || [];

      const d = new Date(date);

      const weekday = d.toLocaleDateString(undefined, {
        weekday: "long",
      });

      const tithi = names[0] || "";
      const festivals = names.slice(1);

      const next = new Date(d);
      next.setDate(d.getDate() + 1);

      const nextKey =
        next.getFullYear() +
        "-" +
        String(next.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(next.getDate()).padStart(2, "0");

      const tomorrow = calendarData[nextKey] || [];

      sheetWeek.innerHTML = weekday;

      sheetDate.innerHTML = d.toLocaleDateString();

      sheetTithi.innerHTML = tithi;

      sheetEvents.innerHTML =
        festivals.length > 0
          ? festivals.join("<br>")
          : "None";

      sheetTomorrow.innerHTML =
        tomorrow.length > 0 ? tomorrow[0] : "";

      const sankalp = getSankalp(
        "चैत्र",
        "कृष्ण",
        tithi,
        vaarMap[weekday]
      );

      sheetSankalp.innerHTML = sankalp;

      speakBtn.onclick = () => {

        const utter =
          new SpeechSynthesisUtterance(sankalp);

        utter.lang = "hi-IN";

        speechSynthesis.speak(utter);
      };
      shareBtn.onclick = () => {
        const text =
          date + "\n" + names.join(", ") + "\nTomorrow: " + tomorrow.join(", ");

        if (navigator.share) {
          navigator.share({
            title: "Kashmiri Calendar",
            text: text,
          });
        } else {
          alert(text);
        }
      };
      sheet.classList.remove("hidden");
    });
  });

  closeBtn.onclick = () => {
    sheet.classList.add("hidden");
  };
}

render();