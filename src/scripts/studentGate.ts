// Chooses the student playing on this device (see StudentGate.astro and activeStudent.ts).
// Signed out: nothing happens. Signed in:
//  - no student yet → the form is required (right after sign-up), and what was played
//    signed out on this browser moves to that first student;
//  - one student → chosen silently; several → "Who is playing?" once per device;
//  - the student button in the header opens the picker to switch or add a student.
// Choosing a student pulls its verified progress from the server, then reloads the page.
import {
  adoptSignedOutProgress,
  clearActiveStudent,
  readActiveStudent,
  setActiveStudent,
  signedInAccountId,
  type ActiveStudent,
} from './activeStudent';
import { syncNow } from './missionProgress';

interface Copy {
  firstTitle: string;
  firstText: string;
  addTitle: string;
  pickTitle: string;
  errorName: string;
  errorLimit: string;
  errorNetwork: string;
}

function authHeaders(): Record<string, string> {
  let token = '';
  try {
    token = window.localStorage.getItem('mundoki_token') || '';
  } catch {
    // Signed-out or blocked storage.
  }
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

function applyLook(student: ActiveStudent | null): void {
  const button = document.getElementById('mk-student-switch');
  const name = document.getElementById('mk-student-name');
  if (student) {
    document.documentElement.dataset.hero = student.hero;
    document.documentElement.dataset.heroSkin = student.skin;
  }
  if (button) button.hidden = !student;
  if (name) name.textContent = student?.name ?? '';
}

export function initStudentGate(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-student-gate]');
  if (!dialog) return;
  const copy = JSON.parse(dialog.dataset.copy || '{}') as Copy;
  const gradeLabels = JSON.parse(dialog.dataset.gradeLabels || '{}') as Record<string, string>;
  const pickStep = dialog.querySelector<HTMLElement>('[data-student-step="pick"]')!;
  const form = dialog.querySelector<HTMLFormElement>('[data-student-step="form"]')!;
  const list = dialog.querySelector<HTMLUListElement>('[data-student-list]')!;
  const template = dialog.querySelector<HTMLTemplateElement>('[data-student-card]')!;
  const error = dialog.querySelector<HTMLElement>('[data-student-error]')!;
  const nameInput = form.querySelector<HTMLInputElement>('input[name="name"]')!;
  const gradeSelect = form.querySelector<HTMLSelectElement>('select[name="grade"]')!;
  const addButton = dialog.querySelector<HTMLButtonElement>('[data-student-add]')!;
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-student-close]')!;
  const backButton = dialog.querySelector<HTMLButtonElement>('[data-student-back]')!;
  const saveButton = dialog.querySelector<HTMLButtonElement>('[data-student-save]')!;

  applyLook(readActiveStudent());
  if (!signedInAccountId()) return;

  let students: ActiveStudent[] = [];
  let max = 4;
  /** True while the family must name or choose a student before playing. */
  let required = false;
  let hero = 'tomi';
  let skin = 'light';

  const showError = (message: string) => {
    error.textContent = message;
    error.hidden = !message;
  };

  const pressHero = () => {
    form.querySelectorAll<HTMLElement>('[data-student-hero]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.studentHero === hero)));
    form.querySelectorAll<HTMLElement>('[data-student-skin]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.studentSkin === skin)));
  };
  form.querySelectorAll<HTMLElement>('[data-student-hero]').forEach((button) =>
    button.addEventListener('click', () => { hero = button.dataset.studentHero || hero; pressHero(); }));
  form.querySelectorAll<HTMLElement>('[data-student-skin]').forEach((button) =>
    button.addEventListener('click', () => { skin = button.dataset.studentSkin || skin; pressHero(); }));

  const open = () => {
    if (!dialog.open) dialog.showModal();
  };

  const showForm = (first: boolean) => {
    pickStep.hidden = true;
    form.hidden = false;
    form.querySelector<HTMLElement>('[data-student-form-title]')!.textContent = first ? copy.firstTitle : copy.addTitle;
    const text = form.querySelector<HTMLElement>('[data-student-form-text]')!;
    text.textContent = copy.firstText;
    text.hidden = !first;
    backButton.hidden = first;
    nameInput.value = '';
    nameInput.removeAttribute('aria-invalid');
    gradeSelect.value = readActiveStudent()?.grade || 'grade-1';
    showError('');
    pressHero();
    open();
    nameInput.focus();
  };

  const showPicker = () => {
    form.hidden = true;
    pickStep.hidden = false;
    const current = readActiveStudent();
    list.replaceChildren(...students.map((student) => {
      const item = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
      const card = item.querySelector<HTMLButtonElement>('button')!;
      card.dataset.heroSkin = student.skin;
      item.querySelectorAll<HTMLElement>('[data-face]').forEach((face) => { face.hidden = face.dataset.face !== student.hero; });
      item.querySelector('[data-student-card-name]')!.textContent = student.name;
      item.querySelector('[data-student-card-grade]')!.textContent = gradeLabels[student.grade] ?? '';
      if (current?.id === student.id) card.setAttribute('aria-current', 'true');
      card.addEventListener('click', () => void choose(student));
      return item;
    }));
    addButton.hidden = students.length >= max;
    closeButton.hidden = required;
    open();
    list.querySelector<HTMLButtonElement>('button')?.focus();
  };

  const choose = async (student: ActiveStudent) => {
    const changed = readActiveStudent()?.id !== student.id;
    setActiveStudent(student);
    applyLook(student);
    required = false;
    if (dialog.open) dialog.close();
    if (!changed) return;
    // The page was drawn with another student's progress: fetch this student's, then redraw.
    await Promise.race([syncNow({ pull: true }), new Promise((resolve) => setTimeout(resolve, 4000))]);
    window.location.reload();
  };

  const load = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/students', { headers: authHeaders(), credentials: 'same-origin' });
      if (!response.ok) return false;
      const data = (await response.json()) as { students?: ActiveStudent[]; max?: number };
      students = Array.isArray(data.students) ? data.students : [];
      max = Number(data.max) || 4;
      return true;
    } catch {
      return false;
    }
  };

  // A required step cannot be dismissed with Escape.
  dialog.addEventListener('cancel', (event) => { if (required) event.preventDefault(); });
  closeButton.addEventListener('click', () => dialog.close());
  backButton.addEventListener('click', () => (students.length ? showPicker() : showForm(true)));
  addButton.addEventListener('click', () => showForm(false));
  // "Add a student" from the Familia hub (familyHub.ts).
  document.addEventListener('mundoki:add-student', async () => {
    if (await load()) showForm(students.length === 0);
  });
  document.getElementById('mk-student-switch')?.addEventListener('click', async () => {
    if (await load()) showPicker();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = nameInput.value.replace(/\s+/g, ' ').trim();
    if (!name || [...name].length > 24) {
      nameInput.setAttribute('aria-invalid', 'true');
      showError(copy.errorName);
      nameInput.focus();
      return;
    }
    saveButton.disabled = true;
    showError('');
    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'same-origin',
        body: JSON.stringify({ name, grade: gradeSelect.value, hero, skin }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 409) return showError(copy.errorLimit);
      if (response.status === 400 && data.field === 'name') return showError(copy.errorName);
      if (!response.ok || !data.student) return showError(copy.errorNetwork);
      const first = students.length === 0;
      students = Array.isArray(data.students) ? data.students : [...students, data.student];
      if (first) adoptSignedOutProgress(data.student.id);
      await choose(data.student as ActiveStudent);
    } catch {
      showError(copy.errorNetwork);
    } finally {
      saveButton.disabled = false;
    }
  });

  // On every page: check the remembered student still belongs to this family, or ask.
  void load().then((ok) => {
    if (!ok) return;
    const current = readActiveStudent();
    const fresh = current ? students.find((student) => student.id === current.id) : undefined;
    if (fresh) {
      if (JSON.stringify(fresh) !== JSON.stringify(current)) { setActiveStudent(fresh); applyLook(fresh); }
      // Once per visit, take what this student solved on other devices (done marks, "continue").
      const pulledKey = `mundoki_pulled:${fresh.id}`;
      try {
        if (!window.sessionStorage.getItem(pulledKey)) {
          window.sessionStorage.setItem(pulledKey, '1');
          void syncNow({ pull: true });
        }
      } catch {
        // No session storage: the next student choice pulls instead.
      }
      return;
    }
    if (current) clearActiveStudent();
    if (students.length === 0) {
      required = true;
      showForm(true);
    } else if (students.length === 1) {
      void choose(students[0]);
    } else {
      required = true;
      showPicker();
    }
  });
}
