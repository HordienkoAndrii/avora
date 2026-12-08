document.addEventListener("DOMContentLoaded", function () {
  const siteHeader = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".mobile-menu-toggle");
  const navigation = document.querySelector(".main-navigation");

  if (siteHeader && menuToggle && navigation) {
    let lastScrollY = window.scrollY;
    let headerUpdateScheduled = false;

    function updateHeaderVisibility() {
      if (headerUpdateScheduled) return;
      headerUpdateScheduled = true;

      window.requestAnimationFrame(function () {
        headerUpdateScheduled = false;
        const currentScrollY = window.scrollY;

        if (
          navigation.classList.contains("is-open") ||
          currentScrollY <= 8 ||
          currentScrollY < lastScrollY
        ) {
          siteHeader.classList.remove("is-hidden");
        } else if (currentScrollY > lastScrollY) {
          siteHeader.classList.add("is-hidden");
        }

        lastScrollY = currentScrollY;
      });
    }

    window.addEventListener("scroll", updateHeaderVisibility, { passive: true });

    function closeMobileMenu() {
      siteHeader.classList.remove("is-open");
      siteHeader.classList.remove("is-hidden");
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Відкрити меню");
      const isMobile = window.innerWidth <= 820;
      navigation.setAttribute("aria-hidden", String(isMobile));
      navigation.inert = isMobile;
    }

    function toggleMobileMenu() {
      const isOpen = navigation.classList.toggle("is-open");
      siteHeader.classList.toggle("is-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Закрити меню" : "Відкрити меню");
      const isMobile = window.innerWidth <= 820;
      navigation.setAttribute("aria-hidden", String(isMobile && !isOpen));
      navigation.inert = isMobile && !isOpen;
    }

    menuToggle.addEventListener("click", toggleMobileMenu);

    navigation.querySelectorAll("a, [data-modal-target]").forEach(function (item) {
      item.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", function (event) {
      if (
        navigation.classList.contains("is-open") &&
        !siteHeader.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) {
        closeMobileMenu();
      } else {
        const isOpen = navigation.classList.contains("is-open");
        navigation.setAttribute("aria-hidden", String(!isOpen));
        navigation.inert = !isOpen;
      }
    });

    closeMobileMenu();
  }

  const modalTriggers = document.querySelectorAll("[data-modal-target]");
  const calculator = document.querySelector("#cost-calculator");
  const calculatorModal = document.querySelector("#calculator-modal");
  let activeModal = null;
  let lastFocusedElement = null;

  function setBackgroundInert(isInert, modal) {
    Array.from(document.body.children).forEach(function (element) {
      element.inert = isInert && element !== modal;
    });
  }

  function getCalculatorSummary() {
    if (!calculator) {
      return { parameters: "Параметри не вказані", cost: "Приклад розрахунку уточнюється" };
    }
    const area = calculator.querySelector("#area");
    const selectedType = calculator.querySelector('input[name="object-type"]:checked');
    const extras = Array.from(calculator.querySelectorAll('input[name="service[]"]:checked'))
      .map(function (input) {
        const label = input.closest("label");
        return label ? label.textContent.trim().replace(/\s*\(\+\d+%\)/, "") : input.value;
      });
    const value = calculator.querySelector("#cost-value");
    const typeLabel = selectedType && selectedType.closest("label");
    const type = selectedType
      ? (typeLabel ? typeLabel.textContent.trim() : selectedType.value)
      : "Тип не вказаний";
    return {
      parameters: [(area && area.value ? area.value + " м²" : "Площа не вказана"), type].concat(extras).join(" / "),
      cost: value ? "Приклад розрахунку " + value.textContent : "Приклад розрахунку уточнюється"
    };
  }

  function updateCalculatorSummary() {
    if (!calculatorModal || activeModal !== calculatorModal) return;
    const summary = getCalculatorSummary();
    const parameters = calculatorModal.querySelector("#modal-project-parameters");
    const cost = calculatorModal.querySelector("#modal-project-cost");
    if (parameters) parameters.textContent = summary.parameters;
    if (cost) cost.textContent = summary.cost;
  }

  function isCalculatorReady() {
    if (!calculator) {
      console.error("Calculator modal cannot open because the calculator form is missing.");
      return false;
    }

    const area = calculator.querySelector("#area");
    const areaError = calculator.querySelector("#area-error");
    const costOutput = calculator.querySelector("#cost-value");
    const calculatorTrigger = calculator.querySelector('[data-modal-target="#calculator-modal"]');
    const selectedType = calculator.querySelector('input[name="object-type"]:checked');
    const selectedCurrency = calculator.querySelector('input[name="currency"]:checked');
    if (!area || !areaError || !costOutput || !calculatorTrigger) {
      console.error("Calculator modal cannot open because required calculator elements are missing.");
      return false;
    }

    calculator.dispatchEvent(new Event("avora:calculator-validate"));
    if (calculatorTrigger.disabled) {
      if (area.getAttribute("aria-invalid") === "true") {
        area.focus();
      } else if (!selectedType) {
        const typeInput = calculator.querySelector('input[name="object-type"]');
        if (typeInput) typeInput.focus();
      } else if (!selectedCurrency) {
        const currencyInput = calculator.querySelector('input[name="currency"]');
        if (currencyInput) currencyInput.focus();
      }
      return false;
    }

    return true;
  }

  function closeModal() {
    if (!activeModal) return;
    stopModalVideo(activeModal);
    activeModal.classList.remove("is-open");
    activeModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    setBackgroundInert(false);
    if (lastFocusedElement) lastFocusedElement.focus();
    activeModal = null;
  }

  function stopModalVideo(modal) {
    const video = modal.querySelector("[data-case-video]");
    if (!video) return;
    if (!video.dataset.videoSrc) {
      video.dataset.videoSrc = video.getAttribute("src") || "";
    }
    video.setAttribute("src", "about:blank");
  }

  function restoreModalVideo(modal) {
    const video = modal.querySelector("[data-case-video]");
    if (!video || !video.dataset.videoSrc) return;
    video.setAttribute("src", video.dataset.videoSrc);
  }

  function openModal(selector) {
    if (selector === "#calculator-modal" && !isCalculatorReady()) return;

    const modal = document.querySelector(selector);
    if (!modal) return;
    if (activeModal) closeModal();
    activeModal = modal;
    lastFocusedElement = document.activeElement;
    restoreModalVideo(modal);
    if (modal.id === "calculator-modal") updateCalculatorSummary();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    setBackgroundInert(true, modal);
    const closeButton = modal.querySelector(".modal-close");
    if (closeButton) {
      closeButton.focus();
    } else {
      const dialog = modal.querySelector(".modal-dialog");
      if (dialog) dialog.focus();
    }
  }

  modalTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openModal(trigger.dataset.modalTarget);
    });
  });

  document.querySelectorAll("[data-modal-close]").forEach(function (button) {
    button.addEventListener("click", function () {
      const scrollTarget = button.dataset.scrollTarget;
      closeModal();
      if (scrollTarget) {
        const target = document.querySelector(scrollTarget);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  document.addEventListener("keydown", function (event) {
    if (!activeModal) {
      return;
    }

    if (event.key === "Escape") {
      closeModal();
      return;
    }

    if (event.key === "Tab") {
      const dialog = activeModal.querySelector(".modal-dialog");
      const focusable = Array.from(dialog.querySelectorAll(
        "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
      ));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  if (calculator) {
    calculator.addEventListener("input", function () {
      if (activeModal === calculatorModal) {
        updateCalculatorSummary();
      }
    });
  }

  document.addEventListener("avora:form-success", function () {
    openModal("#successModal");
  });
});
