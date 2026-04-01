const form = document.querySelector("#lead-form");
const submitButton = document.querySelector("#submit-button");
const statusMessage = document.querySelector("#form-status");
const successCard = document.querySelector("#success-card");
const revealElements = document.querySelectorAll(".reveal");
const parallaxElements = document.querySelectorAll("[data-parallax]");
const nameInput = form?.elements.namedItem("name");
const phoneInput = form?.elements.namedItem("phone");
const emailInput = form?.elements.namedItem("email");
const experienceInput = form?.elements.namedItem("experience");

const API_BASE_URL = (window.APP_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
const SUBMIT_URL = API_BASE_URL ? `${API_BASE_URL}/api/submit` : "/api/submit";

const showStatus = (message, type) => {
  statusMessage.textContent = message;
  statusMessage.classList.remove("is-error", "is-success");

  if (type) {
    statusMessage.classList.add(type === "error" ? "is-error" : "is-success");
  }
};

const normalizePhone = (value) => String(value || "").replace(/\D/g, "");

const validateForm = (payload) => {
  if (!payload.name.trim()) {
    return "Please enter your name.";
  }

  if (!payload.phone) {
    return "Please enter your phone number.";
  }

  if (!/^\d{10,15}$/.test(payload.phone)) {
    return "Please enter a valid numeric phone number.";
  }

  if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return "Please enter a valid email address or leave it blank.";
  }

  return "";
};

const setLoading = (loading) => {
  submitButton.disabled = loading;
  submitButton.textContent = loading ? "Submitting..." : "Join Club";
};

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  successCard.hidden = true;

  const payload = {
    name: nameInput?.value.trim() || "",
    phone: normalizePhone(phoneInput?.value),
    email: emailInput?.value.trim() || "",
    experience: experienceInput?.value || "",
  };

  const validationError = validateForm(payload);
  if (validationError) {
    showStatus(validationError, "error");
    return;
  }

  showStatus("", "");
  setLoading(true);

  try {
    const response = await fetch(SUBMIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Something went wrong. Please try again.");
    }

    successCard.hidden = false;
    showStatus(data.message || "Success. Redirecting you to WhatsApp.", "success");
    form.reset();

    if (window.dataLayer) {
      window.dataLayer.push({
        event: "community_join_success",
        experience: payload.experience || "Unknown",
      });
    }

    window.setTimeout(() => {
      window.location.href = data.whatsappRedirect;
    }, 1200);
  } catch (error) {
    showStatus(error.message || "Unable to submit right now. Please try again.", "error");

    if (window.dataLayer) {
      window.dataLayer.push({
        event: "community_join_error",
      });
    }
  } finally {
    setLoading(false);
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.18,
  }
);

revealElements.forEach((element) => revealObserver.observe(element));

const updateParallax = () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  parallaxElements.forEach((element, index) => {
    const rect = element.getBoundingClientRect();
    const distanceFromCenter = rect.top + rect.height / 2 - window.innerHeight / 2;
    const offset = distanceFromCenter * -0.018 * (index % 2 === 0 ? 1 : 0.65);

    element.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
  });
};

window.addEventListener("scroll", updateParallax, { passive: true });
window.addEventListener("resize", updateParallax);
updateParallax();
