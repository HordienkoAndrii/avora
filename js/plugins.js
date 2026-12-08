document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-embed-url]").forEach(function (button) {
    button.addEventListener("click", function () {
      const embedUrl = new URL(button.dataset.embedUrl, window.location.href);
      const allowedOrigins = [
        "https://www.google.com",
        "https://www.youtube-nocookie.com"
      ];

      if (!allowedOrigins.includes(embedUrl.origin)) {
        console.error("Blocked an embed URL from an unapproved origin:", embedUrl.origin);
        return;
      }

      const frame = document.createElement("iframe");
      frame.src = embedUrl.href;
      frame.title = button.dataset.embedTitle || "Embedded content";
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";

      if (embedUrl.hostname === "www.youtube-nocookie.com") {
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        frame.allowFullscreen = true;
      }

      button.replaceWith(frame);
    });
  });

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error("Failed to load script: " + src));
      };
      document.head.appendChild(script);
    });
  }

  function loadStylesheet(href) {
    return new Promise(function (resolve, reject) {
      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = href;
      stylesheet.onload = resolve;
      stylesheet.onerror = function () {
        reject(new Error("Failed to load stylesheet: " + href));
      };
      document.head.appendChild(stylesheet);
    });
  }

  function observeNearViewport(element, callback, rootMargin) {
    if (!("IntersectionObserver" in window)) {
      callback();
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        callback();
      }
    }, { rootMargin: rootMargin });
    observer.observe(element);
  }

  const typedTarget = document.querySelector("#typed-avora");
  if (typedTarget) {
    if (typeof Typed === "undefined") {
      console.error("Typed.js is required to initialize the AVORA hero text.");
    } else {
      new Typed("#typed-avora", {
        strings: [
          "приватні резиденції на схилі.",
          "панорамні пентхауси у центрі міста.",
          "бутик-готелі з характером простору.",
          "архітектуру світла, тіні та точної геометрії."
        ],
        typeSpeed: 50,
        backSpeed: 30,
        backDelay: 2000,
        loop: true
      });
    }
  }

  const gallerySelector = '[data-fancybox="avora-gallery"]';
  const projectGrid = document.querySelector(".project-grid");

  if (projectGrid && projectGrid.querySelector(gallerySelector)) {
    let fancyboxPromise;
    let fancyboxReady = false;

    function ensureFancybox() {
      if (!fancyboxPromise) {
        fancyboxPromise = Promise.all([
          loadScript("https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js"),
          loadStylesheet("https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css")
        ]).then(function () {
          if (!window.Fancybox) {
            throw new Error("Fancybox v5 did not initialize.");
          }

          window.Fancybox.bind(gallerySelector, {
            Carousel: {
              transition: "fade"
            },
            contentClick: false,
            contentDblClick: false,
            wheel: false,
            Images: {
              zoom: false,
              Panzoom: {
                zoom: false,
                click: false,
                dblClick: false,
                pinchToZoom: false,
                wheel: false,
                maxScale: 1
              }
            },
            Toolbar: {
              display: {
                left: ["infobar"],
                middle: [],
                right: ["slideshow", "fullscreen", "thumbs", "close"]
              }
            },
            showClass: "f-fadeIn"
          });
          fancyboxReady = true;
        });
      }

      return fancyboxPromise;
    }

    function preloadFancybox() {
      ensureFancybox().catch(function (error) {
        console.error("Could not initialize the AVORA project gallery.", error);
      });
    }

    observeNearViewport(projectGrid, preloadFancybox, "600px 0px");
    projectGrid.addEventListener("pointerover", preloadFancybox, { once: true });
    projectGrid.addEventListener("focusin", preloadFancybox, { once: true });
    projectGrid.addEventListener("click", function (event) {
      const link = event.target.closest && event.target.closest(gallerySelector);
      if (!link || fancyboxReady) {
        return;
      }

      event.preventDefault();
      ensureFancybox().then(function () {
        if (link.isConnected) {
          link.click();
        }
      }).catch(function (error) {
        console.error("Could not open the AVORA project gallery.", error);
        window.location.assign(link.href);
      });
    });
  }

  const testimonialsSlider = document.querySelector(".reviews-swiper");
  const testimonialsSection = testimonialsSlider && testimonialsSlider.closest("#testimonials");

  if (!testimonialsSlider || !testimonialsSection) {
    return;
  }

  let swiperPromise;
  let swiperReady = false;

  function ensureSwiper() {
    if (!swiperPromise) {
      swiperPromise = Promise.all([
        loadScript("https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"),
        loadStylesheet("https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css")
      ]).then(function () {
        if (!window.Swiper) {
          throw new Error("Swiper did not initialize.");
        }

        new window.Swiper(testimonialsSlider, {
          slidesPerView: 1,
          spaceBetween: 24,
          loop: true,
          watchOverflow: true,
          autoplay: {
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          },
          keyboard: {
            enabled: true,
            onlyInViewport: true
          },
          pagination: {
            el: testimonialsSlider.querySelector(".swiper-pagination"),
            clickable: true
          },
          navigation: {
            nextEl: testimonialsSection.querySelector(".swiper-button-next"),
            prevEl: testimonialsSection.querySelector(".swiper-button-prev")
          },
          breakpoints: {
            320: {
              slidesPerView: 1
            },
            768: {
              slidesPerView: 2
            },
            1024: {
              slidesPerView: 3
            }
          }
        });
        swiperReady = true;
      });
    }

    return swiperPromise;
  }

  function preloadSwiper() {
    ensureSwiper().catch(function (error) {
      console.error("Could not initialize the AVORA testimonials slider.", error);
    });
  }

  observeNearViewport(testimonialsSection, preloadSwiper, "600px 0px");
  testimonialsSection.addEventListener("pointerover", preloadSwiper, { once: true });
  testimonialsSection.addEventListener("focusin", preloadSwiper, { once: true });
  testimonialsSection.addEventListener("click", function (event) {
    const button = event.target.closest && event.target.closest(".swiper-button-next, .swiper-button-prev");
    if (!button || swiperReady) {
      return;
    }

    const selector = button.classList.contains("swiper-button-next")
      ? ".swiper-button-next"
      : ".swiper-button-prev";
    event.preventDefault();
    ensureSwiper().then(function () {
      const initializedButton = testimonialsSection.querySelector(selector);
      if (initializedButton) {
        initializedButton.click();
      }
    }).catch(function (error) {
      console.error("Could not operate the AVORA testimonials slider.", error);
    });
  });
});
