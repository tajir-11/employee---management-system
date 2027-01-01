const SUPABASE_URL = 'https://jtisazpylfffvedkpfvx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-KipZXHAfEHUE-hOtOOV2A_MUm2mYLL';

const OFFICE_LAT = 9.3545; // Teessoo iddoo hojii kee (Latitude)
const OFFICE_LON = 42.7960; // Teessoo iddoo hojii kee (Longitude)
const MAX_DISTANCE = 50; // Meetira 50

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const employeeForm = document.getElementById('employeeForm');

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * math.sin(dl / 2) * math.sin(dl / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function loadEmployees() {
  const tableBody = document.getElementById('employeeTableBody') || document.querySelector('tbody');
  if (!tableBody) return;

  const { data, error } = await supabaseClient
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return console.error(error);

  tableBody.innerHTML = '';
  data.forEach((emp, index) => {
  const checkInCell = emp.check_in
      ? emp.check_in
      : '<button onclick="checkIn(\'' + emp.id + '\')">Check In</button>';
    const checkOutCell = emp.check_out
      ? emp.check_out
      : '<button onclick="checkOut(\'' + emp.id + '\')">Check Out</button>';
const row = document.creatElement(`tr`);
    row.innerHTML =
      '<td>' + (index + 1) + '</td>' +
      '<td>' + (emp.name || '') + '</td>' +
      '<td>' + (emp.email || '') + '</td>' +
      '<td>' + (emp.department || '') + '</td>' +
      '<td>' + (emp.position || '') + '</td>' +
      '<td>' + checkInCell + '</td>' +
      '<td>' + checkOutCell + '</td>' +
      '<td><button onclick="deleteEmployee(\'' + emp.id + '\')">Haqi</button></td>';
    tableBody.appendChild(row);
  });
}
            function checkIn(id) {
  if (!navigator.geolocation) return alert("Browser kee GPS hin deeggaru!");

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const dist = Math.round(getDistance(pos.coords.latitude, pos.coords.longitude, OFFICE_LAT, OFFICE_LON));
    if (dist > MAX_DISTANCE) {
      return alert("Iddoo hojii hin jirtu! Fageenyi kee: "+ dist +"m (Meetira " + MAX_DISTANCE + " keessa ta'uu qabda).");
    }

    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const { error } = await supabaseClient.from('employees').update({ check_in: timeNow }).eq('id', id);
    if (error) alert('Dogoggora: ' + error.message);
    else {
      alert(`Check In milkaa\'eera!(` + dist + `m));
      loadEmployees();
    }
  }, () => alert("GPS (Location) hayyamuu qabda!"));
}

async function checkOut(id) {
  const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const { error } = await supabaseClient.from('employees').update({ check_out: timeNow }).eq('id', id);
  if (error) alert('Dogoggora: ' + error.message);
  else loadEmployees();
}

async function deleteEmployee(id) {
  if (prompt("Admin password galchi:") !== "1234") return alert("Password dogoggora!");
  if (!confirm("Hojjetaa kana haquu barbaaddaa?")) return;
  const { error } = await supabaseClient.from('employees').delete().eq('id', id);
  if (error) alert('Dogoggora: ' + error.message);
  else loadEmployees();
}

if (employeeForm) {
  employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const today = getTodayDate();
    if (localStorage.getItem('lastRegisteredDate') === today) {
      return alert("Bilbila kanaan har'a duraan hojjetaan galmaa'eera!");
    }

    const name = document.getElementById('empName').value.trim();
    const email = document.getElementById('empEmail').value.trim();
    const department = document.getElementById('empDept').value;
    const position = document.getElementById('empPosition').value.trim();

    const { error } = await supabaseClient.from('employees').insert([{ name, email, department, position }]);
    if (error) alert('Dogoggora: ' + error.message);
    else {
      localStorage.setItem('lastRegisteredDate', today);
      alert("Hojjetaan galmaa'eera!");
      employeeForm.reset();
      loadEmployees();
    }
  });
}

document.addEventListener('DOMContentLoaded', loadEmployees);
}
