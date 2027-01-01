const SUPABASE_URL = 'https://jtisazpylfffvedkpfvx.supabase.co';
const SUPABASE_ANON_KEY ='sb_publishable_-KlpZXHAfEHUE-h0t0OV2A_MuM2mYlL';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const OFFICE_LAT = 9.3611052, OFFICE_LON = 42.8285816, MAX_DIST = 50;
const ADMIN_CODE = "1234"; // Password Add Employee fi Delete
const DELETE_CODE ="tajir1517@#";//passWord Haqi (DELETE) qofafaaf - tajir1517@# jijjiiri
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const today = () => new Date().toISOString().split('T')[0];

function getDist(lat1, lon1, lat2, lon2) {
  const R = 6371e3, rad = Math.PI / 180;
  const dp = (lat2 - lat1) * rad, dl = (lon2 - lon1) * rad;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dl / 2)  ** 2;
return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function load() {
  const tbody = document.getElementById('employeeTableBody');
  const { data, error } = await db.from('employees').select('*').order('created_at', { ascending: false });
  if (error) return console.error(error);

  tbody.innerHTML = data.map((emp, i) => {
    const att = emp.weekly_attendance || {};
    const dayCells = DAYS.map(d => {
      const isPresent = att[d] === true;
      return `<td><button class="att ${isPresent ? 'on' : ''}" onclick="toggleDay('${emp.id}', '${d}', ${!isPresent})">${isPresent ? '✅' : '—'}</button></td>`;
    }).join('');

    return `
      <tr>
        <td>${i + 1}</td>
        <td>${emp.name || ''}</td>
        <td>${emp.department || ''}</td>
        <td>${emp.check_in || `<button onclick="checkIn('${emp.id}')">Check In</button>`}</td>
        <td>${emp.check_out || `<button onclick="checkOut('${emp.id}')">Check Out</button>`}</td>
        ${dayCells}
        <td><button class="del" onclick="delEmp('${emp.id}')">Haqi</button></td>
      </tr>`;
  }).join('');
}
async function toggleDay(id, day, status) {
  const { data, error: fetchErr } = await db.from('employees').select('weekly_attendance').eq('id', id).single();
  if (fetchErr) return alert("Supabase irratti column 'weekly_attendance' (jsonb) uumi!");
  const updated = { ...(data.weekly_attendance || {}), [day]: status };
  const { error } = await db.from('employees').update({ weekly_attendance: updated }).eq('id', id);
  if (error) alert(error.message); else load();
}

function checkIn(id) {
  if (!navigator.geolocation) return alert("Browser GPS hin deeggaru!");
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const dist = Math.round(getDist(pos.coords.latitude, pos.coords.longitude, OFFICE_LAT, OFFICE_LON));
    if (dist > MAX_DIST) return alert(`Iddoo hojii hin jirtu! Fageenyi: ${dist}m (Meetira 50 keessa ta'uu qabda).`);
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const { error } = await db.from('employees').update({ check_in: time }).eq('id', id);
    if (error) alert(error.message); else { alert(`Check In milkaa'eera! (${dist}m)`); load(); }
  }, () => alert("GPS (Location) hayyami!"));
}

async function checkOut(id) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const { error } = await db.from('employees').update({ check_out: time }).eq('id', id);
  if (error) alert(error.message); else load();
}

async function delEmp(id) {
  if (prompt("password Haquuf galchi:") !== DELETE_CODE) return alert("Password dogoggora!");
  if (!confirm("Hojjetaa kana haquu barbaaddaa?")) return;
  const { error } = await db.from('employees').delete().eq('id', id);
  if (error) alert(error.message); else load();
}

document.getElementById('employeeForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (prompt("Admin password galchi (Add Employee):") !== ADMIN_CODE) return alert("Password dogoggora!");
  if (localStorage.getItem('regDate') === today()) return alert("Bilbila kanaan har'a duraan hojjetaan galmaa'eera!");
  const emp = {
    name: document.getElementById('empName').value.trim(),
    email: document.getElementById('empEmail').value.trim(),
    department: document.getElementById('empDept').value,
    position: document.getElementById('empPosition').value.trim(),
    weekly_attendance: {}
  };
  const { error } = await db.from('employees').insert([emp]);
  if (error) alert(error.message);
  else { localStorage.setItem('regDate', today()); alert("Galmaa'eera!"); e.target.reset(); load(); }
});

document.addEventListener('DOMContentLoaded', load);