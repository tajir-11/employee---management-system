// ====alert(`Iddo hojii hin jirtu!Fageenya kee ammaa:${distance}m (Meetira ${MAX-DISTAANCE-METERS}keessa ta'uu qabada).`);======================================
// 1. SUPABASE CONFIGURATION
// ==========================================
const SUPABASE_URL = 'https://jtisazpylfffvedkpfvx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_-KlpZXHAfEHUE-h0t0OV2A_MuM2mYlL';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ==========================================
// 2. GPS CONFIGURATION (Meetira 50)
// ==========================================
const OFFICE_LAT = 9.356812; // Koordinaatii GPS iddoo hojii keetii galchi
const OFFICE_LON = 42.795432; // Koordinaatii GPS iddoo hojii keetii galchi
const MAX_DISTANCE_METERS = 50; // Yoo qorannoo barbaadde 5000 gochuu dandeessa

// Fageenya GPS shallaguuf (Haversine formula)
function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radius lafaa meetiraan
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// Guyyaa har'aa argachuuf (YYYY-MM-DD)
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

// Sa'aatii ammaa argachuuf (fkn: 08:17 AM)
function getCurrentTime() {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

// ==========================================
// 3. HOJJETTOOTA SUPABASE IRRAA DUBBISUU
// ==========================================
const employeeForm = document.getElementById('employeeForm');
const employeeTableBody = document.getElementById('employeeTableBody');

async function loadEmployees() {
  const { data: employees, error } = await supabaseClient
    .from('employees')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    console.error('Error loading employees:', error);
    return;
  }

  employeeTableBody.innerHTML = '';

  employees.forEach((emp, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${emp.name}</td>
      <td>${emp.email}</td>
      <td>${emp.department}</td>
      <td>${emp.position}</td>
      <td>${emp.check_in || '-'}</td>
      <td>${emp.check_out || '-'}</td>
      <td>
        <button onclick="checkIn(${emp.id})">Check In</button>
        <button onclick="checkOut(${emp.id})">Check Out</button>
        <button onclick="deleteEmployee(${emp.id})">Delete</button>
      </td>
    `;
    employeeTableBody.appendChild(row);
  });
}
// ==========================================
// 4. HOJJETAA HAARAA DABALUU
// ==========================================
if (employeeForm) {
  employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('empName').value.trim();
    const email = document.getElementById('empEmail').value.trim();
    const department = document.getElementById('empDepartment').value.trim();
    const position = document.getElementById('empPosition').value.trim();

    if (!name||!email||!department || !position) {
      alert('Maaloo iddoo hunda guuti!');
      return;
    }

    const { error } = await supabaseClient
      .from('employees')
      .insert([{ name, email, department, position, check_in: '-', check_out: '-' }]);

    if (error) {
      alert('Dogoggora: ' + error.message);
    } else {
      employeeForm.reset();
      loadEmployees();
    }
  });
}

// ==========================================
// 5. CHECK-IN (GPS + SEERA BILBILA TOKKOO)
// ==========================================
async function checkIn(id) {
  const today = getTodayDate();
  const lastCheckInDate = localStorage.getItem('device_last_checkin_date');

  // Bilbila tokkoon guyyaatti yeroo tokko qofa
  if (lastCheckInDate === today) {
    alert("Bilbila kanaan har'a duraan yeroo tokko galmooftaniittu!");
    return;
  }

  if (!navigator.geolocation) {
    alert('Bilbilli kee GPS hin deeggaru!');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const userLat = position.coords.latitude;
      const userLon = position.coords.longitude;
      const distance = Math.round(getDistanceInMeters(userLat, userLon, OFFICE_LAT, OFFICE_LON));

      if (distance > MAX_DISTANCE_METERS) {
        alert("Iddoo hojii hin jirtu! Fageenya Kee ammaa:${Distance}m (Meetira ${Max_Distance_Meters} keessa ta'uu qabda).");
        return;
      }

      const timeNow = getCurrentTime();
      const { error } = await supabaseClient
        .from('employees')
        .update({ check_in: timeNow })
        .eq('id', id);

      if (error) {
        alert('Dogoggora Check-In: ' + error.message);
      } else {
        localStorage.setItem('device_last_checkin_date', today);
        alert("Check-In milkaa'inaan galmaa'eera!");
        loadEmployees();
      }
    },
    (err) => {
      alert('Hayyama Location (GPS) kenni! (' + err.message + ')');
    },
    { enableHighAccuracy: true }
  );
}

// ==========================================
// 6. CHECK-OUT
// ==========================================
async function checkOut(id) {
  const timeNow = getCurrentTime();
  const { error } = await supabaseClient
    .from('employees')
    .update({ check_out: timeNow })
    .eq('id', id);

  if (error) {
    alert('Dogoggora Check-Out: ' + error.message);
  } else {
    alert("Check-Out milkaa'inaan galmaa'eera!");
    loadEmployees();
  }
}

// ==========================================
// 7. HOJJETAA HAQUU (DELETE)
// ==========================================
async function deleteEmployee(id) {
  if (!confirm('Hojjetaa kana haquu barbaaddaa?')) return;

  const { error } = await supabaseClient
    .from('employees')
    .delete()
    .eq('id', id);

  if (error) {
    alert('Dogoggora: ' + error.message);
  } else {
    loadEmployees();
  }
}

// Fuulli yeroo banamu hojjettoota battalumatti fidi
document.addEventListener('DOMContentLoaded', loadEmployees);