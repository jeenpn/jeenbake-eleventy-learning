const contactForm = document.querySelector("#contactForm");
const submitButton = document.querySelector("#submitButton");
const formMessage = document.querySelector("#formMessage");

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

contactForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const formData = {
    name: contactForm.name.value.trim(),
    email: contactForm.email.value.trim(),
    company: contactForm.company.value.trim(),
    service: contactForm.service.value.trim(),
    message: contactForm.message.value.trim(),
  };

  // Validate required fields
  if (!formData.name || !formData.email || !formData.message) {
    showMessage("Please fill in all required fields.", "error");
    return;
  }

  if (!isValidEmail(formData.email)) {
    showMessage("Please enter a valid email address.", "error");
    return;
  }

  // Update UI
  submitButton.disabled = true;
  const originalText = submitButton.textContent;
  submitButton.textContent = "Sending...";
  
  formMessage.style.display = "none";
  formMessage.className = "form-message";

  try {
    // Use absolute URL - works better across all browsers
    const url = window.location.origin + "/send-mail.php";
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(formData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result.success) {
      showMessage("✅ Thank you! Your message has been sent successfully.", "success");
      contactForm.reset();
    } else {
      showMessage(result.error || "Something went wrong. Please try again.", "error");
    }

  } catch (error) {
    console.error("Contact form error:", error);
    showMessage("⚠️ Unable to send message. Please try again or contact us directly at services@jeenbake.com", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalText;
  }
});

function showMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
  formMessage.style.display = "block";
  
  setTimeout(() => formMessage.classList.add('show'), 10);

  if (type === "success") {
    setTimeout(() => {
      formMessage.classList.remove('show');
      setTimeout(() => {
        formMessage.style.display = 'none';
      }, 300);
    }, 5000);
  }
}