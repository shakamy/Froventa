document
  .querySelectorAll(".year")
  .forEach((x) => (x.textContent = new Date().getFullYear()));
const mt = document.getElementById("menuToggle"),
  nav = document.getElementById("mainNav");
if (mt && nav) mt.addEventListener("click", () => nav.classList.toggle("open"));
if (nav)
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) nav.classList.remove("open");
  });
document.querySelectorAll("[data-preview-form]").forEach((form) =>
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const feedback = form.querySelector(".form-feedback");
    const type = form.dataset.previewForm;
    feedback.textContent =
      type === "account"
        ? "Sign-in is not connected yet. Do not enter a real password here."
        : `This ${type === "academy" ? "application" : "enquiry"} form is not connected. Nothing has been sent or stored.`;
    form.reset();
  }),
);
