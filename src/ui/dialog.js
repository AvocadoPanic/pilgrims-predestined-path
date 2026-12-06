/* Opening a native dialog surface (UI-SPEC "Sheets and Overlays"). This module imports nothing.
   The same steps as the question card's openCard: show the dialog as a modal, then move focus to the first
   target that can take it, so an overflowing body never takes first focus. Does nothing when the dialog is
   missing, already open, or cannot be shown as a modal (an old browser, a render without a DOM). */
export function openDialog(dialog, ...targets) {
  if (!dialog || dialog.open || typeof dialog.showModal !== 'function') return;
  dialog.showModal();
  const first = targets.find((target) => target && typeof target.focus === 'function');
  if (first) first.focus();
}
