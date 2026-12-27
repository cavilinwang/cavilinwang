(function () {
  "use strict";
  // Add the WhatsApp number here (digits only, for example "234XXXXXXXXXX") to show the WhatsApp button.
  var WHATSAPP = "";
  var EMAIL = "usoroutibabasi@gmail.com";
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function tabs(buttons, onPick) {
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        buttons.forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
        onPick(b.dataset);
      });
    });
  }
  var img = $("#h-img"), timer;
  tabs(all(".hero .tabs button"), function (d) {
    clearTimeout(timer);
    img.classList.add("swap");
    timer = setTimeout(function () {
      img.src = "assets/img/" + d.img; img.alt = d.name;
      $("#h-name").textContent = d.name; $("#h-use").textContent = d.use;
      img.classList.remove("swap");
    }, 250);
  });
  tabs(all(".filters button"), function (d) {
    all(".car").forEach(function (c) { c.hidden = d.f !== "all" && c.dataset.cat.split(" ").indexOf(d.f) < 0; });
  });

  var form = $("#inquiry"), f = form.elements;
  var now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  var today = now.toISOString().slice(0, 10);
  all('input[type="date"]').forEach(function (i) { i.min = today; });
  all("form").forEach(function (fm) {
    fm.elements.pickup.addEventListener("change", function () { fm.elements["return"].min = this.value || today; });
  });
  all("[data-vehicle]").forEach(function (a) {
    a.addEventListener("click", function () { f.vehicle.value = a.dataset.vehicle; });
  });
  $("#quick").addEventListener("submit", function (e) {
    e.preventDefault();
    ["location", "pickup", "return"].forEach(function (n) { f[n].value = this.elements[n].value; }, this);
    $("#contact").scrollIntoView();
    f.name.focus({ preventScroll: true });
  });

  function message() {
    var rows = [["Name", "name"], ["Phone", "phone"], ["Service", "service"], ["Vehicle", "vehicle"],
      ["Pick-up location", "location"], ["Pick-up date", "pickup"], ["Return date", "return"], ["Notes", "notes"]];
    return "Hello Solution Car Rental Services,\n\nPlease send me a quote.\n\n" +
      rows.filter(function (r) { return f[r[1]].value.trim(); })
        .map(function (r) { return r[0] + ": " + f[r[1]].value.trim(); }).join("\n");
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    $("#status").textContent = "Opening your email app. If nothing happens, email " + EMAIL + ".";
    location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Quote request: " + f.service.value) + "&body=" + encodeURIComponent(message());
  });
  if (WHATSAPP) {
    $("#wa").hidden = false;
    $("#wa").addEventListener("click", function () {
      if (form.reportValidity()) window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(message()), "_blank", "noopener");
    });
  }
})();
