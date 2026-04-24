const API_URL = "http://localhost:3000/api/registrations";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\-\s\d]{7,20}$/;

export function initRegistrationModal() {
  const modalOverlay = document.getElementById("registrationModal");
  const closeButton = document.getElementById("registrationModalClose");
  const form = document.getElementById("registrationForm");
  const eventIdInput = document.getElementById("eventIdInput");
  const eventLabel = document.getElementById("registrationEventLabel");
  const message = document.getElementById("registrationMessage");
  const submitButton = form?.querySelector("button[type='submit']");
  const nameInput = document.getElementById("nameInput");
  const emailInput = document.getElementById("emailInput");
  const phoneInput = document.getElementById("phoneInput");
  const cards = [...document.querySelectorAll(".event-card")];
  const body = document.body;

  if (
    !modalOverlay ||
    !closeButton ||
    !form ||
    !eventIdInput ||
    !eventLabel ||
    !message ||
    !submitButton ||
    !nameInput ||
    !emailInput ||
    !phoneInput ||
    cards.length === 0
  ) {
    return;
  }

  let activeTrigger = null;

  const hideMessage = () => {
    message.textContent = "";
    message.classList.add("hidden");
    message.classList.remove("is-error", "is-success");
  };

  const showMessage = (text, type) => {
    message.textContent = text;
    message.classList.remove("hidden");
    message.classList.toggle("is-error", type === "error");
    message.classList.toggle("is-success", type === "success");
  };

  const openModal = (eventId, eventTitle, trigger) => {
    activeTrigger = trigger;
    eventIdInput.value = eventId;
    eventLabel.textContent = eventTitle;
    hideMessage();
    form.reset();
    eventIdInput.value = eventId;
    modalOverlay.classList.remove("hidden");
    modalOverlay.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
    nameInput.focus();
  };

  const closeModal = () => {
    modalOverlay.classList.add("hidden");
    modalOverlay.setAttribute("aria-hidden", "true");
    body.classList.remove("modal-open");
    hideMessage();
    if (activeTrigger) activeTrigger.focus();
  };

  cards.forEach((card) => {
    const trigger = card.querySelector(".link-btn");
    const title = card.querySelector("h3")?.textContent?.trim();
    const eventId = card.dataset.eventId;
    if (!trigger || !title || !eventId) return;

    trigger.addEventListener("click", () => {
      openModal(eventId, title, trigger);
    });
  });

  closeButton.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (event) => {
    if (event.target === modalOverlay) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalOverlay.classList.contains("hidden")) {
      closeModal();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessage();

    const payload = {
      eventId: eventIdInput.value.trim(),
      name: nameInput.value.trim(),
      email: emailInput.value.trim().toLowerCase(),
      phone: phoneInput.value.trim(),
    };

    if (!payload.name || !payload.email || !payload.phone || !payload.eventId) {
      showMessage("Please fill in all required fields.", "error");
      return;
    }
    if (!EMAIL_RE.test(payload.email)) {
      showMessage("Please provide a valid email address.", "error");
      return;
    }
    if (!PHONE_RE.test(payload.phone)) {
      showMessage("Please provide a valid phone number.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        showMessage(data?.error || "Registration failed. Please try again.", "error");
        return;
      }

      showMessage("You are registered. Check your email for details.", "success");
      form.reset();
      eventIdInput.value = payload.eventId;
    } catch {
      showMessage("Cannot connect to registration service.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit registration";
    }
  });
}
