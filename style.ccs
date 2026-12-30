const form = document.getElementById("employeeForm");
const tableBody = document.getElementById("employeeTableBody");

// Load saved employees from localStorage
let employees = JSON.parse(localStorage.getItem("employees")) || [];

function renderEmployees() {
  if (employees.length === 0) {
    tableBody.innerHTML = <tr><td colspan="6" class="empty-msg">No employees added yet.</td></tr>;
    return;
  }

  tableBody.innerHTML = employees
    .map(
      (emp, index) => 
      <tr>
        <td>${index + 1}</td>
        <td>${emp.name}</td>
        <td>${emp.email}</td>
        <td>${emp.department}</td>
        <td>${emp.position}</td>
        <td>
          <button class="delete-btn" onclick="deleteEmployee(${index})">Delete</button>
        </td>
      </tr>
    
    )
    .join("");
}

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("empName").value.trim();
  const email = document.getElementById("empEmail").value.trim();
  const department = document.getElementById("empDepartment").value;
  const position = document.getElementById("empPosition").value.trim();

  if (!name  !email  !department || !position) return;

  employees.push({ name, email, department, position });
  localStorage.setItem("employees", JSON.stringify(employees));

  renderEmployees();
  form.reset();
});

function deleteEmployee(index) {
  employees.splice(index, 1);
  localStorage.setItem("employees", JSON.stringify(employees));
  renderEmployees();
}

// Render saved records on load
renderEmployees();