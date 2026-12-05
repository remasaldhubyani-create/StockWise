// Form checks in the browser (PHP checks again on the server).
// Each function returns a message, or "" when the form is OK.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Fay
export function validateLogin(email, password) {
  if (email.trim() === "" || password === "") {
    return "Please fill all fields";
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return "This email is not valid (example: name@mail.com)";
  }
  return "";
}

// Fay
export function validateSignup(name, email, password) {
  if (name.trim() === "" || email.trim() === "" || password === "") {
    return "Please fill all fields";
  }
  if (name.trim().length < 3) {
    return "Name must be at least 3 letters";
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return "This email is not valid (example: name@mail.com)";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  return "";
}

// Renad
// checkQuantity is false when editing: the quantity only changes with Stock In / Out
export function validateProduct(form, checkQuantity = true) {
  if (form.name.trim() === "" || form.categoryId === "" || form.minQuantity === "" ||
      form.expiryDate === "" || (checkQuantity && form.quantity === "")) {
    return "Please fill all fields";
  }
  if (form.name.trim().length > 100) {
    return "The name is too long (100 letters at most)";
  }
  if (checkQuantity && (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 0)) {
    return "Quantity must be a whole number (0 or more)";
  }
  if (!Number.isInteger(Number(form.minQuantity)) || Number(form.minQuantity) < 0) {
    return "Minimum must be a whole number (0 or more)";
  }
  return "";
}

// Renad
export function validateCategory(name) {
  if (name.trim() === "") {
    return "Please enter the category name";
  }
  if (name.trim().length < 2) {
    return "The name must be at least 2 letters";
  }
  if (name.trim().length > 50) {
    return "The name is too long (50 letters at most)";
  }
  return "";
}

// Remas
export function validateAmount(amount) {
  const n = Number(amount);
  if (amount === "" || !Number.isInteger(n) || n <= 0) {
    return "Enter a whole number greater than 0";
  }
  return "";
}
