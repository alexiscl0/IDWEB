const API_URL = '/api/estudiantes';

const form = document.querySelector('#student-form');
const tableBody = document.querySelector('#students-body');
const statusMessage = document.querySelector('#status');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelButton = document.querySelector('#cancel-button');
const refreshButton = document.querySelector('#refresh-button');

let editingId = null;

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle('error', isError);
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Error HTTP ${response.status}`);
  }
  return data;
}

function makeCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text ?? '';
  return cell;
}

function renderStudents(students) {
  tableBody.replaceChildren();
  if (students.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'empty';
    cell.textContent = 'Aún no hay estudiantes registrados.';
    row.append(cell);
    tableBody.append(row);
    return;
  }

  for (const student of students) {
    const row = document.createElement('tr');
    row.append(
      makeCell(student.id),
      makeCell(student.nombre),
      makeCell(student.email),
      makeCell(student.carrera)
    );

    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'actions';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'action-button';
    editButton.textContent = 'Editar';
    editButton.addEventListener('click', () => startEditing(student));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'action-button delete-button';
    deleteButton.textContent = 'Eliminar';
    deleteButton.addEventListener('click', () => deleteStudent(student.id));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);
    row.append(actionsCell);
    tableBody.append(row);
  }
}

async function loadStudents() {
  setStatus('Cargando estudiantes…');
  try {
    const students = await request(API_URL);
    renderStudents(students);
    setStatus(`${students.length} estudiante(s).`);
  } catch (error) {
    setStatus(error.message, true);
  }
}

function startEditing(student) {
  editingId = student.id;
  form.elements.nombre.value = student.nombre;
  form.elements.email.value = student.email;
  form.elements.carrera.value = student.carrera;
  formTitle.textContent = `Editar estudiante #${student.id}`;
  submitButton.textContent = 'Guardar cambios';
  cancelButton.classList.remove('hidden');
  form.elements.nombre.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'Registrar estudiante';
  submitButton.textContent = 'Guardar estudiante';
  cancelButton.classList.add('hidden');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const student = Object.fromEntries(new FormData(form).entries());
  const isEditing = editingId !== null;

  try {
    await request(isEditing ? `${API_URL}/${editingId}` : API_URL, {
      method: isEditing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(student),
    });
    resetForm();
    setStatus(isEditing ? 'Estudiante actualizado.' : 'Estudiante registrado.');
    await loadStudents();
  } catch (error) {
    setStatus(error.message, true);
  }
});

async function deleteStudent(id) {
  if (!window.confirm(`¿Eliminar al estudiante #${id}?`)) return;
  try {
    await request(`${API_URL}/${id}`, { method: 'DELETE' });
    if (editingId === id) resetForm();
    setStatus('Estudiante eliminado.');
    await loadStudents();
  } catch (error) {
    setStatus(error.message, true);
  }
}

cancelButton.addEventListener('click', resetForm);
refreshButton.addEventListener('click', loadStudents);
loadStudents();
