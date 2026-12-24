const API_URL = "/employees";
const rows = document.getElementById("employee-rows");
const searchInput = document.getElementById("search");
const dialog = document.getElementById("employee-dialog");
const form = document.getElementById("employee-form");
const errorMessage = document.getElementById("error-message");
const formError = document.getElementById("form-error");
let allEmployees = [];
let visibleEmployees = [];
let editingId = null;
let searchTimer;
let searchController;


function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function isActive(employee) {
  return employee.isActive === true || employee.isActive === 1;
}

function initials(employee) {
  return `${employee.firstName?.[0] ?? ""}${employee.lastName?.[0] ?? ""}`.toUpperCase();
}

function money(value) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? escapeHtml(value) : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}

function hideError() {
  errorMessage.textContent = "";
  errorMessage.classList.add("hidden");
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.detail === "string") detail = body.detail;
      else if (Array.isArray(body.detail)) detail = body.detail.map(item => item.msg).join(", ");
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    throw new Error(detail);
  }
  if (response.status === 204) return null;
  return response.json();
}

function renderRows(employees) {
  visibleEmployees = employees;
  document.getElementById("result-label").textContent =
    `${employees.length} ${employees.length === 1 ? "employee" : "employees"}${searchInput.value.trim() ? " found" : ""}`;
  document.getElementById("footer-count").textContent =
    employees.length ? `Showing ${employees.length} ${employees.length === 1 ? "record" : "records"}` : "No employee records";

  if (!employees.length) {
    rows.innerHTML = `<tr><td colspan="7" class="px-6 py-14 text-center"><p class="font-semibold text-slate-700">No employees found</p><p class="mt-1 text-sm text-muted">Try another search or add a new employee.</p></td></tr>`;
    return;
  }

  rows.innerHTML = employees.map(employee => {
    const active = isActive(employee);
    const colors = ["bg-indigo-100 text-indigo-700", "bg-sky-100 text-sky-700", "bg-amber-100 text-amber-700", "bg-rose-100 text-rose-700"];
    const color = colors[Math.abs(Number(employee.id) || 0) % colors.length];
    return `<tr class="transition hover:bg-slate-50/70">
      <td class="whitespace-nowrap px-6 py-4">
        <div class="flex items-center gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full ${color} text-xs font-bold">${escapeHtml(initials(employee))}</span>
          <span><span class="block font-semibold text-slate-800">${escapeHtml(employee.firstName)} ${escapeHtml(employee.lastName)}</span><span class="mt-0.5 block text-xs text-muted">${escapeHtml(employee.email)}</span></span>
        </div>
      </td>
      <td class="whitespace-nowrap px-4 py-4 text-slate-600">${escapeHtml(employee.department)}</td>
      <td class="whitespace-nowrap px-4 py-4 text-slate-600">${escapeHtml(employee.location)}</td>
      <td class="whitespace-nowrap px-4 py-4 text-slate-600">${displayDate(employee.hireDate)}</td>
      <td class="whitespace-nowrap px-4 py-4 font-medium text-slate-700">${money(employee.salary)}</td>
      <td class="whitespace-nowrap px-4 py-4"><span class="inline-flex items-center gap-1.5 rounded-full ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"} px-2.5 py-1 text-xs font-medium"><span class="h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}"></span>${active ? "Active" : "Inactive"}</span></td>
      <td class="whitespace-nowrap px-6 py-4 text-right">
        <button data-action="edit" data-id="${Number(employee.id)}" class="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand hover:bg-indigo-50">Edit</button>
        <button data-action="delete" data-id="${Number(employee.id)}" class="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
      </td>
    </tr>`;
  }).join("");
}

function updateSummary() {
  document.getElementById("total-count").textContent = allEmployees.length;
  document.getElementById("active-count").textContent = allEmployees.filter(isActive).length;
  document.getElementById("department-count").textContent = new Set(allEmployees.map(employee => employee.department).filter(Boolean)).size;
  document.getElementById("nav-count").textContent = allEmployees.length;
}

async function loadEmployees() {
  hideError();
  try {
    const all = await request(API_URL);
    allEmployees = all;
    updateSummary();
    await searchEmployees(searchInput.value.trim());
  } catch (error) {
    showError(`Could not load employees: ${error.message}`);
    rows.innerHTML = `<tr><td colspan="7" class="px-6 py-12 text-center text-sm text-rose-600">Employee data could not be loaded.</td></tr>`;
  }
}

async function searchEmployees(query) {
  if (searchController) searchController.abort();
  searchController = new AbortController();
  const url = query ? `${API_URL}?search=${encodeURIComponent(query)}` : API_URL;
  try {
    const employees = await request(url, { signal: searchController.signal });
    renderRows(employees);
    hideError();
  } catch (error) {
    if (error.name === "AbortError") return;
    showError(`Could not search employees: ${error.message}`);
  }
}

function openDialog(employee = null) {
  editingId = employee ? employee.id : null;
  form.reset();
  formError.textContent = "";
  formError.classList.add("hidden");
  document.getElementById("dialog-title").textContent = employee ? "Edit employee" : "Add employee";
  document.getElementById("save-button").textContent = employee ? "Save changes" : "Save employee";
  if (employee) {
    for (const name of ["firstName", "lastName", "email", "department", "location", "hireDate", "salary"]) {
      form.elements[name].value = employee[name] ?? "";
    }
    form.elements.isActive.value = String(isActive(employee));
  } else {
    form.elements.isActive.value = "true";
  }
  dialog.showModal();
  form.elements.firstName.focus();
}

document.getElementById("add-employee").addEventListener("click", () => openDialog());
document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
document.getElementById("cancel-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form).entries());
  const employee = {
    ...values,
    salary: Number(values.salary),
    isActive: values.isActive === "true"
  };
  const saveButton = document.getElementById("save-button");
  saveButton.disabled = true;
  saveButton.textContent = "Saving…";
  formError.classList.add("hidden");
  try {
    await request(editingId ? `${API_URL}/${editingId}` : API_URL, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(employee)
    });
    dialog.close();
    await loadEmployees();
  } catch (error) {
    formError.textContent = error.message;
    formError.classList.remove("hidden");
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = editingId ? "Save changes" : "Save employee";
  }
});

rows.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const employee = visibleEmployees.find(item => item.id === Number(button.dataset.id));
  if (!employee) return;
  if (button.dataset.action === "edit") {
    openDialog(employee);
    return;
  }
  if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) return;
  button.disabled = true;
  try {
    await request(`${API_URL}/${employee.id}`, { method: "DELETE" });
    await loadEmployees();
  } catch (error) {
    showError(`Could not delete employee: ${error.message}`);
    button.disabled = false;
  }
});

searchInput.addEventListener("input", () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => searchEmployees(searchInput.value.trim()), 250);
});
document.getElementById("refresh").addEventListener("click", loadEmployees);
loadEmployees();
