/* Roman Empire study guide: menu, timeline position marker, quizzes. No dependencies. */
(function () {
  "use strict";

  // ---- phone menu ----
  var btn = document.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ---- sticky timeline: move the gold marker to the event being read ----
  var track = document.querySelector(".tbar-track");
  var items = Array.prototype.slice.call(document.querySelectorAll(".etl > li[data-year]"));
  if (track && items.length) {
    var start = parseFloat(track.dataset.start), end = parseFloat(track.dataset.end);
    var pos = track.querySelector(".tbar-pos");
    var ticks = {};
    Array.prototype.forEach.call(track.querySelectorAll("a.tbar-ev"), function (a) {
      ticks[a.getAttribute("href").split("#")[1]] = a;
    });
    var current = null;
    var setCurrent = function (li) {
      if (li === current) return;
      if (current) {
        current.classList.remove("is-current");
        if (ticks[current.id]) ticks[current.id].classList.remove("is-current");
      }
      current = li;
      if (!li) { pos.hidden = true; return; }
      li.classList.add("is-current");
      if (ticks[li.id]) ticks[li.id].classList.add("is-current");
      var y = parseFloat(li.dataset.year);
      pos.style.left = ((y - start) / (end - start) * 100).toFixed(2) + "%";
      pos.hidden = false;
    };
    // The current event is the last one whose top has passed the reading line. The line sits a
    // little below the page's scroll-padding, so an event reached through a timeline link
    // (which the browser parks exactly at that padding) always counts as current.
    var line = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 64) + 30;
    var update = function () {
      var found = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].getBoundingClientRect().top <= line) found = items[i];
        else break;
      }
      var list = items[0].parentNode.getBoundingClientRect();
      if (list.bottom < line) found = null; // scrolled past the timeline section
      setCurrent(found);
    };
    var queued = false;
    window.addEventListener("scroll", function () {
      if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; update(); }); }
    }, { passive: true });
    window.addEventListener("hashchange", update);
    update();
  }

  // ---- quizzes ----
  Array.prototype.forEach.call(document.querySelectorAll(".quiz"), function (quiz) {
    var qs = quiz.querySelectorAll(".q"), done = 0, right = 0;
    var score = quiz.querySelector(".score");
    Array.prototype.forEach.call(qs, function (q) {
      var answer = parseInt(q.dataset.answer, 10);
      var buttons = q.querySelectorAll("button");
      var why = q.querySelector(".why");
      Array.prototype.forEach.call(buttons, function (b, i) {
        b.addEventListener("click", function () {
          if (q.dataset.done) return;
          q.dataset.done = "1"; done++;
          if (i === answer) right++; else b.classList.add("no");
          buttons[answer].classList.add("ok");
          Array.prototype.forEach.call(buttons, function (x) { x.disabled = true; });
          if (why) { why.hidden = false; why.insertAdjacentText("afterbegin", i === answer ? "Correct. " : "Not quite. "); }
          if (score && done === qs.length) score.textContent = "Score: " + right + " / " + qs.length;
        });
      });
    });
  });
})();
