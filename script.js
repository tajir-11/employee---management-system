const SUPABASE_URL = 'https://jtisazpylfffvedkpfvx.supabase.co';
const SUPABASE_ANON_KEY = `sb_publishable_-KlpZXHAfEHUE-h0t0OV2A_MuM2mYlL`;// <--- Key kee guutuu Supabase irraa asitti kaa'i

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const employeeForm = document.getElementById('employeeForm');

function verifyAdmin() {
  const pass = prompt("Admin password galchi:");
  return pass === "1234" ? true : (alert("Password dogoggora!"), false);
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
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
  data.forEach((emp, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${emp.name || ''}</td>
      <td>${emp.email || ''}</td>
      <td>${emp.department || ''}</td>
      <td>${emp.position || ''}</td>
      <td>${emp.check_in ? emp.check_in :`<button button onclick="checkIn('${emp.id}')">Check In</button>`}</td>
      <td>${emp.check_out ? emp.check_out : `<button onclick="checkOut('${emp.id}')">Check Out</button>`}</td>
      <td><button onclick="deleteEmployee('${emp.id}')">Haqi</button></td>
    `;
    tableBody.appendChild(row);
  });
}

async function checkIn(id) {
  const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const { error } = await supabaseClient.from('employees').update({ check_in: timeNow }).eq('id', id);
  if (error) alert('Dogoggora Check-in: ' + error.message);
  else loadEmployees();
}

async function checkOut(id) {
  const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const { error } = await supabaseClient.from('employees').update({ check_out: timeNow }).eq('id', id);
  if (error) alert('Dogoggora Check-out: ' + error.message);
  else loadEmployees();
}

// Hojjetaa haquun (Delete) Admin Password qofa barbaada
async function deleteEmployee(id) {
  if (!verifyAdmin() || !confirm("Hojjetaa kana haquu barbaaddaa?")) return;
  const { error } = await supabaseClient.from('employees').delete().eq('id', id);
  if (error) alert('Dogoggora: ' + error.message);
  else loadEmployees();
}

// Hojjetaan ofii isaa password malee galmaa'uu (Bilbila tokko guyyaatti yeroo tokko qofa)
if (employeeForm) {
  employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const today = getTodayDate();
    const lastRegisteredDate = localStorage.getItem('lastRegisteredDate');

    if (lastRegisteredDate === today) {
      alert("Bilbila kanaan har'a duraan hojjetaan galmaa'eera! Guyyaatti yeroo tokko qofa danda'ama.");
      return;
    }

    const name = document.getElementById('empName').value.trim();
    const email = document.getElementById('empEmail').value.trim();
    const department = document.getElementById('empDept').value;
    const position = document.getElementById('empPosition').value.trim();

    const { error } = await supabaseClient
      .from('employees')
      .insert([{ name, email, department, position }]);

    if (error) {
      alert('Dogoggora: ' + error.message);
    } else {
      localStorage.setItem('lastRegisteredDate', today);
      alert("Hojjetaan milkaa'inaan galmaa'eera!");
      employeeForm.reset();
      loadEmployees();
    }
  });
}

document.addEventListener('DOMContentLoaded', loadEmployees);
