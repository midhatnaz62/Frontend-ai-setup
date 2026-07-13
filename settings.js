/**
 * Settings Form
 * Handles validation, dark mode, reset, and success feedback.
 */

// --- DOM References ---
const form = document.getElementById("settings-form");
const resetBtn = document.getElementById("reset-btn");
const statusEl = document.getElementById("form-status");
const darkModeToggle = document.getElementById("darkMode");

const STORAGE_KEY = "settingsFormData";

// Default form values
const defaultValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  darkMode: false,
};

// --- Utility Functions ---

/** Display a status message below the form */
function showStatus(message, type = "success") {
  statusEl.textContent = message;
  statusEl.className = `form-status ${type}`;
}

/** Clear all inline error messages and invalid styles */
function clearErrors() {
  form.querySelectorAll(".error-message").forEach((el) => {
    el.textContent = "";
  });
  form.querySelectorAll(".invalid").forEach((el) => {
    el.classList.remove("invalid");
    el.removeAttribute("aria-invalid");
  });
}

/** Show an inline error for a specific field */
function setError(fieldName, message) {
  const input = form.elements[fieldName];
  const errorEl = form.querySelector(`[data-for="${fieldName}"]`);

  if (input) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

/** Read current form values */
function getFormData() {
  return {
    fullName: form.fullName.value.trim(),
    email: form.email.value.trim(),
    password: form.password.value,
    confirmPassword: form.confirmPassword.value,
    darkMode: darkModeToggle.checked,
  };
}

/** Populate the form with saved or default values */
function populateForm(data) {
  form.fullName.value = data.fullName || "";
  form.email.value = data.email || "";
  form.password.value = "";
  form.confirmPassword.value = "";
  darkModeToggle.checked = Boolean(data.darkMode);
  applyDarkMode(data.darkMode);
}

/** Apply or remove dark mode on the page */
function applyDarkMode(enabled) {
  document.body.classList.toggle("dark-mode", enabled);
}

// --- Validation ---

/**
 * Validate all required fields.
 * Returns true only if every field passes.
 */
function validate(data) {
  clearErrors();
  let isValid = true;

  // Full Name: required, minimum 2 characters
  if (!data.fullName) {
    setError("fullName", "Full name is required.");
    isValid = false;
  } else if (data.fullName.length < 2) {
    setError("fullName", "Full name must be at least 2 characters.");
    isValid = false;
  }

  // Email: required + valid format
  if (!data.email) {
    setError("email", "Email is required.");
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    setError("email", "Please enter a valid email address.");
    isValid = false;
  }

  // Password: required, minimum 8 characters
  if (!data.password) {
    setError("password", "Password is required.");
    isValid = false;
  } else if (data.password.length < 8) {
    setError("password", "Password must be at least 8 characters.");
    isValid = false;
  }

  // Confirm Password: required + must match
  if (!data.confirmPassword) {
    setError("confirmPassword", "Please confirm your password.");
    isValid = false;
  } else if (data.password !== data.confirmPassword) {
    setError("confirmPassword", "Passwords do not match.");
    isValid = false;
  }

  return isValid;
}

// --- Persistence (excludes passwords for security) ---

function saveSettings(data) {
  const { password, confirmPassword, ...safeData } = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeData));
}

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? { ...defaultValues, ...JSON.parse(saved) } : { ...defaultValues };
}

// --- Event Listeners ---

/** Submit: validate everything, then show success */
form.addEventListener("submit", (event) => {
  event.preventDefault();
  showStatus("");

  const data = getFormData();

  if (!validate(data)) {
    showStatus("Please fix the errors above.", "error");
    return;
  }

  saveSettings(data);
  form.password.value = "";
  form.confirmPassword.value = "";
  showStatus("Settings saved successfully!", "success");
});

/** Reset: restore defaults and clear storage */
resetBtn.addEventListener("click", () => {
  populateForm(defaultValues);
  clearErrors();
  localStorage.removeItem(STORAGE_KEY);
  showStatus("Form has been reset.", "success");
});

/** Dark Mode: apply immediately when toggled */
darkModeToggle.addEventListener("change", () => {
  applyDarkMode(darkModeToggle.checked);
});

/** Clear field error as the user types */
form.querySelectorAll("input").forEach((input) => {
  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) {
      input.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
      const errorEl = form.querySelector(`[data-for="${input.name}"]`);
      if (errorEl) errorEl.textContent = "";
    }
  });
});

// --- Initialize form on page load ---
populateForm(loadSettings());