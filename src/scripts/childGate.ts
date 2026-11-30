// Chooses the child playing on this device (see ChildGate.astro and activeChild.ts).
// Signed out: nothing happens. Signed in:
//  - no child yet → the form is required (right after sign-up), and what was played
//    signed out on this browser moves to that first child;
//  - one child → chosen silently; several → "Who is playing?" once per device;
//  - the child button in the header opens the picker to switch or add a child.
// Choosing a child pulls its verified progress from the server, then reloads the page.
import {
  adoptSignedOutProgress,
  clearActiveChild,
  readActiveChild,
  setActiveChild,
  signedInAccountId,
  type ActiveChild,
} from './activeChild';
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

function applyLook(child: ActiveChild | null): void {
  const button = document.getElementById('mk-child-switch');
  const name = document.getElementById('mk-child-name');
  if (child) {
    document.documentElement.dataset.hero = child.hero;
    document.documentElement.dataset.heroSkin = child.skin;
  }
  if (button) button.hidden = !child;
  if (name) name.textContent = child?.name ?? '';
}

export function initChildGate(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-child-gate]');
  if (!dialog) return;
  const copy = JSON.parse(dialog.dataset.copy || '{}') as Copy;
  const gradeLabels = JSON.parse(dialog.dataset.gradeLabels || '{}') as Record<string, string>;
  const pickStep = dialog.querySelector<HTMLElement>('[data-child-step="pick"]')!;
  const form = dialog.querySelector<HTMLFormElement>('[data-child-step="form"]')!;
  const list = dialog.querySelector<HTMLUListElement>('[data-child-list]')!;
  const template = dialog.querySelector<HTMLTemplateElement>('[data-child-card]')!;
  const error = dialog.querySelector<HTMLElement>('[data-child-error]')!;
  const nameInput = form.querySelector<HTMLInputElement>('input[name="name"]')!;
  const gradeSelect = form.querySelector<HTMLSelectElement>('select[name="grade"]')!;
  const addButton = dialog.querySelector<HTMLButtonElement>('[data-child-add]')!;
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-child-close]')!;
  const backButton = dialog.querySelector<HTMLButtonElement>('[data-child-back]')!;
  const saveButton = dialog.querySelector<HTMLButtonElement>('[data-child-save]')!;

  applyLook(readActiveChild());
  if (!signedInAccountId()) return;

  let children: ActiveChild[] = [];
  let max = 4;
  /** True while the family must name or choose a child before playing. */
  let required = false;
  let hero = 'tomi';
  let skin = 'light';

  const showError = (message: string) => {
    error.textContent = message;
    error.hidden = !message;
  };

  const pressHero = () => {
    form.querySelectorAll<HTMLElement>('[data-child-hero]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.childHero === hero)));
    form.querySelectorAll<HTMLElement>('[data-child-skin]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.childSkin === skin)));
  };
  form.querySelectorAll<HTMLElement>('[data-child-hero]').forEach((button) =>
    button.addEventListener('click', () => { hero = button.dataset.childHero || hero; pressHero(); }));
  form.querySelectorAll<HTMLElement>('[data-child-skin]').forEach((button) =>
    button.addEventListener('click', () => { skin = button.dataset.childSkin || skin; pressHero(); }));

  const open = () => {
    if (!dialog.open) dialog.showModal();
  };

  const showForm = (first: boolean) => {
    pickStep.hidden = true;
    form.hidden = false;
    form.querySelector<HTMLElement>('[data-child-form-title]')!.textContent = first ? copy.firstTitle : copy.addTitle;
    const text = form.querySelector<HTMLElement>('[data-child-form-text]')!;
    text.textContent = copy.firstText;
    text.hidden = !first;
    backButton.hidden = first;
    nameInput.value = '';
    nameInput.removeAttribute('aria-invalid');
    gradeSelect.value = readActiveChild()?.grade || 'grade-1';
    showError('');
    pressHero();
    open();
    nameInput.focus();
  };

  const showPicker = () => {
    form.hidden = true;
    pickStep.hidden = false;
    const current = readActiveChild();
    list.replaceChildren(...children.map((child) => {
      const item = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
      const card = item.querySelector<HTMLButtonElement>('button')!;
      card.dataset.heroSkin = child.skin;
      item.querySelectorAll<HTMLElement>('[data-face]').forEach((face) => { face.hidden = face.dataset.face !== child.hero; });
      item.querySelector('[data-child-card-name]')!.textContent = child.name;
      item.querySelector('[data-child-card-grade]')!.textContent = gradeLabels[child.grade] ?? '';
      if (current?.id === child.id) card.setAttribute('aria-current', 'true');
      card.addEventListener('click', () => void choose(child));
      return item;
    }));
    addButton.hidden = children.length >= max;
    closeButton.hidden = required;
    open();
    list.querySelector<HTMLButtonElement>('button')?.focus();
  };

  const choose = async (child: ActiveChild) => {
    const changed = readActiveChild()?.id !== child.id;
    setActiveChild(child);
    applyLook(child);
    required = false;
    if (dialog.open) dialog.close();
    if (!changed) return;
    // The page was drawn with another child's progress: fetch this child's, then redraw.
    await Promise.race([syncNow({ pull: true }), new Promise((resolve) => setTimeout(resolve, 4000))]);
    window.location.reload();
  };

  const load = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/children', { headers: authHeaders(), credentials: 'same-origin' });
      if (!response.ok) return false;
      const data = (await response.json()) as { children?: ActiveChild[]; max?: number };
      children = Array.isArray(data.children) ? data.children : [];
      max = Number(data.max) || 4;
      return true;
    } catch {
      return false;
    }
  };

  // A required step cannot be dismissed with Escape.
  dialog.addEventListener('cancel', (event) => { if (required) event.preventDefault(); });
  closeButton.addEventListener('click', () => dialog.close());
  backButton.addEventListener('click', () => (children.length ? showPicker() : showForm(true)));
  addButton.addEventListener('click', () => showForm(false));
  // "Add a child" from the Familia hub (familyHub.ts).
  document.addEventListener('mundoki:add-child', async () => {
    if (await load()) showForm(children.length === 0);
  });
  document.getElementById('mk-child-switch')?.addEventListener('click', async () => {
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
      const response = await fetch('/api/children', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'same-origin',
        body: JSON.stringify({ name, grade: gradeSelect.value, hero, skin }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 409) return showError(copy.errorLimit);
      if (response.status === 400 && data.field === 'name') return showError(copy.errorName);
      if (!response.ok || !data.child) return showError(copy.errorNetwork);
      const first = children.length === 0;
      children = Array.isArray(data.children) ? data.children : [...children, data.child];
      if (first) adoptSignedOutProgress(data.child.id);
      await choose(data.child as ActiveChild);
    } catch {
      showError(copy.errorNetwork);
    } finally {
      saveButton.disabled = false;
    }
  });

  // On every page: check the remembered child still belongs to this family, or ask.
  void load().then((ok) => {
    if (!ok) return;
    const current = readActiveChild();
    const fresh = current ? children.find((child) => child.id === current.id) : undefined;
    if (fresh) {
      if (JSON.stringify(fresh) !== JSON.stringify(current)) { setActiveChild(fresh); applyLook(fresh); }
      return;
    }
    if (current) clearActiveChild();
    if (children.length === 0) {
      required = true;
      showForm(true);
    } else if (children.length === 1) {
      void choose(children[0]);
    } else {
      required = true;
      showPicker();
    }
  });
}
