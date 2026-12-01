document.addEventListener("DOMContentLoaded", function () {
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

  if (document.querySelector(gallerySelector)) {
    if (!window.Fancybox) {
      console.error("Fancybox v5 is required to initialize the AVORA project gallery.");
    } else {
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
    }
  }

  const testimonialsSlider = document.querySelector(".reviews-swiper");

  if (!testimonialsSlider) {
    return;
  }

  const testimonialsSection = testimonialsSlider.closest("#testimonials");

  if (!testimonialsSection) {
    return;
  }

  if (!window.Swiper) {
    console.error("Swiper.js is required to initialize the testimonials slider.");
    return;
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
});
