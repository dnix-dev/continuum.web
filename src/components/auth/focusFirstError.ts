import type { Errors } from "./validation";

/**
 * Moves focus to the first invalid field, in page order, so its error is read
 * out. Call it after the errors have rendered.
 */
export function focusFirstError(form: HTMLFormElement, errors: Errors) {
  const field = Array.from(form.elements).find(
    (element) => errors[element.getAttribute("name") as keyof Errors],
  );
  (field as HTMLElement | undefined)?.focus();
}
