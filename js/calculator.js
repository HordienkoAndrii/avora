(function () {
  "use strict";

  function initCalculator() {
    const form = document.querySelector("#cost-calculator");
    const areaInput = document.querySelector("#area");
    const areaError = document.querySelector("#area-error");
    const costOutput = document.querySelector("#cost-value");
    const calculateButton = form && form.querySelector('[data-modal-target="#calculator-modal"]');
    const calculatorModal = document.querySelector("#calculator-modal");
    const modalParameters = document.querySelector("#modal-project-parameters");
    const modalCost = document.querySelector("#modal-project-cost");
    const rateStatus = document.querySelector("[data-rate-status]");
    const usdRateDisplay = document.querySelector('[data-rate-display="USD"]');
    const eurRateDisplay = document.querySelector('[data-rate-display="EUR"]');

    if (!form || !areaInput || !areaError || !costOutput) {
      console.error("Calculator cannot initialize: required form, area, error, or output element is missing.");
      return;
    }
    if (!calculateButton) {
      console.warn("Calculator modal trigger is missing; the estimate will remain available.");
    }

    const fallbackRates = { USD: 1, EUR: 0.92, UAH: 41.5 };
    const rates = Object.assign({}, fallbackRates);
    const currencyConfig = {
      USD: { symbol: "$", locale: "en-US", suffix: false },
      EUR: { symbol: "€", locale: "en-US", suffix: false },
      UAH: { symbol: "₴", locale: "uk-UA", suffix: true }
    };
    const numberFormatters = {
      USD: new Intl.NumberFormat("en-US"),
      EUR: new Intl.NumberFormat("en-US"),
      UAH: new Intl.NumberFormat("uk-UA")
    };
    const areaFormatter = new Intl.NumberFormat("uk-UA", {
      maximumFractionDigits: 2
    });
    const rateFormatter = new Intl.NumberFormat("uk-UA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    function getCurrency() {
      const selectedCurrency = form.querySelector('input[name="currency"]:checked');
      return selectedCurrency && Object.prototype.hasOwnProperty.call(currencyConfig, selectedCurrency.value)
        ? selectedCurrency.value
        : null;
    }

    function formatAmount(amount, currency) {
      const config = currencyConfig[currency];
      const formattedAmount = numberFormatters[currency].format(amount);
      return config.suffix
        ? formattedAmount + " " + config.symbol
        : config.symbol + formattedAmount;
    }

    function getObjectType() {
      const selectedType = form.querySelector('input[name="object-type"]:checked');
      if (!selectedType) {
        return { label: "Тип об'єкта не вибрано", rate: null };
      }

      const rate = Number(selectedType.dataset.rate);
      const isKnownType = selectedType.value === "residential" || selectedType.value === "commercial";
      return {
        label: selectedType.value === "commercial"
          ? "Комерційне"
          : isKnownType ? "Житлове" : "Тип об'єкта не вибрано",
        rate: isKnownType && Number.isFinite(rate) && rate > 0 ? rate : null
      };
    }

    function getAreaError(area, rawValue) {
      if (rawValue === "") {
        return "Введіть площу об'єкта.";
      }
      if (!Number.isFinite(area)) {
        return "Введіть коректне числове значення площі.";
      }

      const configuredMin = areaInput.min ? Number(areaInput.min) : 20;
      const configuredMax = areaInput.max ? Number(areaInput.max) : 10000;
      const min = Number.isFinite(configuredMin) ? configuredMin : 20;
      const max = Number.isFinite(configuredMax) ? configuredMax : 10000;
      if (min > max) {
        return "Налаштування діапазону площі некоректні.";
      }
      if (Number.isFinite(min) && area < min) {
        return getAreaRangeError(min, max);
      }
      if (Number.isFinite(max) && area > max) {
        return getAreaRangeError(min, max);
      }
      if (areaInput.validity && areaInput.validity.stepMismatch) {
        const step = areaInput.step && areaInput.step !== "any"
          ? Number(areaInput.step)
          : 1;
        const stepMessage = Number.isFinite(step) && step > 0
          ? "Площа має бути кратною " + areaFormatter.format(step) + " м²."
          : "Введіть площу з допустимою точністю.";
        return stepMessage;
      }
      if (areaInput.validity && !areaInput.validity.valid) {
        return "Введіть коректне значення площі.";
      }
      return "";
    }

    function getAreaRangeError(min, max) {
      function formatLimit(value) {
        return areaFormatter.format(value).replace(/[\u00a0\u202f]/g, " ");
      }

      return "Введіть коректну площу від " +
        formatLimit(min) +
        " до " +
        formatLimit(max) +
        " м².";
    }

    function setAreaError(message) {
      areaInput.setAttribute("aria-invalid", "true");
      areaInput.style.borderColor = "#f87171";
      if (calculateButton) {
        calculateButton.disabled = true;
      }
      if (areaError) {
        if (areaError.textContent !== message) {
          areaError.textContent = message;
        }
      }
    }

    function clearAreaError() {
      areaInput.setAttribute("aria-invalid", "false");
      areaInput.style.removeProperty("border-color");
      if (calculateButton) {
        calculateButton.disabled = false;
      }
      if (areaError) {
        areaError.textContent = "";
      }
    }

    function updateModal(area, objectType, costText, isAreaValid, isEstimate) {
      if (!calculatorModal || !calculatorModal.classList.contains("is-open")) {
        return;
      }
      if (modalParameters) {
        const areaLabel = isAreaValid ? areaFormatter.format(area) + " м²" : "—";
        modalParameters.textContent = areaLabel + " / " + objectType.label;
      }
      if (modalCost) {
        modalCost.textContent = isEstimate
          ? "Приклад розрахунку " + costText
          : costText;
      }
    }

    function calculateCost() {
      const rawValue = areaInput.value.trim();
      const area = areaInput.valueAsNumber;
      const areaErrorMessage = getAreaError(area, rawValue);
      const objectType = getObjectType();

      if (areaErrorMessage) {
        setAreaError(areaErrorMessage);
        costOutput.textContent = "Введіть коректну площу";
        updateModal(area, objectType, "Введіть коректну площу", false, false);
        return;
      }

      clearAreaError();

      const currency = getCurrency();
      if (!Number.isFinite(objectType.rate) || !currency) {
        const message = !Number.isFinite(objectType.rate)
          ? "Оберіть тип об'єкта для розрахунку."
          : "Оберіть валюту розрахунку.";
        if (calculateButton) {
          calculateButton.disabled = true;
        }
        costOutput.textContent = message;
        updateModal(area, objectType, message, true, false);
        return;
      }

      let extrasValid = true;
      const extras = Array.from(
        form.querySelectorAll('input[name="service[]"]:checked')
      ).reduce(function (total, checkbox) {
        const multiplier = Number(checkbox.dataset.multiplier);
        if (!Number.isFinite(multiplier) || multiplier < 0) {
          extrasValid = false;
          return total;
        }
        return total + multiplier;
      }, 0);
      if (!extrasValid) {
        const message = "Не вдалося прочитати параметри додаткових послуг.";
        if (calculateButton) {
          calculateButton.disabled = true;
        }
        costOutput.textContent = message;
        updateModal(area, objectType, message, true, false);
        return;
      }

      if (!Number.isFinite(rates[currency]) || rates[currency] <= 0) {
        const message = "Курс обраної валюти тимчасово недоступний.";
        if (calculateButton) {
          calculateButton.disabled = true;
        }
        costOutput.textContent = message;
        updateModal(area, objectType, message, true, false);
        return;
      }

      const minimumUsd = Math.round(area * objectType.rate * (1 + extras));
      const maximumUsd = Math.round(minimumUsd * 1.2);
      const minimum = Math.round(minimumUsd * rates[currency]);
      const maximum = Math.round(maximumUsd * rates[currency]);

      if (
        !Number.isFinite(minimumUsd) ||
        !Number.isFinite(maximumUsd) ||
        !Number.isFinite(minimum) ||
        !Number.isFinite(maximum)
      ) {
        costOutput.textContent = "Не вдалося виконати розрахунок";
        if (calculateButton) {
          calculateButton.disabled = true;
        }
        updateModal(area, objectType, "Не вдалося виконати розрахунок", true, false);
        return;
      }

      const result = formatAmount(minimum, currency) + " – " + formatAmount(maximum, currency);
      costOutput.textContent = result;
      if (calculateButton) {
        calculateButton.disabled = false;
      }
      updateModal(area, objectType, result, true, true);
    }

    function updateRateInformer(usdToUah, eurToUah, status) {
      if (usdRateDisplay) {
        usdRateDisplay.textContent = rateFormatter.format(usdToUah) + " ₴";
      }
      if (eurRateDisplay) {
        eurRateDisplay.textContent = rateFormatter.format(eurToUah) + " ₴";
      }
      if (rateStatus) {
        rateStatus.textContent = status;
      }
    }

    async function loadExchangeRates() {
      const endpoint = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json";

      try {
        const response = await fetch(endpoint, {
          headers: { Accept: "application/json" }
        });
        if (!response.ok) {
          throw new Error("NBU exchange-rate request failed: " + response.status);
        }

        const exchangeRates = await response.json();
        const usdEntry = Array.isArray(exchangeRates)
          ? exchangeRates.find(function (entry) { return entry.cc === "USD"; })
          : null;
        const eurEntry = Array.isArray(exchangeRates)
          ? exchangeRates.find(function (entry) { return entry.cc === "EUR"; })
          : null;

        if (
          !usdEntry ||
          !eurEntry ||
          !Number.isFinite(usdEntry.rate) ||
          usdEntry.rate <= 0 ||
          !Number.isFinite(eurEntry.rate) ||
          eurEntry.rate <= 0
        ) {
          throw new Error("NBU exchange-rate response is incomplete or invalid");
        }

        const eurUsdRate = eurEntry.rate / usdEntry.rate;
        if (!Number.isFinite(eurUsdRate) || eurUsdRate <= 0) {
          throw new Error("NBU exchange-rate conversion is invalid");
        }

        rates.UAH = usdEntry.rate;
        rates.EUR = eurUsdRate;
        updateRateInformer(
          usdEntry.rate,
          eurEntry.rate,
          "Курс НБУ, дата: " + (usdEntry.exchangedate || "сьогодні")
        );
        calculateCost();
      } catch (error) {
        rates.UAH = fallbackRates.UAH;
        rates.EUR = fallbackRates.EUR;
        updateRateInformer(
          fallbackRates.UAH,
          fallbackRates.UAH / fallbackRates.EUR,
          "Орієнтовний fallback-курс, НБУ недоступний"
        );
        console.warn("Не вдалося завантажити курс НБУ. Використано fallback-значення.", error);
        calculateCost();
      }
    }

    form.addEventListener("input", function (event) {
      if (event.target === areaInput) {
        calculateCost();
      }
    });
    form.addEventListener("change", function (event) {
      if (event.target !== areaInput) {
        calculateCost();
      }
    });
    form.addEventListener("avora:calculator-validate", calculateCost);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      calculateCost();
    });

    updateRateInformer(
      fallbackRates.UAH,
      fallbackRates.UAH / fallbackRates.EUR,
      "Fallback-курс до оновлення даних НБУ"
    );
    calculateCost();
    loadExchangeRates();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCalculator, { once: true });
  } else {
    initCalculator();
  }
}());
