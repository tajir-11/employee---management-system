// ==========================================
// 1. Qindaa'ina Iddoo Hojii (Office GPS)
// ==========================================
const OFFICE_LAT = 9.360966; // Koordinaatii waajjira keetii (Latitude)
const OFFICE_LON = 42.828644; // Koordinaatii waajjira keetii (Longitude)
const MAX_DISTANCE_METERS = 50; // Meetira 50 keessa qofa

let employees = JSON.parse(localStorage.getItem('employees')) || [];

const employeeForm = document.getElementById('employeeForm');
const employeeList = document.getElementById('employeeTableBody');

// ==========================================
// 2. Formii Hojjetaa Haaraa Galmeessuu
// ==========================================
if (employeeForm) {
  employeeForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('empName').value.trim();
    const email = document.getElementById('empEmail').value.trim();
    const department = document.getElementById('empDepartment').value.trim();
    const position = document.getElementById('empPosition').value.trim();

    if (!name||!email||!department || !position) {
      alert("Maaloo odeeffannoo hunda guuti!");
      return;
    }

    employees.push({
      name,
      email,
      department,
      position,
      checkIn: null,
      checkOut: null
    });

    saveEmployees();
    renderEmployees();
    employeeForm.reset();
  });
}

// ==========================================
// 3. Hojjettoota Save Gochuu fi Agarsiisuu
// ==========================================
function saveEmployees() {
  localStorage.setItem('employees', JSON.stringify(employees));
}

function renderEmployees() {
  if (!employeeList) return;
  employeeList.innerHTML = '';

  if (employees.length === 0) {
    employeeList.innerHTML = `<tr><td colspan="8" class="empty-msg">No employees added yet.</td></tr>`;
    return;
  }

  employees.forEach((emp, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${emp.name}</td>
      <td>${emp.email}</td>
      <td>${emp.department}</td>
      <td>${emp.position}</td>
      <td>${emp.checkIn ? emp.checkIn : '-'}</td>
      <td>${emp.checkOut ? emp.checkOut : '-'}</td>
      <td>
        <button class="btn-checkin" onclick="checkIn(${index})">Check In</button>
        <button class="btn-checkout" onclick="checkOut(${index})">Check Out</button>
        <button class="btn-delete" onclick="deleteEmployee(${index})">Delete</button>
      </td>
    `;
    employeeList.appendChild(row);
  });
}
// ==========================================
// 4. Fageenya GPS Safaruu (Haversine Formula)
// ==========================================
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// ==========================================
// 5. Check In (Bilbila Tokkoon Guyyaatti Si'a Tokko Qofa!)
// ==========================================
function checkIn(index) {
  const today = new Date().toISOString().split('T')[0];
  const lastCheckInDate = localStorage.getItem('device_last_checkin_date');

  if (lastCheckInDate === today) {
    alert("Bilbila kanaan har'a duraan yeroo tokko galmooftaniittu! Guyyaatti si'a tokko qofa hayyamama.");
    return;
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(position) {
        const userLat = position.coords.latitude;
        const userLon = position.coords.longitude;
        const distance = calculateDistance(userLat, userLon, OFFICE_LAT, OFFICE_LON);

        if (distance <= MAX_DISTANCE_METERS) {
          const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          employees[index].checkIn = now;

          localStorage.setItem('device_last_checkin_date', today);

          saveEmployees();
          renderEmployees();
          alert(`Check-In milkaa'inaan galmaa'eera! (${Math.round(distance)}m iddoo hojii irraa)`);
        } else {
          alert(`Iddoo hojii hin jirtu! Fageenyi kee ammaa: ${Math.round(distance)}m (Meetira ${MAX_DISTANCE_METERS} keessa ta'uu qabda).`);
        }
      },
      function(error) {
        alert("Location (GPS) argachuu hin dandeenye. Maaloo Location bilbila keetii banii 'Allow' tuqi.");
      },
      { enableHighAccuracy: true }
    );
  } else {
    alert("Browseriin kun GPS hin deeggaru.");
  }
}

// ==========================================
// 6. Check Out fi Delete
// ==========================================
function checkOut(index) {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  employees[index].checkOut = now;
  saveEmployees();
  renderEmployees();
  alert("Check-Out galmaa'eera!");
}

function deleteEmployee(index) {
  if (confirm("Hojjetaa kana haquu barbaaddaa?")) {
    employees.splice(index, 1);
    saveEmployees();
    renderEmployees();
  }
}

renderEmployees();