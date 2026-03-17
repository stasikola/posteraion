document.addEventListener("DOMContentLoaded", function () {
  const camera = document.querySelector(".camera");
  const gif = document.querySelector(".gif");
  const sec10 = document.querySelector(".sec10");
  const basket = document.querySelector(".basket");
  const doors = document.querySelectorAll(".door");
  const sec2 = document.querySelector(".sec2");
  const sec9 = document.querySelector(".sec9");
  const scrollDoor = document.querySelector(".scroll-door");
  const fotoCamera = document.querySelector(".FotoCamera");
  const foto = document.querySelector(".foto");
  const eye = document.querySelector(".eye");
  const caseta = document.querySelector(".caseta");
  const audio = document.querySelector("audio");

  // ----- ПЕРЕМЕННЫЕ ДЛЯ КАМЕРЫ -----
  let isDragging = false;
  let startX, startY, startLeft, startTop;
  let currentX, currentY;
  let isInBasket = false;

  // ----- ПЕРЕМЕННЫЕ ДЛЯ ФОТОКАМЕРЫ -----
  let isDraggingFoto = false;
  let startFotoX, startFotoY, startFotoLeft, startFotoTop;
  let currentFotoX, currentFotoY;
  let isFotoInBasket = false;

  // ----- ПЕРЕМЕННЫЕ ДЛЯ ГЛАЗА -----
  let isDraggingEye = false;
  let startEyeX, startEyeY, startEyeLeft, startEyeTop;
  let currentEyeX, currentEyeY;
  let isEyeInBasket = false;

  // ----- ПЕРЕМЕННЫЕ ДЛЯ КАСЕТЫ -----
  let isDraggingCaseta = false;
  let startCasetaX, startCasetaY, startCasetaLeft, startCasetaTop;
  let currentCasetaX, currentCasetaY;
  let isCasetaInBasket = false;
  let isAudioPlaying = false;

  // Сохраняем исходные CSS значения для касеты (исправлено под ваш CSS)
  const originalCasetaStyle = {
    position: "relative",
    top: "-6vw",
    left: "5vw", // Изменено с 15vw на 5vw
  };

  // ----- НАЧАЛЬНЫЕ СТИЛИ (НЕ МЕНЯЕМ ПОЗИЦИИ) -----
  camera.style.cursor = "grab";
  camera.style.zIndex = "15";
  camera.style.userSelect = "none";

  fotoCamera.style.cursor = "grab";
  fotoCamera.style.zIndex = "15";
  fotoCamera.style.userSelect = "none";

  eye.style.cursor = "grab";
  eye.style.zIndex = "15";
  eye.style.userSelect = "none";

  caseta.style.cursor = "grab";
  caseta.style.zIndex = "15";
  caseta.style.userSelect = "none";

  // ----- ФИКСАЦИЯ ДВЕРЕЙ ПО СКРОЛЛУ (СЕКЦИИ 2 -> 9) -----
  function updateDoorsPosition() {
    if (!sec2 || !sec9 || !scrollDoor || doors.length === 0) return;

    const viewportCenter = window.scrollY + window.innerHeight / 2;
    const scrollDoorTop = scrollDoor.getBoundingClientRect().top + window.scrollY;
    const sec2Rect = sec2.getBoundingClientRect();
    const sec9Rect = sec9.getBoundingClientRect();
    const sec2Mid = sec2Rect.top + window.scrollY + sec2Rect.height / 2;
    const sec9Mid = sec9Rect.top + window.scrollY + sec9Rect.height / 2;

    if (viewportCenter >= sec2Mid && viewportCenter <= sec9Mid) {
      doors.forEach((door) => {
        door.classList.add("is-fixed");
        door.style.top = "";
      });
    } else {
      const targetCenter =
        viewportCenter < sec2Mid ? sec2Mid : sec9Mid;
      const targetTop = targetCenter - scrollDoorTop;
      doors.forEach((door) => {
        door.classList.remove("is-fixed");
        door.style.top = `${targetTop}px`;
      });
    }
  }

  window.addEventListener("scroll", updateDoorsPosition);
  window.addEventListener("resize", updateDoorsPosition);
  updateDoorsPosition();

  function moveIntoBasket(el) {
    const basketRect = basket.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const left = elRect.left - basketRect.left;
    const top = elRect.top - basketRect.top;

    basket.appendChild(el);
    el.style.position = "absolute";
    el.style.left = left + "px";
    el.style.top = top + "px";
    el.style.transform = "none";
    el.style.zIndex = "10";
  }

  // ----- ФУНКЦИЯ ПОКАЗА ГИФКИ (для камеры) -----
  camera.addEventListener("click", function (e) {
    e.stopPropagation();
    if (isInBasket) return;

    gif.classList.add("show");
    sec10.classList.add("dimmed");

    camera.style.zIndex = "9";
    fotoCamera.style.zIndex = "9";
    eye.style.zIndex = "9";
    caseta.style.zIndex = "9";
  });

  // ----- ФУНКЦИЯ ПОКАЗА ФОТО (для фотокамеры) -----
  fotoCamera.addEventListener("click", function (e) {
    e.stopPropagation();
    if (isFotoInBasket) return;

    foto.classList.add("show");
    sec10.classList.add("dimmed");

    camera.style.zIndex = "9";
    fotoCamera.style.zIndex = "9";
    eye.style.zIndex = "9";
    caseta.style.zIndex = "9";
  });

  // ----- ФУНКЦИЯ ДЛЯ ГЛАЗА (клик) -----
  eye.addEventListener("click", function (e) {
    e.stopPropagation();
    if (isEyeInBasket) return;
    console.log("Глаз нажат");
  });

  // ----- ЗАКРЫТИЕ ГИФКИ/ФОТО -----
  function closeAll() {
    gif.classList.remove("show");
    foto.classList.remove("show");
    sec10.classList.remove("dimmed");

    setItemZIndex(camera);
    setItemZIndex(fotoCamera);
    setItemZIndex(eye);
    setItemZIndex(caseta);
  }
  function setItemZIndex(el) {
    if (el.classList.contains("in-basket")) {
      el.style.zIndex = "10";
    } else {
      el.style.zIndex = "15";
    }
  }

  sec10.addEventListener("click", function (e) {
    if (
      !e.target.classList.contains("gif") &&
      !e.target.closest(".gif") &&
      !e.target.classList.contains("foto") &&
      !e.target.closest(".foto")
    ) {
      closeAll();
    }
  });

  gif.addEventListener("click", function (e) {
    e.stopPropagation();
  });

  foto.addEventListener("click", function (e) {
    e.stopPropagation();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sec10.classList.contains("dimmed")) {
      closeAll();
    }
  });

  // ----- DRAG AND DROP ДЛЯ КАМЕРЫ -----
  camera.addEventListener("mousedown", startDrag);
  camera.addEventListener("touchstart", startDrag, { passive: false });

  function startDrag(e) {
    e.preventDefault();
    e.stopPropagation();

    if (sec10.classList.contains("dimmed")) return;
    if (isInBasket) return;

    isDragging = true;
    camera.style.cursor = "grabbing";

    if (e.type === "mousedown") {
      startX = e.clientX;
      startY = e.clientY;
    } else {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }

    const rect = camera.getBoundingClientRect();
    startLeft = rect.left;
    startTop = rect.top;

    document.addEventListener("mousemove", onDrag);
    document.addEventListener("mouseup", stopDrag);
    document.addEventListener("touchmove", onDrag, { passive: false });
    document.addEventListener("touchend", stopDrag);
  }

  function onDrag(e) {
    if (!isDragging) return;
    e.preventDefault();

    if (e.type === "mousemove") {
      currentX = e.clientX;
      currentY = e.clientY;
    } else {
      currentX = e.touches[0].clientX;
      currentY = e.touches[0].clientY;
    }

    const dx = currentX - startX;
    const dy = currentY - startY;

    camera.style.left = startLeft + dx + "px";
    camera.style.top = startTop + dy + "px";
    camera.style.position = "fixed";
  }

  function stopDrag(e) {
    if (!isDragging) return;

    const cameraRect = camera.getBoundingClientRect();
    const basketRect = basket.getBoundingClientRect();

    const intersects = !(
      cameraRect.right < basketRect.left ||
      cameraRect.left > basketRect.right ||
      cameraRect.bottom < basketRect.top ||
      cameraRect.top > basketRect.bottom
    );

    if (intersects) {
      isInBasket = true;
      camera.classList.add("in-basket");
      camera.style.cursor = "default";
      moveIntoBasket(camera);
    } else {
      resetCameraPosition();
    }

    isDragging = false;

    document.removeEventListener("mousemove", onDrag);
    document.removeEventListener("mouseup", stopDrag);
    document.removeEventListener("touchmove", onDrag);
    document.removeEventListener("touchend", stopDrag);
  }

  function resetCameraPosition() {
    camera.style.position = "relative";
    camera.style.left = "";
    camera.style.top = "";
    camera.style.cursor = "grab";
    camera.classList.remove("in-basket");
    isInBasket = false;
  }

  // ----- DRAG AND DROP ДЛЯ ФОТОКАМЕРЫ -----
  fotoCamera.addEventListener("mousedown", startFotoDrag);
  fotoCamera.addEventListener("touchstart", startFotoDrag, { passive: false });

  function startFotoDrag(e) {
    e.preventDefault();
    e.stopPropagation();

    if (sec10.classList.contains("dimmed")) return;
    if (isFotoInBasket) return;

    isDraggingFoto = true;
    fotoCamera.style.cursor = "grabbing";

    if (e.type === "mousedown") {
      startFotoX = e.clientX;
      startFotoY = e.clientY;
    } else {
      startFotoX = e.touches[0].clientX;
      startFotoY = e.touches[0].clientY;
    }

    const rect = fotoCamera.getBoundingClientRect();
    startFotoLeft = rect.left;
    startFotoTop = rect.top;

    document.addEventListener("mousemove", onFotoDrag);
    document.addEventListener("mouseup", stopFotoDrag);
    document.addEventListener("touchmove", onFotoDrag, { passive: false });
    document.addEventListener("touchend", stopFotoDrag);
  }

  function onFotoDrag(e) {
    if (!isDraggingFoto) return;
    e.preventDefault();

    if (e.type === "mousemove") {
      currentFotoX = e.clientX;
      currentFotoY = e.clientY;
    } else {
      currentFotoX = e.touches[0].clientX;
      currentFotoY = e.touches[0].clientY;
    }

    const dx = currentFotoX - startFotoX;
    const dy = currentFotoY - startFotoY;

    fotoCamera.style.left = startFotoLeft + dx + "px";
    fotoCamera.style.top = startFotoTop + dy + "px";
    fotoCamera.style.position = "fixed";
  }

  function stopFotoDrag(e) {
    if (!isDraggingFoto) return;

    const fotoRect = fotoCamera.getBoundingClientRect();
    const basketRect = basket.getBoundingClientRect();

    const intersects = !(
      fotoRect.right < basketRect.left ||
      fotoRect.left > basketRect.right ||
      fotoRect.bottom < basketRect.top ||
      fotoRect.top > basketRect.bottom
    );

    if (intersects) {
      isFotoInBasket = true;
      fotoCamera.classList.add("in-basket");
      fotoCamera.style.cursor = "default";
      moveIntoBasket(fotoCamera);
    } else {
      resetFotoCameraPosition();
    }

    isDraggingFoto = false;

    document.removeEventListener("mousemove", onFotoDrag);
    document.removeEventListener("mouseup", stopFotoDrag);
    document.removeEventListener("touchmove", onFotoDrag);
    document.removeEventListener("touchend", stopFotoDrag);
  }

  function resetFotoCameraPosition() {
    fotoCamera.style.position = "relative";
    fotoCamera.style.left = "";
    fotoCamera.style.top = "";
    fotoCamera.style.cursor = "grab";
    fotoCamera.classList.remove("in-basket");
    isFotoInBasket = false;
  }

  // ----- DRAG AND DROP ДЛЯ ГЛАЗА -----
  eye.addEventListener("mousedown", startEyeDrag);
  eye.addEventListener("touchstart", startEyeDrag, { passive: false });

  function startEyeDrag(e) {
    e.preventDefault();
    e.stopPropagation();

    if (sec10.classList.contains("dimmed")) return;
    if (isEyeInBasket) return;

    isDraggingEye = true;
    eye.style.cursor = "grabbing";

    if (e.type === "mousedown") {
      startEyeX = e.clientX;
      startEyeY = e.clientY;
    } else {
      startEyeX = e.touches[0].clientX;
      startEyeY = e.touches[0].clientY;
    }

    const rect = eye.getBoundingClientRect();
    startEyeLeft = rect.left;
    startEyeTop = rect.top;

    document.addEventListener("mousemove", onEyeDrag);
    document.addEventListener("mouseup", stopEyeDrag);
    document.addEventListener("touchmove", onEyeDrag, { passive: false });
    document.addEventListener("touchend", stopEyeDrag);
  }

  function onEyeDrag(e) {
    if (!isDraggingEye) return;
    e.preventDefault();

    if (e.type === "mousemove") {
      currentEyeX = e.clientX;
      currentEyeY = e.clientY;
    } else {
      currentEyeX = e.touches[0].clientX;
      currentEyeY = e.touches[0].clientY;
    }

    const dx = currentEyeX - startEyeX;
    const dy = currentEyeY - startEyeY;

    eye.style.left = startEyeLeft + dx + "px";
    eye.style.top = startEyeTop + dy + "px";
    eye.style.position = "fixed";
  }

  function stopEyeDrag(e) {
    if (!isDraggingEye) return;

    const eyeRect = eye.getBoundingClientRect();
    const basketRect = basket.getBoundingClientRect();

    const intersects = !(
      eyeRect.right < basketRect.left ||
      eyeRect.left > basketRect.right ||
      eyeRect.bottom < basketRect.top ||
      eyeRect.top > basketRect.bottom
    );

    if (intersects) {
      isEyeInBasket = true;
      eye.classList.add("in-basket");
      eye.style.cursor = "default";
      moveIntoBasket(eye);
    } else {
      resetEyePosition();
    }

    isDraggingEye = false;

    document.removeEventListener("mousemove", onEyeDrag);
    document.removeEventListener("mouseup", stopEyeDrag);
    document.removeEventListener("touchmove", onEyeDrag);
    document.removeEventListener("touchend", stopEyeDrag);
  }

  function resetEyePosition() {
    eye.style.position = "relative";
    eye.style.left = "";
    eye.style.top = "";
    eye.style.cursor = "grab";
    eye.classList.remove("in-basket");
    isEyeInBasket = false;
  }

  // ----- КАСЕТА - ПЕРЕТАСКИВАНИЕ И ЗВУК -----
  console.log("Касета найдена:", caseta);
  console.log("Аудио найдено:", audio);

  // ----- ФУНКЦИЯ ДЛЯ ЗВУКА КАСЕТЫ (ТОЛЬКО ПО КЛИКУ) -----
  caseta.addEventListener("click", function (e) {
    e.stopPropagation();
    console.log("Клик по касете");

    if (isCasetaInBasket) {
      console.log("Касета в корзине - звук не играет");
      return;
    }

    if (isAudioPlaying) {
      audio.pause();
      isAudioPlaying = false;
      console.log("Аудио выключено");
    } else {
      audio.play();
      isAudioPlaying = true;
      console.log("Аудио включено");
    }
  });

  // ----- ПЕРЕТАСКИВАНИЕ КАСЕТЫ -----
  caseta.addEventListener("mousedown", startCasetaDrag);
  caseta.addEventListener("touchstart", startCasetaDrag, { passive: false });

  function startCasetaDrag(e) {
    e.preventDefault();
    e.stopPropagation();

    console.log("mousedown на касете");

    if (sec10.classList.contains("dimmed")) return;
    if (isCasetaInBasket) return;

    isDraggingCaseta = true;
    caseta.style.cursor = "grabbing";

    if (e.type === "mousedown") {
      startCasetaX = e.clientX;
      startCasetaY = e.clientY;
    } else {
      startCasetaX = e.touches[0].clientX;
      startCasetaY = e.touches[0].clientY;
    }

    const rect = caseta.getBoundingClientRect();
    startCasetaLeft = rect.left;
    startCasetaTop = rect.top;

    document.addEventListener("mousemove", onCasetaDrag);
    document.addEventListener("mouseup", stopCasetaDrag);
    document.addEventListener("touchmove", onCasetaDrag, { passive: false });
    document.addEventListener("touchend", stopCasetaDrag);
  }

  function onCasetaDrag(e) {
    if (!isDraggingCaseta) return;
    e.preventDefault();

    if (e.type === "mousemove") {
      currentCasetaX = e.clientX;
      currentCasetaY = e.clientY;
    } else {
      currentCasetaX = e.touches[0].clientX;
      currentCasetaY = e.touches[0].clientY;
    }

    const dx = currentCasetaX - startCasetaX;
    const dy = currentCasetaY - startCasetaY;

    caseta.style.position = "fixed";
    caseta.style.left = startCasetaLeft + dx + "px";
    caseta.style.top = startCasetaTop + dy + "px";
    caseta.style.transform = "none";
  }

  function stopCasetaDrag(e) {
    if (!isDraggingCaseta) return;

    console.log("Конец перетаскивания");

    const casetaRect = caseta.getBoundingClientRect();
    const basketRect = basket.getBoundingClientRect();

    const intersects = !(
      casetaRect.right < basketRect.left ||
      casetaRect.left > basketRect.right ||
      casetaRect.bottom < basketRect.top ||
      casetaRect.top > basketRect.bottom
    );

    if (intersects) {
      console.log("Касета в корзине!");
      isCasetaInBasket = true;
      caseta.classList.add("in-basket");
      caseta.style.cursor = "default";
      moveIntoBasket(caseta);

      if (isAudioPlaying) {
        audio.pause();
        isAudioPlaying = false;
      }
    } else {
      console.log("Касета НЕ в корзине, возвращаем на место");
      resetCasetaPosition();
    }

    isDraggingCaseta = false;

    document.removeEventListener("mousemove", onCasetaDrag);
    document.removeEventListener("mouseup", stopCasetaDrag);
    document.removeEventListener("touchmove", onCasetaDrag);
    document.removeEventListener("touchend", stopCasetaDrag);
  }

  function resetCasetaPosition() {
    console.log("Сброс позиции касеты");

    caseta.style.position = originalCasetaStyle.position;
    caseta.style.left = originalCasetaStyle.left;
    caseta.style.top = originalCasetaStyle.top;
    caseta.style.transform = "";
    caseta.style.cursor = "grab";
    caseta.classList.remove("in-basket");
    isCasetaInBasket = false;
  }

  // ----- ОБНОВЛЕНИЕ ПОЗИЦИИ ПРИ РЕСАЙЗЕ -----
  window.addEventListener("resize", function () {
    // Камера
    if (isInBasket) {
      clampToBasket(camera);
    }

    // Фотокамера
    if (isFotoInBasket) {
      clampToBasket(fotoCamera);
    }

    // Глаз
    if (isEyeInBasket) {
      clampToBasket(eye);
    }

    // Касета
    if (isCasetaInBasket) {
      clampToBasket(caseta);
    }
  });

  function clampToBasket(el) {
    const basketRect = basket.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const maxLeft = Math.max(0, basketRect.width - elRect.width);
    const maxTop = Math.max(0, basketRect.height - elRect.height);
    const currentLeft = el.offsetLeft;
    const currentTop = el.offsetTop;
    const newLeft = Math.min(Math.max(currentLeft, 0), maxLeft);
    const newTop = Math.min(Math.max(currentTop, 0), maxTop);

    if (newLeft !== currentLeft) el.style.left = newLeft + "px";
    if (newTop !== currentTop) el.style.top = newTop + "px";
  }

  // ----- ЗАПРЕТ СТАНДАРТНОГО DRAG -----
  camera.addEventListener("dragstart", (e) => e.preventDefault());
  fotoCamera.addEventListener("dragstart", (e) => e.preventDefault());
  eye.addEventListener("dragstart", (e) => e.preventDefault());
  caseta.addEventListener("dragstart", (e) => e.preventDefault());
});

// ПРОСТОЙ ПЛАВНЫЙ СКРОЛЛ ДЛЯ ВСЕГО BODY
document.addEventListener("DOMContentLoaded", function () {
  // Включаем плавный скролл для всей страницы
  document.documentElement.style.scrollBehavior = "smooth";

  // Скролл по клику на любую секцию (кроме .sec10)
  document
    .querySelectorAll(
      ".sec1, .sec2, .sec3, .sec4, .sec5, .sec6, .sec7, .sec8, .sec9",
    )
    .forEach((section) => {
      section.addEventListener("click", function () {
        const nextSection = this.nextElementSibling;
        if (nextSection && nextSection.classList.contains("sec")) {
          nextSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      });
    });
});
