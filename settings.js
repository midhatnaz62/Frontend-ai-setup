const form = document.getElementById("settings-form");
const resetBtn = document.getElementById("reset-btn");
const statusEl = document.getElementById("form-status");
const STORAGE_KEY = "userSettings";

const defaultValues = {
  fullName: "",
  email: "",
  bio: "",
  theme: "light",
  language: "en",
  notifications: false,
  newsletter: false,
  password: "",
  confirmPassword: "",
};

function showStatus(message, type = "success") {
  statusEl.textContent = message;
  statusEl.className = `form-status ${type}`;
}

function clearErrors() {
  form.querySelectorAll(".error-message").forEach((el) => {
    el.textContent = "";
  });
  form.querySelectorAll(".invalid").forEach((el) => {
    el.classList.remove("invalid");
  });
}

function setError(fieldName, message) {
  const input = form.elements[fieldName];
  const errorEl = form.querySelector(`[data-for="${fieldName}"]`);

  if (input) input.classList.add("invalid");
  if (errorEl) errorEl.textContent = message;
}

function getFormData() {
  return {
    fullName: form.fullName.value.trim(),
    email: form.email.value.trim(),
    bio: form.bio.value.trim(),
    theme: form.theme.value,
    language: form.language.value,
    notifications: form.notifications.checked,
    newsletter: form.newsletter.checked,
    password: form.password.value,
    confirmPassword: form.confirmPassword.value,
  };
}

function populateForm(data) {
  form.fullName.value = data.fullName || "";
  form.email.value = data.email || "";
  form.bio.value = data.bio || "";
  form.theme.value = data.theme || "light";
  form.language.value = data.language || "en";
  form.notifications.checked = Boolean(data.notifications);
  form.newsletter.checked = Boolean(data.newsletter);
  form.password.value = "";
  form.confirmPassword.value = "";
}

function validate(data) {
  clearErrors();
  let isValid = true;

  if (!data.fullName) {
    setError("fullName", "Full name is required.");
    isValid = false;
  }

  if (!data.email) {
    setError("email", "Email is required.");
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    setError("email", "Enter a valid email address.");
    isValid = false;
  }

  if (data.password || data.confirmPassword) {
    if (data.password.length < 8) {
      setError("password", "Password must be at least 8 characters.");
      isValid = false;
    }

    if (data.password !== data.confirmPassword) {
      setError("confirmPassword", "Passwords do not match.");
      isValid = false;
    }
  }

  return isValid;
}

function saveSettings(data) {
  const { password, confirmPassword, ...safeData } = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeData));
}

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? { ...defaultValues, ...JSON.parse(saved) } : { ...defaultValues };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = getFormData();

  if (!validate(data)) {
    showStatus("Please fix the errors above.", "error");
    return;
  }

  saveSettings(data);
  form.password.value = "";
  form.confirmPassword.value = "";
  showStatus("Settings saved successfully.");
});

resetBtn.addEventListener("click", () => {
  populateForm(defaultValues);
  clearErrors();
  localStorage.removeItem(STORAGE_KEY);
  showStatus("Form reset to defaults.");
});

populateForm(loadSettings());