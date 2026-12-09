/* ==========================================================================
   MIS XV - DELFI | Lógica Principal
   ========================================================================== */

(() => {
  // Configuración principal
  const EVENT_DATE = new Date("2027-03-26T21:00:00-03:00").getTime();
  const WHATSAPP_NUMBER = "5491131314009"; // +54 9 11 3131-4009

  // Elementos del DOM
  const welcomeOverlay = document.getElementById("welcome-overlay");
  const enterBtn = document.getElementById("enter-btn");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const iconPause = document.getElementById("icon-pause");
  const iconPlay = document.getElementById("icon-play");

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const rsvpForm = document.getElementById("rsvp-form");
  const guestFirstNameInput = document.getElementById("guest-first-name");
  const guestLastNameInput = document.getElementById("guest-last-name");
  const attendanceSelect = document.getElementById("attendance");
  const guestsCountGroup = document.getElementById("guests-count-group");
  const guestsCountSelect = document.getElementById("guests-count");
  const dietaryInput = document.getElementById("dietary");
  const formError = document.getElementById("form-error");

  /* ------------------------------------------------------------------------
     1. MÚSICA Y PANTALLA DE BIENVENIDA
     ------------------------------------------------------------------------ */
  function updateMusicUI(isPlaying) {
    if (isPlaying) {
      iconPause.classList.remove("hidden");
      iconPlay.classList.add("hidden");
      musicToggle.classList.add("is-playing");
      musicToggle.setAttribute("aria-label", "Pausar música");
    } else {
      iconPause.classList.add("hidden");
      iconPlay.classList.remove("hidden");
      musicToggle.classList.remove("is-playing");
      musicToggle.setAttribute("aria-label", "Reproducir música");
    }
  }

  function playMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.65;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => updateMusicUI(true))
        .catch(() => {
          // Si todavía no se cargó el archivo MP3 o el navegador bloqueó el audio
          updateMusicUI(false);
        });
    }
  }

  enterBtn.addEventListener("click", () => {
    welcomeOverlay.classList.add("is-hidden");
    document.body.classList.remove("no-scroll");
    playMusic();
  });

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      playMusic();
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  });

  // Estado inicial del botón de música
  updateMusicUI(false);

  /* ------------------------------------------------------------------------
     2. CUENTA REGRESIVA EN VIVO
     ------------------------------------------------------------------------ */
  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = EVENT_DATE - now;

    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     3. ANIMACIONES AL HACER SCROLL
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     4. FORMULARIO RSVP -> MENSAJE PREARMADO EN WHATSAPP
     ------------------------------------------------------------------------ */
  attendanceSelect.addEventListener("change", () => {
    const isAttending = attendanceSelect.value.startsWith("Sí");
    guestsCountGroup.style.display = isAttending ? "block" : "none";
  });

  rsvpForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.textContent = "";

    const firstName = guestFirstNameInput.value.trim();
    const lastName = guestLastNameInput.value.trim();
    const attendance = attendanceSelect.value;
    const isAttending = attendance.startsWith("Sí");
    const guestsCount = guestsCountSelect.value;
    const dietary = dietaryInput.value.trim();

    if (!firstName) {
      formError.textContent = "Por favor, ingresá tu nombre.";
      guestFirstNameInput.focus();
      return;
    }

    if (!lastName) {
      formError.textContent = "Por favor, ingresá tu apellido.";
      guestLastNameInput.focus();
      return;
    }

    const fullName = `${firstName} ${lastName}`;

    const lines = [
      "*CONFIRMACIÓN DE ASISTENCIA*",
      "_Mis XV · Delfi_",
      "────────────────────",
      `• *Nombre:* ${fullName}`,
      `• *Asistencia:* ${attendance}`,
    ];

    if (isAttending) {
      const label = guestsCount === "1" ? "1 persona" : `${guestsCount} personas`;
      lines.push(`• *Cantidad:* ${label}`);
    }

    if (dietary) {
      lines.push(`• *Comentarios / Menú:* ${dietary}`);
    }

    lines.push("────────────────────");

    const message = encodeURIComponent(lines.join("\n"));
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });

  /* ------------------------------------------------------------------------
     5. TARJETA 3D DE REGALOS (GIRO + COPIAR CBU / ALIAS)
     ------------------------------------------------------------------------ */
  const giftsFlipCard = document.getElementById("gifts-flip-card");
  const flipToBankBtn = document.getElementById("flip-to-bank");
  const flipToFrontBtn = document.getElementById("flip-to-front");
  const copyButtons = document.querySelectorAll(".btn-copy");

  if (flipToBankBtn && giftsFlipCard) {
    flipToBankBtn.addEventListener("click", () => {
      giftsFlipCard.classList.add("is-flipped");
    });
  }

  if (flipToFrontBtn && giftsFlipCard) {
    flipToFrontBtn.addEventListener("click", () => {
      giftsFlipCard.classList.remove("is-flipped");
    });
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const valueToCopy = btn.getAttribute("data-copy");
      if (!valueToCopy) return;

      const textEl = btn.querySelector(".copy-text");
      const copyIcon = btn.querySelector(".copy-icon");
      const checkIcon = btn.querySelector(".check-icon");
      const originalText = textEl ? textEl.textContent : "";

      const showCopied = () => {
        if (textEl) textEl.textContent = "¡Copiado!";
        if (copyIcon) copyIcon.classList.add("hidden");
        if (checkIcon) checkIcon.classList.remove("hidden");
        btn.classList.add("is-copied");
        setTimeout(() => {
          if (textEl) textEl.textContent = originalText;
          if (copyIcon) copyIcon.classList.remove("hidden");
          if (checkIcon) checkIcon.classList.add("hidden");
          btn.classList.remove("is-copied");
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(valueToCopy).then(showCopied).catch(() => {
          fallbackCopy(valueToCopy);
          showCopied();
        });
      } else {
        fallbackCopy(valueToCopy);
        showCopied();
      }
    });
  });
})();

