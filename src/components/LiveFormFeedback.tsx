import { useEffect } from "react";

type FormField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const SKIP_TYPES = new Set([
  "hidden",
  "checkbox",
  "radio",
  "range",
  "color",
  "file",
  "submit",
  "button",
  "reset",
]);

function isTrackableField(target: EventTarget | null): target is FormField {
  if (
    !(target instanceof HTMLInputElement) &&
    !(target instanceof HTMLTextAreaElement) &&
    !(target instanceof HTMLSelectElement)
  ) {
    return false;
  }
  if (target.disabled || target.readOnly) return false;
  if (target instanceof HTMLInputElement && SKIP_TYPES.has(target.type)) {
    return false;
  }
  if (target.dataset.noLiveFeedback === "true") return false;
  return Boolean(target.closest("form"));
}

function getFeedbackMessage(field: FormField): { state: "valid" | "invalid" | "idle"; text: string } {
  const value = field.value.trim();

  if (!value) {
    if (field.required) {
      return { state: "invalid", text: "This field is required." };
    }
    return { state: "idle", text: "" };
  }

  if (!field.checkValidity()) {
    if (field instanceof HTMLInputElement && field.type === "email") {
      return { state: "invalid", text: "Please enter a valid email address." };
    }
    if (field instanceof HTMLInputElement && field.type === "url") {
      return { state: "invalid", text: "Please enter a valid URL." };
    }
    if (field.validity.tooShort) {
      const min = "minLength" in field ? field.minLength : 0;
      return {
        state: "invalid",
        text: `Use at least ${min} characters (${value.length}/${min}).`,
      };
    }
    if (field.validity.tooLong) {
      const max = "maxLength" in field ? field.maxLength : 0;
      return {
        state: "invalid",
        text: `Keep under ${max} characters.`,
      };
    }
    if (field.validity.patternMismatch) {
      return {
        state: "invalid",
        text: field.title || "Please match the required format.",
      };
    }
    return {
      state: "invalid",
      text: field.validationMessage || "Please check this value.",
    };
  }

  const maxLen =
    field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
      ? field.maxLength
      : -1;
  if (maxLen > 0) {
    return { state: "valid", text: `Looks good · ${field.value.length}/${maxLen}` };
  }

  return { state: "valid", text: "Looks good" };
}

function getOrCreateFeedbackNode(field: FormField): HTMLSpanElement {
  const next = field.nextElementSibling;
  if (next instanceof HTMLSpanElement && next.dataset.liveFeedbackFor === "field") {
    return next;
  }
  const span = document.createElement("span");
  span.dataset.liveFeedbackFor = "field";
  span.className = "live-field-feedback";
  span.setAttribute("role", "status");
  span.setAttribute("aria-live", "polite");
  field.insertAdjacentElement("afterend", span);
  return span;
}

function updateFieldFeedback(field: FormField) {
  const { state, text } = getFeedbackMessage(field);

  if (state === "idle") {
    field.removeAttribute("data-feedback");
    field.removeAttribute("aria-invalid");
    const next = field.nextElementSibling;
    if (next instanceof HTMLSpanElement && next.dataset.liveFeedbackFor === "field") {
      next.remove();
    }
    return;
  }

  field.dataset.feedback = state;
  if (state === "invalid") {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }

  const node = getOrCreateFeedbackNode(field);
  node.dataset.state = state;
  node.textContent = text;
}

function clearFormFeedback(form: HTMLFormElement) {
  form.querySelectorAll("[data-feedback]").forEach((el) => {
    el.removeAttribute("data-feedback");
    el.removeAttribute("aria-invalid");
  });
  form.querySelectorAll("[data-live-feedback-for='field']").forEach((el) => {
    el.remove();
  });
}

export function LiveFormFeedback() {
  useEffect(() => {
    const handleInput = (event: Event) => {
      if (isTrackableField(event.target)) {
        updateFieldFeedback(event.target);
      }
    };

    const handleBlur = (event: Event) => {
      if (isTrackableField(event.target)) {
        updateFieldFeedback(event.target);
      }
    };

    const handleChange = (event: Event) => {
      if (isTrackableField(event.target)) {
        updateFieldFeedback(event.target);
      }
    };

    const handleReset = (event: Event) => {
      if (event.target instanceof HTMLFormElement) {
        clearFormFeedback(event.target);
      }
    };

    document.addEventListener("input", handleInput, true);
    document.addEventListener("blur", handleBlur, true);
    document.addEventListener("change", handleChange, true);
    document.addEventListener("reset", handleReset, true);

    return () => {
      document.removeEventListener("input", handleInput, true);
      document.removeEventListener("blur", handleBlur, true);
      document.removeEventListener("change", handleChange, true);
      document.removeEventListener("reset", handleReset, true);
    };
  }, []);

  return null;
}
