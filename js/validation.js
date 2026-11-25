// Vanilla JavaScript validation for AVORA modal forms.
document.addEventListener("DOMContentLoaded", function () {
  const phoneRegex = /^\+380\d{9}$/;
  const telegramRegex = /^@[A-Za-z0-9_]{4,32}$/;
  const nameRegex = /^[A-Za-zА-Яа-яІіЇїЄєҐґ'’ -]{2,50}$/;

  function showError(input, errorId, message) {
    const error = document.getElementById(errorId);

    input.setAttribute("aria-invalid", "true");
    input.classList.remove("border-green-500");
    input.classList.add("border-red-500");

    if (error) {
      error.textContent = message;
      error.setAttribute("role", "alert");
      error.classList.remove("hidden");
    }
  }

  function showSuccess(input, errorId) {
    const error = document.getElementById(errorId);

    input.setAttribute("aria-invalid", "false");
    input.classList.remove("border-red-500");
    input.classList.add("border-green-500");

    if (error) {
      error.textContent = "";
      error.removeAttribute("role");
      error.classList.add("hidden");
    }
  }

  function validateName(input, errorId) {
    const value = input.value.trim();

    if (!value) {
      showError(input, errorId, "Введіть ваше ім’я.");
      return false;
    }

    if (/[^A-Za-zА-Яа-яІіЇїЄєҐґ'’ -]/.test(value)) {
      showError(input, errorId, "Ім’я може містити лише літери, дефіс та апостроф (без цифр і спецсимволів).");
      return false;
    }

    if (value.length < 2) {
      showError(input, errorId, "Ім’я повинно містити мінімум 2 літери.");
      return false;
    }

    if (!nameRegex.test(value)) {
      showError(input, errorId, "Ім’я повинно містити не більше 50 символів.");
      return false;
    }

    showSuccess(input, errorId);
    return true;
  }

  function validatePhone(input, errorId) {
    if (!phoneRegex.test(input.value.trim())) {
      showError(input, errorId, "Введіть номер у форматі +380XXXXXXXXX.");
      return false;
    }

    showSuccess(input, errorId);
    return true;
  }

  function normalizePhoneInput(input) {
    const rawValue = input.value.trim();
    if (!rawValue) {
      input.value = "";
      input.setSelectionRange(0, 0);
      return;
    }

    if (rawValue === "+380") {
      input.setSelectionRange(4, 4);
      return;
    }

    let digits = rawValue.replace(/\D/g, "");
    if (!digits) {
      input.value = "+380";
      input.setSelectionRange(4, 4);
      return;
    }

    if (digits.startsWith("380")) {
      digits = digits.slice(3);
    } else if (digits.startsWith("0")) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, 9);
    input.value = digits ? "+380" + digits : "+380";
    input.setSelectionRange(input.value.length, input.value.length);
  }

  function validateTelegram(input, errorId) {
    const value = input.value.trim();

    if (!value) {
      input.setAttribute("aria-invalid", "false");
      input.classList.remove("border-red-500", "border-green-500");
      const error = document.getElementById(errorId);
      if (error) {
        error.textContent = "";
        error.removeAttribute("role");
        error.classList.add("hidden");
      }
      return true;
    }

    if (!telegramRegex.test(value)) {
      showError(input, errorId, "Введіть нікнейм у форматі @nickname від 4 до 32 символів.");
      return false;
    }

    showSuccess(input, errorId);
    return true;
  }

  function validateSelect(input, errorId) {
    if (input.required && !input.value) {
      showError(input, errorId, "Оберіть напрям проєктування.");
      return false;
    }

    showSuccess(input, errorId);
    return true;
  }

  function validateMessage(input, errorId) {
    if (input.required && !input.value.trim()) {
      showError(input, errorId, "Додайте короткий коментар.");
      return false;
    }

    showSuccess(input, errorId);
    return true;
  }

  function validateAgreement(input, errorId) {
    if (!input.checked) {
      showError(input, errorId, "Необхідно підтвердити згоду.");
      return false;
    }

    showSuccess(input, errorId);
    return true;
  }

  function validateField(input) {
    if (!input) return true;

    const errorId = input.getAttribute("aria-describedby");
    let valid = true;

    if (input.type === "checkbox") {
      valid = validateAgreement(input, errorId);
    } else if (input.tagName === "SELECT") {
      valid = validateSelect(input, errorId);
    } else if (input.tagName === "TEXTAREA") {
      valid = validateMessage(input, errorId);
    } else if (input.name === "phone") {
      valid = validatePhone(input, errorId);
    } else if (input.name === "telegram") {
      valid = validateTelegram(input, errorId);
    } else if (input.name === "name") {
      valid = validateName(input, errorId);
    }

    return valid;
  }

  function validateForm(form) {
    let firstInvalid = null;

    const validations = [
      [form.querySelector("#calculator-name, #consultation-name"), "calculator-name-error"],
      [form.querySelector("#calculator-phone, #consultation-phone"), "calculator-phone-error"],
      [form.querySelector("#calculator-telegram"), "calculator-telegram-error"],
      [form.querySelector("#consultation-direction"), "consultation-direction-error"],
      [form.querySelector("#consultation-comment"), "consultation-comment-error"],
      [form.querySelector("#calculator-consent, #consultation-consent"), "calculator-consent-error"]
    ];

    validations.forEach(function ([input, fallbackErrorId]) {
      if (!input) return;

      const errorId = input.getAttribute("aria-describedby") || fallbackErrorId;
      if (!input.hasAttribute("aria-describedby") && errorId) {
        input.setAttribute("aria-describedby", errorId);
      }

      const valid = validateField(input);

      if (!valid && !firstInvalid) {
        firstInvalid = input;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }

    return true;
  }

  function resetValidationState(form) {
    form.reset();

    form.querySelectorAll("input, select, textarea").forEach(function (input) {
      input.setAttribute("aria-invalid", "false");
      input.classList.remove("border-red-500", "border-green-500");
    });

    form.querySelectorAll(".error-msg").forEach(function (error) {
      error.textContent = "";
      error.classList.add("hidden");
    });
  }

  ["calculatorForm", "consultationForm"].forEach(function (formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    const fields = form.querySelectorAll("input, select, textarea");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validateForm(form)) return;

      resetValidationState(form);

      document.dispatchEvent(new CustomEvent("avora:form-success", {
        detail: { formId: formId }
      }));
    });

    fields.forEach(function (input) {
      if (input.name === "phone") {
        input.addEventListener("keydown", function (event) {
          if (
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            event.key === "ArrowLeft" ||
            event.key === "ArrowRight" ||
            event.key === "Tab" ||
            event.key === "Home" ||
            event.key === "End"
          ) {
            return;
          }

          const cursorStart = Math.max(4, input.selectionStart);
          const cursorEnd = Math.max(4, input.selectionEnd);

          if (event.key === "Backspace") {
            if (input.selectionStart <= 4) {
              event.preventDefault();
            }
            return;
          }

          if (event.key === "Delete") {
            if (input.selectionStart < 4) {
              event.preventDefault();
            }
            return;
          }

          if (/^\d$/.test(event.key)) {
            event.preventDefault();

            const localDigits = input.value.startsWith("+380")
              ? input.value.slice(4)
              : "";
            const start = cursorStart - 4;
            const end = cursorEnd - 4;

            if (end === start && localDigits.length >= 9 && start >= 9) {
              event.preventDefault();
              input.setSelectionRange(input.value.length, input.value.length);
              return;
            }

            const nextDigits = (
              localDigits.slice(0, start) +
              event.key +
              localDigits.slice(end)
            ).slice(0, 9);

            input.value = "+380" + nextDigits;
            const nextCursor = Math.min(4 + start + 1, input.value.length);
            input.setSelectionRange(nextCursor, nextCursor);
            validateField(input);
            return;
          }

          if (event.key !== "+" && event.key.length === 1) {
            event.preventDefault();
          }
        });
      }

      input.addEventListener("input", function () {
        if (input.name === "name") {
          input.value = input.value.replace(/[^A-Za-zА-Яа-яІіЇїЄєҐґ'’ -]/g, "");
        }
        if (input.name === "phone") normalizePhoneInput(input);
        validateField(input);
      });

      if (input.tagName === "SELECT" || input.type === "checkbox") {
        input.addEventListener("change", function () {
          validateField(input);
        });
      }

      input.addEventListener("blur", function () {
        if (input.name === "phone") normalizePhoneInput(input);
        validateField(input);
      });
    });
  });
});