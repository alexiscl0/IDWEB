const API_URL = '/api/v1/cursos';
const courseList = document.querySelector('#course-list');
const countLabel = document.querySelector('#course-count');
const searchInput = document.querySelector('#search');
const feedback = document.querySelector('#feedback');
const emptyState = document.querySelector('#empty-state');
const dialog = document.querySelector('#course-dialog');
const form = document.querySelector('#course-form');
const formError = document.querySelector('#form-error');

let courses = [];
let editingId = null;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.mensaje || `Error del servidor (${response.status})`);
  }
  return data;
}

function showFeedback(message = '') {
  feedback.textContent = message;
  feedback.hidden = !message;
}

async function loadCourses() {
  showFeedback();
  try {
    const data = await request(API_URL);
    courses = Array.isArray(data) ? data : [];
    renderCourses();
  } catch (error) {
    courses = [];
    renderCourses();
    showFeedback(`${error.message}. Verifica que el backend esté ejecutándose en el puerto 3000.`);
  }
}

function renderCourses() {
  const query = searchInput.value.trim().toLocaleLowerCase('es');
  const filtered = courses.filter(course =>
    [course.nombre, course.codigo, course.id].some(value =>
      String(value ?? '').toLocaleLowerCase('es').includes(query),
    ),
  );

  countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'curso' : 'cursos'}${query ? ' encontrados' : ' registrados'}`;
  courseList.replaceChildren();
  emptyState.hidden = filtered.length > 0;

  filtered.forEach(course => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="course-id">#${escapeHtml(course.id)}</td>
      <td class="course-name">${escapeHtml(course.nombre)}</td>
      <td><span class="code-badge">${escapeHtml(course.codigo)}</span></td>
      <td><span class="credit-badge">${escapeHtml(course.creditos)} cr.</span></td>
      <td>
        <div class="row-actions">
          <button class="icon-button edit" type="button" aria-label="Editar ${escapeHtml(course.nombre)}" title="Editar">✎</button>
          <button class="icon-button delete" type="button" aria-label="Eliminar ${escapeHtml(course.nombre)}" title="Eliminar">⌫</button>
        </div>
      </td>`;
    row.querySelector('.edit').addEventListener('click', () => openDialog(course));
    row.querySelector('.delete').addEventListener('click', () => deleteCourse(course));
    courseList.append(row);
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function openDialog(course = null) {
  editingId = course?.id ?? null;
  form.reset();
  formError.hidden = true;
  document.querySelector('#dialog-title').textContent = course ? 'Editar curso' : 'Nuevo curso';
  document.querySelector('#save-course').textContent = course ? 'Guardar cambios' : 'Guardar curso';
  if (course) {
    form.elements.nombre.value = course.nombre ?? '';
    form.elements.codigo.value = course.codigo ?? '';
    form.elements.creditos.value = course.creditos ?? '';
  }
  dialog.showModal();
}

async function saveCourse(event) {
  event.preventDefault();
  const button = document.querySelector('#save-course');
  const course = {
    nombre: form.elements.nombre.value.trim(),
    codigo: form.elements.codigo.value.trim(),
    creditos: Number(form.elements.creditos.value),
  };
  button.disabled = true;
  formError.hidden = true;
  try {
    await request(editingId === null ? API_URL : `${API_URL}/${encodeURIComponent(editingId)}`, {
      method: editingId === null ? 'POST' : 'PUT',
      body: JSON.stringify(course),
    });
    dialog.close();
    await loadCourses();
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    button.disabled = false;
  }
}

async function deleteCourse(course) {
  if (!window.confirm(`¿Eliminar el curso "${course.nombre}"? Esta acción no se puede deshacer.`)) return;
  try {
    await request(`${API_URL}/${encodeURIComponent(course.id)}`, { method: 'DELETE' });
    await loadCourses();
  } catch (error) {
    showFeedback(error.message);
  }
}

document.querySelector('#new-course').addEventListener('click', () => openDialog());
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#refresh').addEventListener('click', loadCourses);
searchInput.addEventListener('input', renderCourses);
form.addEventListener('submit', saveCourse);
loadCourses();
