/* Shared page behavior. Classic script so pages also work when opened as files. */
(function () {
  var NS = "lk8s_";

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(NS + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(NS + key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  window.LK8S = { read: read, write: write };

  document.querySelectorAll(".code-block__copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = btn.closest(".code-block").querySelector("pre code");
      if (!code || !navigator.clipboard) return;
      navigator.clipboard.writeText(code.textContent).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1500);
      });
    });
  });

  var completeBtn = document.querySelector("[data-complete-lesson]");
  if (completeBtn) {
    var id = completeBtn.getAttribute("data-complete-lesson");
    var render = function () {
      var done = read("done", []).indexOf(id) !== -1;
      completeBtn.setAttribute("aria-pressed", done ? "true" : "false");
      completeBtn.textContent = done ? "✓ Marked complete" : "Mark this lesson complete";
    };
    completeBtn.addEventListener("click", function () {
      var done = read("done", []);
      var at = done.indexOf(id);
      if (at === -1) done.push(id); else done.splice(at, 1);
      write("done", done);
      render();
    });
    render();
  }
})();
