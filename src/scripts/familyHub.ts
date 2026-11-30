// Familia hub (FamilyHub.astro): edit or delete a student through /api/students,
// and "add a student" opens the same form as the student gate (studentGate.ts).
import { clearActiveStudent, readActiveStudent, setActiveStudent, type ActiveStudent } from './activeStudent';

export const ADD_STUDENT_EVENT = 'mundoki:add-student';

function authHeaders(): Record<string, string> {
  let token = '';
  try {
    token = window.localStorage.getItem('mundoki_token') || '';
  } catch {
    // Blocked storage: the session cookie still works for same-origin requests.
  }
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

export function initFamilyHub(): void {
  const hub = document.querySelector<HTMLElement>('[data-family-hub]');
  if (!hub) return;
  const es = hub.dataset.locale !== 'en-US';
  const L = (spanish: string, english: string) => (es ? spanish : english);

  hub.querySelectorAll<HTMLButtonElement>('[data-family-add]').forEach((button) =>
    button.addEventListener('click', () => document.dispatchEvent(new CustomEvent(ADD_STUDENT_EVENT))));

  hub.querySelectorAll<HTMLElement>('[data-family-student]').forEach((item) => {
    const studentId = item.dataset.familyStudent!;
    const editForm = item.querySelector<HTMLFormElement>('[data-family-edit]');
    const deleteForm = item.querySelector<HTMLFormElement>('[data-family-delete]');
    const showError = (form: HTMLFormElement, message: string) => {
      const error = form.querySelector<HTMLElement>('[data-family-error]')!;
      error.textContent = message;
      error.hidden = !message;
    };

    editForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(editForm);
      const body = { name: String(data.get('name') ?? ''), grade: data.get('grade'), hero: data.get('hero'), skin: data.get('skin') };
      const response = await fetch(`/api/students/${encodeURIComponent(studentId)}`, { method: 'PATCH', headers: authHeaders(), credentials: 'same-origin', body: JSON.stringify(body) }).catch(() => null);
      if (!response?.ok) {
        const field = response ? (await response.json().catch(() => ({}))).field : null;
        showError(editForm, field === 'name' ? L('Escribí un nombre o apodo (hasta 24 letras).', 'Type a first name or nickname (up to 24 letters).') : L('No pudimos guardar. Probá de nuevo.', 'We could not save. Try again.'));
        return;
      }
      const { student } = (await response.json()) as { student: ActiveStudent };
      // Keep this device's playing student in step with the new name, grade or hero.
      if (readActiveStudent()?.id === student.id) setActiveStudent(student);
      window.location.reload();
    });

    deleteForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const confirmName = String(new FormData(deleteForm).get('confirmName') ?? '');
      const response = await fetch(`/api/students/${encodeURIComponent(studentId)}`, { method: 'DELETE', headers: authHeaders(), credentials: 'same-origin', body: JSON.stringify({ confirmName }) }).catch(() => null);
      if (!response?.ok) {
        showError(deleteForm, response?.status === 400 ? L(`Escribí «${item.dataset.name}» para confirmar.`, `Type “${item.dataset.name}” to confirm.`) : L('No pudimos borrar. Probá de nuevo.', 'We could not delete. Try again.'));
        return;
      }
      if (readActiveStudent()?.id === studentId) clearActiveStudent();
      // Drop the student's browser copies too.
      try {
        for (const key of Object.keys(window.localStorage)) if (key.endsWith(`:${studentId}`)) window.localStorage.removeItem(key);
      } catch {
        // Nothing else to clean.
      }
      const url = new URL(window.location.href);
      url.searchParams.delete('student');
      window.location.assign(url.toString());
    });
  });
}
