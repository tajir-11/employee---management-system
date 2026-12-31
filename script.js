const form = document.getElementById("employeeForm");
const tableBody = document.getElementById("employeeTableBody");

// Iddoo hojii (Latitude fi Longitude) fi fageenya hayyamamu (meetiraan)
const OFFICE_LAT = 9.3610892;   // Lakkoofsa GPS waajjira keetii (fkn: Jigjiga)
const OFFICE_LNG = 42.8286997;  // Lakkoofsa GPS waajjira keetii
const ALLOWED_DISTANCE = 50; // Meetira 50 keessa yoo jiraate qofa

let employees = JSON.parse(localStorage.getItem("employees")) || [];

// Yeroo ammaa fiduuf
function getCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Fageenya iddoo hojii fi hojjetichaa gidduu shallaguuf (Haversine Formula)
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Meetiraan
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// GPS mirkaneessuun Attendance galmeessuuf
function verifyLocationAndRun(actionCallback) {
  if (!navigator.geolocation) {
    alert("Browser kee GPS hin deeggaru!");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const userLat = position.coords.latitude;
      const userLng = position.coords.longitude;
      const distance = getDistance(OFFICE_LAT, OFFICE_LNG, userLat, userLng);

      if (distance <= ALLOWED_DISTANCE) {
        actionCallback();
      } else {
      alert(`Iddoo hojii hin jirtu! fageenya kee: meetira ${Math.round(distance)}.`);
      }
    },
    () => {
      alert("Maaloo hayyama Location (GPS) banii yaali!");
    }
  );
}
// Hojjettoota fi Attendance gabatee keessatti agarsiisuuf
function renderEmployees() {
  if (employees.length === 0) {
    tableBody.innerHTML = `<tr><td> colspan="8" class="empty-msg">no employees added yet.<td></tr>`;
    return;
  }

  tableBody.innerHTML = employees
    .map(
      (emp, index) =>`
      <tr>
        <td>${index + 1}</td>
        <td>${emp.name}</td>
        <td>${emp.email}</td>
        <td>${emp.department}</td>
        <td>${emp.position}</td>
        <td>${emp.checkIn || "-"}</td>
        <td>${emp.checkOut || "-"}</td>
        <td>
          <button onclick="checkIn(${index})" style="background:#16a34a; color:white; border:none; padding:5px 8px; border-radius:4px; cursor:pointer; margin-right:4px;">Check In</button>
          <button onclick="checkOut(${index})" style="background:#f59e0b; color:white; border:none; padding:5px 8px; border-radius:4px; cursor:pointer; margin-right:4px;">Check Out</button>
          <button class="delete-btn" onclick="deleteEmployee(${index})">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

// Hojjetaa haaraa galmeessuuf
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("empName").value.trim();
  const email = document.getElementById("empEmail").value.trim();
  const department = document.getElementById("empDepartment").value;
  const position = document.getElementById("empPosition").value.trim();

  if (!name || !email || !department || !position) return;

  employees.push({
    name,
    email,
    department,
    position,
    checkIn: "-",
    checkOut: "-"
  });

  localStorage.setItem("employees", JSON.stringify(employees));
  renderEmployees();
  form.reset();
});

// Hojii yeroo seene galmeessuuf (Check-In + GPS)
function checkIn(index) {
  verifyLocationAndRun(() => {
    employees[index].checkIn = getCurrentTime();
    employees[index].checkOut = "-";
    localStorage.setItem("employees", JSON.stringify(employees));
    renderEmployees();
  });
}

// Hojii yeroo bahe galmeessuuf (Check-Out + GPS)
function checkOut(index) {
  if (!employees[index].checkIn || employees[index].checkIn === "-") {
    alert("Dursee Check-In godhi!");
    return;
  }
  verifyLocationAndRun(() => {
    employees[index].checkOut = getCurrentTime();
    localStorage.setItem("employees", JSON.stringify(employees));
    renderEmployees();
  });
}

// Hojjetaa haquuf (Delete)
function deleteEmployee(index) {
  employees.splice(index, 1);
  localStorage.setItem("employees", JSON.stringify(employees));
  renderEmployees();
}

// Hojjetaa maqaa, email, ykn department dhaan barbaaduuf (Search)
function searchEmployees() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const rows = document.querySelectorAll("#employeeTableBody tr");

  rows.forEach((row) => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}

renderEmployees();