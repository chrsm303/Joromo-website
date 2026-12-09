// 1. Live Daily Operating Status Indicator (Top Bar)
function updateStoreStatus() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1-6 = Mon-Sat
  const hour = now.getHours();

  let isOpen = false;
  let statusText = "Closed Now • Opens 8:00 AM";

  if (day === 0) {
    // Sunday: 9:00 AM - 5:00 PM (9 to 17)
    if (hour >= 9 && hour < 17) {
      isOpen = true;
      statusText = "Open Now • Closes at 5:00 PM";
    } else if (hour < 9) {
      statusText = "Closed • Opens Today at 9:00 AM";
    } else {
      statusText = "Closed • Opens Monday at 8:00 AM";
    }
  } else {
    // Monday - Saturday: 8:00 AM - 8:00 PM (8 to 20)
    if (hour >= 8 && hour < 20) {
      isOpen = true;
      statusText = "Open Now • Closes at 8:00 PM";
    } else if (hour < 8) {
      statusText = "Closed • Opens Today at 8:00 AM";
    } else {
      statusText = day === 6 ? "Closed • Opens Sunday at 9:00 AM" : "Closed • Opens Tomorrow at 8:00 AM";
    }
  }

  const badgeEl = document.getElementById("live-status-text");
  const dotEl = document.getElementById("live-status-dot");
  if (badgeEl) badgeEl.textContent = statusText;
  if (dotEl) dotEl.classList.toggle("closed", !isOpen);
}

// 2. OTC Product Catalog Search & Category Filter (products.html)
function setupCatalogFilters() {
  const searchInput = document.getElementById("product-search");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const productCards = document.querySelectorAll(".product-item");
  const noResultsMsg = document.getElementById("no-products-msg");

  if (!searchInput || productCards.length === 0) return;

  let activeCategory = "all";

  function filterProducts() {
    const query = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    productCards.forEach((card) => {
      const category = card.getAttribute("data-category");
      const name = card.getAttribute("data-name").toLowerCase();
      const desc = card.textContent.toLowerCase();

      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesSearch = name.includes(query) || desc.includes(query);

      if (matchesCategory && matchesSearch) {
        card.style.display = "flex";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    if (noResultsMsg) {
      noResultsMsg.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  searchInput.addEventListener("input", filterProducts);

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-filter");
      filterProducts();
    });
  });
}

function renderFeedback(feedbackEl, parts) {
  feedbackEl.textContent = "";
  parts.forEach((part) => {
    if (typeof part === "string") {
      feedbackEl.appendChild(document.createTextNode(part));
    } else if (part && part.strong) {
      const strongEl = document.createElement("strong");
      strongEl.textContent = part.strong;
      feedbackEl.appendChild(strongEl);
    }
  });
  feedbackEl.style.display = "block";
}

function getLocalTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 3. Interactive Forms with Reference Number Generation (contact.html)
function setupForms() {
  // Prescription Refill Form
  const refillForm = document.getElementById("refill-form");
  if (refillForm) {
    refillForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("refill-name").value.trim();
      const rx = document.getElementById("refill-rx").value.trim();
      const delivery = document.getElementById("refill-delivery").checked;
      const refCode = "JC-RX-" + Math.floor(100000 + Math.random() * 900000);

      const feedback = document.getElementById("refill-feedback");
      renderFeedback(feedback, [
        `Thank you, ${name}! Your prescription refill request (RX #${rx}) has been received. Reference ID: `,
        { strong: refCode },
        ". ",
        delivery
          ? "Our team will call you shortly to confirm your senior/home delivery window."
          : "Your medication will be prepared for priority in-store pickup."
      ]);
      refillForm.reset();
    });
  }

  // Health Consultation & Vaccination Scheduler Form
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    const dateInput = document.getElementById("book-date");
    if (dateInput) {
      dateInput.min = getLocalTodayISO();
    }

    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("book-name").value.trim();
      const service = document.getElementById("book-service").value;
      const date = document.getElementById("book-date").value;
      const time = document.getElementById("book-time").value;
      const refCode = "JC-APT-" + Math.floor(1000 + Math.random() * 9000);

      const feedback = document.getElementById("booking-feedback");
      renderFeedback(feedback, [
        `Appointment Confirmed for ${name}! Service: `,
        { strong: service },
        ` on ${date} (${time}). Booking Code: `,
        { strong: refCode },
        "."
      ]);
      bookingForm.reset();
      if (dateInput) {
        dateInput.min = getLocalTodayISO();
      }
    });
  }

  // Pharmacist Direct Q&A Form
  const qaForm = document.getElementById("qa-form");
  if (qaForm) {
    qaForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("qa-name").value.trim();
      const feedback = document.getElementById("qa-feedback");
      renderFeedback(feedback, [
        `Message sent, ${name}! A licensed JoCare Pharmacy pharmacist will respond to your non-emergency inquiry within 2 business hours.`
      ]);
      qaForm.reset();
    });
  }
}

// Initialize on Page Load
document.addEventListener("DOMContentLoaded", () => {
  updateStoreStatus();
  setupCatalogFilters();
  setupForms();
});
