// Where the SMS sign-up form sends its data.
// Paste a form endpoint here (for example a free Formspree form: https://formspree.io/f/xxxxxxx).
// While it is empty, the form will not collect anything and tells the visitor to call instead.
const FORM_ENDPOINT = "https://formspree.io/f/xkjbpjwp";

// Where the home page contact form sends its messages (a separate form endpoint, same idea).
const CONTACT_ENDPOINT = "https://formspree.io/f/mjyrpgdv";

// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

// Footer year
document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

// SMS opt-in form
const form = document.getElementById("sms-form");
if (form) {
  const consent = document.getElementById("sms-consent");
  const submit = document.getElementById("sms-submit");
  const msg = document.getElementById("form-msg");

  const show = (text, ok) => {
    msg.textContent = text;
    msg.className = "form-msg " + (ok ? "ok" : "err");
  };

  consent.addEventListener("change", () => (submit.disabled = !consent.checked));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const first = form.first_name.value.trim();
    const last = form.last_name.value.trim();
    const phone = form.phone.value.replace(/[^\d+]/g, "");

    if (!first || !last) return show("Please enter your first and last name.", false);
    if (phone.replace(/\D/g, "").length < 10) return show("Please enter a valid mobile phone number.", false);
    if (!consent.checked) return show("Please check the box to agree to receive text messages.", false);

    if (!FORM_ENDPOINT) {
      return show("Online sign-up isn't active yet. Please call (201) 771-0333 or email michael@michaelorealty.us to sign up for text alerts.", false);
    }

    submit.disabled = true;
    submit.textContent = "Submitting…";
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      data.consent_text = consent.nextElementSibling.textContent.replace(/\s+/g, " ").trim();
      data.consent_timestamp = new Date().toISOString();
      data.page = location.href;
      data._subject = "Text alerts sign-up: " + first + " " + last;
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      show("Thank you! You're signed up. Reply STOP to any message to opt out.", true);
    } catch {
      show("Something went wrong. Please try again, or call (201) 771-0333 to sign up.", false);
    } finally {
      submit.textContent = "Sign Up for Text Alerts";
      submit.disabled = !consent.checked;
    }
  });
}

// Contact form
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const submit = document.getElementById("contact-submit");
  const msg = document.getElementById("contact-msg");
  const field = (name) => contactForm.elements[name];

  const show = (text, ok) => {
    msg.textContent = text;
    msg.className = "form-msg " + (ok ? "ok" : "err");
  };
  const fail = (text, name) => {
    show(text, false);
    field(name).focus();
  };

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (field("_gotcha").value) return; // filled in only by bots

    if (!field("name").value.trim()) return fail("Please enter your name.", "name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field("email").value.trim())) return fail("Please enter a valid email address.", "email");
    if (!field("message").value.trim()) return fail("Please enter a message.", "message");

    if (!CONTACT_ENDPOINT) {
      return show("Online messages aren't active yet. Please call (201) 771-0333 or email michael@michaelorealty.us.", false);
    }

    submit.disabled = true;
    submit.textContent = "Sending…";
    try {
      const data = Object.fromEntries(new FormData(contactForm).entries());
      delete data._gotcha;
      data._subject = "Website message from " + data.name.trim();
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status);
      contactForm.reset();
      show("Thank you! Your message was sent. We'll get back to you soon.", true);
    } catch {
      show("Something went wrong. Please try again, or call (201) 771-0333.", false);
    } finally {
      submit.textContent = "Send Message";
      submit.disabled = false;
    }
  });
}
