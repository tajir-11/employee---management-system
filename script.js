// ==========================================
// 1. SUPABASE CONFIGURATION & ELEMENTS
// =========================================;
const SUPABASE_URL =`https://jtisazpylfffvedkpfvx.supabase.co`;
const SUPABASE_ANON_KEY =`sb_publishable_-KlpZXHAfEHUE-h0t0OV2A_MuM2mYlL`
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const employeeForm = document.getElementById('employeeForm');
const weeklyTableBody = document.getElementById('weeklyTableBody');

function verifyAdmin() {
  const pass = prompt("Admin password galchi:");
  if (pass === "1234") {
    return true;
  }
  alert("Password dogoggora!");
  return false;
}

function getTodayDate() {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

async function loadEmployees() {
  const tableBody = document.getElementById('employeeTableBody') || document.querySelector('tbody');
  if (!tableBody) return;

  const { data, error } = await supabaseClient
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Dogoggora:', error);
    return;
  }

  tableBody.innerHTML = '';

  data.forEach((emp) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${emp.name || ''}</td>
      <td>${emp.email || ''}</td>
      <td>${emp.department || ''}</td>
      <td>${emp.position || ''}</td>
      <td>${emp.check_in || '-'}</td>
      <td>${emp.check_out || '-'}</td>
      <td><button onclick="deleteEmployee('${emp.id}')">Haqi</button></td>`
    ;
    tableBody.appendChild(row);
  });
}
// ==========================================
// 4. HOJJETAA HAARAA DABALUU (PASSWORD ADMIN)
// ==========================================
if (employeeForm) {
  employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!verifyAdmin()) return;

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const department = document.getElementById('department').value.trim();
    const position = document.getElementById('position').value.trim();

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
      alert("Hojjetaan milkaa'inaan dabalameera!");
      employeeForm.reset();
      loadEmployees();
    }
  });
}

// ==========================================
// 5. CHECK-IN (ATTENDANCE TABLE + GPS)
// ==========================================
async function checkIn(id) {
  const today = getTodayDate();
  const lastCheckInDate = localStorage.getItem('device_last_checkin_date');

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
      const distance = Math.round(
        getDistanceInMeters(position.coords.latitude, position.coords.longitude, OFFICE_LAT, OFFICE_LON)
      );

      if (distance > MAX_DISTANCE_METERS) {
        alert(`Iddoo hojii hin jirtu! Fageenyi kee ammaa: ${distance}m (Meetira ${MAX_DISTANCE_METERS} keessa ta'uu qabda).`);
        return;
      }

      const timeNow = getCurrentTime();

      const { data: existing } = await supabaseClient
        .from('attendance')
        .select('id')
        .eq('employee_id', id)
        .eq('date', today)
        .maybeSingle();

      let error;
      if (existing) {
        ({ error } = await supabaseClient
          .from('attendance')
          .update({ check_in: timeNow })
          .eq('id', existing.id));
      } else {
        ({ error } = await supabaseClient
          .from('attendance')
          .insert([{ employee_id: id, date: today, check_in: timeNow, check_out: '-' }]));
      }

      if (error) {
        alert('Dogoggora Check-In: ' + error.message);
      } else {
        localStorage.setItem('device_last_checkin_date', today);
        alert("Check-In milkaa'inaan galmaa'eera!");
        loadEmployees();
        loadWeeklyAttendance();
      }
    },
    (err) => {
      alert('Hayyama Location (GPS) kenni! (' + err.message + ')');
    },
    { enableHighAccuracy: true }
  );
}

// ==========================================
// 6. CHECK-OUT (ATTENDANCE TABLE + GPS)
// ==========================================
async function checkOut(id, currentCheckIn) {
  if (!currentCheckIn || currentCheckIn === '-') {
    alert("Dura Check In godhaa! Osoo Check In hin godhin Check Out hin danda'amu.");
    return;
  }

  if (!navigator.geolocation) {
    alert('Bilbilli kee GPS hin deeggaru!');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const distance = Math.round(
        getDistanceInMeters(position.coords.latitude, position.coords.longitude, OFFICE_LAT, OFFICE_LON)
      );

      if (distance > MAX_DISTANCE_METERS) {
        alert(`Iddoo hojii hin jirtu! Fageenyi kee ammaa: ${distance}m (Meetira ${MAX_DISTANCE_METERS} keessa ta'uu qabda).`);
        return;
      }

      const today = getTodayDate();
      const timeNow = getCurrentTime();

      const { error } = await supabaseClient
        .from('attendance')
        .update({ check_out: timeNow })
        .eq('employee_id', id)
        .eq('date', today);
        if (error) {
        alert('Dogoggora Check-Out: ' + error.message);
      } else {
        alert("Check-Out milkaa'inaan galmaa'eera!");
        loadEmployees();
        loadWeeklyAttendance();
      }
    },
    (err) => {
      alert('Hayyama Location (GPS) kenni! (' + err.message + ')');
    },
    { enableHighAccuracy: true }
  );
}

// ==========================================
// 7. HOJJETAA HAQUU (PASSWORD ADMIN)
// ==========================================
async function deleteEmployee(id) {
  if (!verifyAdmin()) return;
  if (!confirm('Hojjetaa kana haquu barbaaddaa?')) return;

  const { error } = await supabaseClient
    .from('employees')
    .delete()
    .eq('id', id);

  if (error) {
    alert('Dogoggora: ' + error.message);
  } else {
    alert('Hojjetaan haqameera.');
    loadEmployees();
    loadWeeklyAttendance();
  }
}

// ==========================================
// 8. GABAASA ATTENDANCE TORBANII (GUYYAA 7)
// ==========================================
function getDateNDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

async function loadWeeklyAttendance() {
  const weeklyTableBody = document.getElementById('weeklyTableBody');
  if (!weeklyTableBody) return;

  const sevenDaysAgo = getDateNDaysAgo(6);
  const today = getTodayDate();

  const { data: records, error } = await supabaseClient
    .from('attendance')
    .select('date, check_in, check_out, employees(name)')
    .gte('date', sevenDaysAgo)
    .lte('date', today)
    .order('date', { ascending: false });

  if (error) {
    console.error('Error loading weekly attendance:', error);
    return;
  }

  weeklyTableBody.innerHTML = '';

  if (!records || records.length === 0) {
    weeklyTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Torban kana keessa ragaan galmaa'e hin jiru.</td></tr>`;
    return;
  }

  records.forEach((rec, index) => {
    const row = document.createElement('tr');
    const empName = rec.employees ? rec.employees.name : 'Hin beekamne';
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${empName}</td>
      <td>${rec.date}</td>
      <td>${rec.check_in || '-'}</td>
      <td>${rec.check_out || '-'}</td>
    `;
    weeklyTableBody.appendChild(row);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadEmployees();
  loadWeeklyAttendance();
});