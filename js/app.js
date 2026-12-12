/* BLCC web, design 4.
   Testing build: line-ups are kept in this browser only (localStorage).
   When Firebase is connected, only the "store" section below needs replacing. */
(function () {
  "use strict";

  /* ======================= Small helpers ======================= */
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === "string" ? s : "");
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var test = new Date(y, mo - 1, d);
    if (test.getFullYear() !== y || test.getMonth() !== mo - 1 || test.getDate() !== d) return null;
    return { y: y, mo: mo, d: d };
  }
  function fmtShort(s) { var p = parseISO(s); return p ? MONTHS[p.mo - 1].slice(0, 3) + " " + p.d + ", " + p.y : s; }
  function fmtLong(s) { var p = parseISO(s); return p ? MONTHS[p.mo - 1] + " " + p.d + ", " + p.y : s; }

  function el(tag, attrs, kids) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "text") node.textContent = v;
        else if (k === "class") node.className = v;
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, v);
      });
    }
    (kids || []).forEach(function (kid) {
      if (kid === null || kid === undefined) return;
      node.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
    });
    return node;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  /* Only http(s) links are accepted, so nothing like javascript: can be saved or opened. */
  function safeUrl(value) {
    try {
      var u = new URL(String(value).trim());
      return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
    } catch (e) { return null; }
  }

  var ICONS = {
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    yt: '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" fill="currentColor" stroke="none"/>',
    play: '<circle cx="32" cy="32" r="28"/><path d="M26 21v22l18-11z" fill="currentColor" stroke="none"/>'
  };
  function icon(name) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", name === "play" ? "0 0 64 64" : "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", name === "play" ? "3" : "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = ICONS[name]; /* fixed strings above, never user data */
    return svg;
  }

  /* ======================= Store (swap for Firebase later) ======================= */
  var KEY = "blcc-lineups-v1";
  var storage = null;
  var memory = null;
  var storeMode = "memory";

  ["localStorage", "sessionStorage"].some(function (name) {
    try {
      var s = window[name];
      s.setItem("__blcc_test", "1");
      s.removeItem("__blcc_test");
      storage = s;
      storeMode = name;
      return true;
    } catch (e) { return false; }
  });

  function seedData() {
    function none() { return { type: "none", value: "" }; }
    function link(v) { return { type: "link", value: v }; }
    function text(v) { return { type: "text", value: v }; }
    return [
      { id: "seed-1212", date: "2026-12-12", leader: "Name Name",
        notes: "Lorem ipsum dolor sit amet. Practice the transition from song 2 to song 3 before the service.",
        songs: [
          { name: "Song name 1", material: link("https://example.com/material-1"), youtube: link("https://www.youtube.com/watch?v=dQw4w9WgXcQ") },
          { name: "Song name 2", material: text("Lyrics sheet, page 12"), youtube: none() },
          { name: "Song name 3", material: none(), youtube: text("Ask the team for the recording") }
        ] },
      { id: "seed-1205", date: "2026-12-05", leader: "Name Name",
        notes: "Consectetur adipiscing elit. Bring your own capo.",
        songs: [
          { name: "Song name 1", material: link("https://example.com/material-2"), youtube: link("https://www.youtube.com/watch?v=dQw4w9WgXcQ") },
          { name: "Song name 2", material: none(), youtube: none() },
          { name: "Song name 3", material: text("Key of G"), youtube: link("https://www.youtube.com/watch?v=dQw4w9WgXcQ") }
        ] },
      { id: "seed-1128", date: "2026-11-28", leader: "Name Name", notes: "",
        songs: [
          { name: "Song name 1", material: none(), youtube: none() },
          { name: "Song name 2", material: none(), youtube: none() },
          { name: "Song name 3", material: none(), youtube: none() }
        ] },
      { id: "seed-1121", date: "2026-11-21", leader: "Name Name",
        notes: "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
        songs: [
          { name: "Song name 1", material: none(), youtube: none() },
          { name: "Song name 2", material: none(), youtube: none() },
          { name: "Song name 3", material: none(), youtube: none() },
          { name: "Song name 4", material: none(), youtube: none() }
        ] },
      { id: "seed-1114", date: "2026-11-14", leader: "Name Name", notes: "This older line-up is not shown on the home page.",
        songs: [{ name: "Song name 1", material: none(), youtube: none() }] }
    ];
  }

  function cleanSource(s) {
    var type = s && (s.type === "link" || s.type === "text" || s.type === "none") ? s.type : "none";
    var value = s && typeof s.value === "string" ? s.value.slice(0, 500) : "";
    if (type === "link" && !safeUrl(value)) return { type: "none", value: "" };
    if (type === "text" && !value.trim()) return { type: "none", value: "" };
    if (type === "none") value = "";
    return { type: type, value: value };
  }
  function cleanItem(item) {
    if (!item || typeof item !== "object" || typeof item.id !== "string" || !parseISO(item.date)) return null;
    var songs = Array.isArray(item.songs) ? item.songs : [];
    songs = songs.slice(0, 10).map(function (s) {
      return { name: s && typeof s.name === "string" ? s.name.slice(0, 200) : "", material: cleanSource(s && s.material), youtube: cleanSource(s && s.youtube) };
    }).filter(function (s) { return s.name.trim(); });
    return {
      id: item.id,
      date: item.date,
      leader: typeof item.leader === "string" ? item.leader.slice(0, 100) : "",
      notes: typeof item.notes === "string" ? item.notes.slice(0, 500) : "",
      songs: songs
    };
  }

  function writeAll(list) {
    memory = list;
    if (storage) {
      try { storage.setItem(KEY, JSON.stringify(list)); }
      catch (e) { storeMode = "memory"; }
    }
  }
  function readAll() {
    if (memory) return memory;
    var list = null;
    if (storage) {
      try {
        var parsed = JSON.parse(storage.getItem(KEY));
        if (Array.isArray(parsed)) list = parsed.map(cleanItem).filter(Boolean);
      } catch (e) { list = null; }
    }
    if (!list || !list.length) { list = seedData().map(cleanItem); writeAll(list); }
    memory = list;
    return list;
  }
  var store = {
    sorted: function () {
      return readAll().slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.id < b.id ? 1 : -1); });
    },
    get: function (id) {
      var found = readAll().filter(function (x) { return x.id === id; });
      return found.length ? found[0] : null;
    },
    byDate: function (date) {
      var found = readAll().filter(function (x) { return x.date === date; });
      return found.length ? found[0] : null;
    },
    upsert: function (item) {
      var list = readAll().slice();
      var i = -1;
      list.forEach(function (x, idx) { if (x.id === item.id) i = idx; });
      if (i === -1) list.push(item); else list[i] = item;
      writeAll(list);
    },
    reset: function () { writeAll(seedData().map(cleanItem)); },
    newId: function () { return "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  };

  function param(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }
  function lineupUrl(id, extra) { return "lineup.html?id=" + encodeURIComponent(id) + (extra || ""); }
  function editUrl(id) { return "add-lineup.html?edit=" + encodeURIComponent(id); }

  /* ======================= Shared pieces ======================= */
  function button(text, cls, attrs) { return el("button", Object.assign({ type: "button", class: "btn " + (cls || ""), text: text }, attrs || {})); }
  function linkBtn(text, href, cls) { return el("a", { class: "btn " + (cls || ""), href: href, text: text }); }

  function songTimeline(songs, cls) {
    var ol = el("ol", { class: "timeline " + (cls || "") });
    songs.forEach(function (s) { ol.appendChild(el("li", null, [el("span", { class: "t-title", text: s.name })])); });
    return ol;
  }

  /* ======================= Home ======================= */
  function renderHome() {
    var list = store.sorted();
    var cur = list[0];
    var curRoot = document.getElementById("current-lineup");
    var recentRoot = document.getElementById("recent-grid");

    clear(curRoot);
    var p = parseISO(cur.date);
    var left = el("div", null, [
      el("div", { class: "sheet-date" }, [
        el("span", { class: "day", text: String(p.d) }),
        el("p", { class: "when" }, [el("strong", { text: MONTHS[p.mo - 1] + " " + p.y }), el("span", { text: "Song leader: " + (cur.leader || "Not set") })])
      ]),
      songTimeline(cur.songs),
      el("div", { class: "sheet-actions" }, [linkBtn("Open line-up", lineupUrl(cur.id), "btn-primary"), linkBtn("Edit line-up", editUrl(cur.id))])
    ]);
    var note = el("aside", { class: "note", "aria-labelledby": "cur-note-title" }, [el("h3", { id: "cur-note-title", text: "Notes" })]);
    if (cur.notes.trim()) note.appendChild(el("p", { class: "note-text", text: cur.notes }));
    else {
      note.appendChild(el("p", { class: "note-empty", text: "No notes for this line-up yet." }));
      note.appendChild(el("p", null, [el("a", { href: lineupUrl(cur.id, "#notes"), text: "Add a note" })]));
    }
    curRoot.appendChild(left);
    curRoot.appendChild(note);

    clear(recentRoot);
    var recent = list.slice(1, 4); /* never more than 3 */
    if (!recent.length) recentRoot.appendChild(el("p", { class: "empty-note", text: "Earlier line-ups will appear here." }));
    recent.forEach(function (item) {
      var ul = el("ul", { class: "recent-songs" });
      item.songs.slice(0, 3).forEach(function (s) { ul.appendChild(el("li", { text: s.name })); });
      if (item.songs.length > 3) ul.appendChild(el("li", { class: "more", text: "and " + (item.songs.length - 3) + " more" }));
      ul.appendChild(el("li", { class: "peek", "aria-hidden": null }, [
        el("strong", { text: "Notes" }),
        el("span", { text: item.notes.trim() ? item.notes : "No notes for this line-up." })
      ]));
      recentRoot.appendChild(el("a", { class: "recent-card", href: lineupUrl(item.id) }, [
        el("div", null, [el("h3", { text: fmtShort(item.date) }), el("p", { class: "leader", text: item.leader || "Song leader not set" })]),
        ul
      ]));
    });
  }

  /* ======================= Line-up page ======================= */
  function sourceBlock(label, src, kind) {
    if (src.type === "link") {
      var href = safeUrl(src.value);
      if (!href) return el("p", { class: "source-none", text: label + " not available" });
      var chip = el("a", { class: "chip", href: href, target: "_blank", rel: "noopener noreferrer" }, [
        icon(kind), document.createTextNode(label), el("span", { class: "visually-hidden", text: " (opens in a new tab)" })
      ]);
      return chip;
    }
    if (src.type === "text") return el("p", { class: "source-text" }, [el("strong", { text: label + ": " }), document.createTextNode(src.value)]);
    return el("p", { class: "source-none", text: label + " not available" });
  }

  function renderNotes(root, item, status) {
    clear(root);
    var title = el("h2", { id: "notes-title", text: "Notes" });
    root.appendChild(title);
    var hasNote = item.notes.trim().length > 0;
    root.appendChild(hasNote ? el("p", { class: "note-text", text: item.notes }) : el("p", { class: "note-empty", text: "No notes for this line-up yet." }));
    var editBtn = button(hasNote ? "Edit note" : "Add a note", "btn-small", { id: "note-edit" });
    root.appendChild(el("div", { class: "note-actions" }, [editBtn]));
    editBtn.addEventListener("click", function () {
      clear(root);
      root.appendChild(el("h2", { id: "notes-title", text: "Notes" }));
      var ta = el("textarea", { id: "note-input", maxlength: "500", "aria-labelledby": "notes-title" });
      ta.value = item.notes;
      var count = el("p", { class: "count", "aria-live": "polite" });
      var upd = function () { count.textContent = ta.value.length + " of 500 characters"; };
      ta.addEventListener("input", upd); upd();
      var save = button("Save note", "btn-primary btn-small");
      var cancel = button("Cancel", "btn-small");
      root.appendChild(ta); root.appendChild(count);
      root.appendChild(el("div", { class: "note-actions" }, [save, cancel]));
      ta.focus();
      save.addEventListener("click", function () {
        item.notes = ta.value.slice(0, 500);
        store.upsert(item);
        renderNotes(root, item);
        status.hidden = false; status.className = "status"; status.textContent = "Note saved.";
        document.getElementById("note-edit").focus();
      });
      cancel.addEventListener("click", function () { renderNotes(root, item); document.getElementById("note-edit").focus(); });
    });
  }

  function renderLineup() {
    var root = document.getElementById("lineup-root");
    clear(root);
    var list = store.sorted();
    var id = param("id");
    var item = id ? store.get(id) : list[0];
    if (!item) {
      root.appendChild(el("p", { class: "status is-error", role: "alert", text: "That line-up was not found. It may have been removed." }));
      root.appendChild(el("p", { class: "hero-actions" }, [linkBtn("Open the latest line-up", "lineup.html", "btn-primary")]));
      return;
    }

    var select = el("select", { id: "date-select" });
    list.forEach(function (x) {
      var o = el("option", { value: x.id, text: fmtShort(x.date) });
      if (x.id === item.id) o.selected = true;
      select.appendChild(o);
    });
    select.addEventListener("change", function () { window.location.href = lineupUrl(select.value); });

    var status = el("p", { class: "status", role: "status", hidden: true });
    if (param("saved") === "1") { status.hidden = false; status.textContent = "Line-up saved."; }

    root.appendChild(el("div", { class: "lineup-bar" }, [
      el("div", { class: "meta-item" }, [el("span", { class: "meta-label", text: "Line-up for" }), el("span", { class: "meta-value", text: fmtLong(item.date) })]),
      el("div", { class: "meta-item" }, [el("span", { class: "meta-label", text: "Song leader" }), el("span", { class: "meta-value", text: item.leader || "Not set" })]),
      el("div", { class: "date-select" }, [el("label", { for: "date-select", text: "Choose a date" }), select]),
      el("div", { class: "bar-actions" }, [linkBtn("Edit line-up", editUrl(item.id), "btn-primary")])
    ]));
    root.appendChild(status);

    var ol = el("ol", { class: "timeline running", "aria-label": "Running order" });
    item.songs.forEach(function (s, i) {
      var youtubeHref = s.youtube.type === "link" ? safeUrl(s.youtube.value) : null;
      var sources = el("div", { class: "sources" }, [sourceBlock("Material", s.material, "doc"), sourceBlock("YouTube", s.youtube, "yt")]);
      var row = el("article", { class: "song-row" + (youtubeHref ? " has-video" : ""), "aria-labelledby": "song-title-" + i }, [
        el("div", null, [el("h2", { id: "song-title-" + i, text: s.name }), sources])
      ]);
      if (youtubeHref) {
        row.appendChild(el("a", { class: "video-frame", href: youtubeHref, target: "_blank", rel: "noopener noreferrer" }, [
          icon("play"), el("span", { text: "Watch on YouTube" }), el("span", { class: "visually-hidden", text: " (opens in a new tab)" })
        ]));
      }
      ol.appendChild(el("li", null, [row]));
    });
    var notes = el("aside", { class: "note", id: "notes", "aria-labelledby": "notes-title" });
    renderNotes(notes, item, status);
    root.appendChild(el("div", { class: "lineup-layout" }, [
      item.songs.length ? ol : el("p", { class: "empty-note", text: "No songs in this line-up yet. Use Edit line-up to add some." }),
      notes
    ]));
    if (window.location.hash === "#notes") { var b = document.getElementById("note-edit"); if (b) b.focus(); }
    if (param("saved") === "1") {
      try { window.history.replaceState(null, "", lineupUrl(item.id)); } catch (e) { /* not allowed on some browsers when opened from a file; harmless */ }
    }
  }

  /* ======================= Add / edit form ======================= */
  var MAX_SONGS = 10;
  var uid = 0;

  function sourceField(kind, label, data, onChange) {
    uid += 1;
    var n = uid;
    var group = kind + "-" + n;
    var fs = el("fieldset", { class: "source" }, [el("legend", { text: label })]);
    var seg = el("div", { class: "seg" });
    var radios = {};
    [["link", "Link"], ["text", "Text"], ["none", "Not available"]].forEach(function (o) {
      var r = el("input", { type: "radio", name: group, value: o[0] });
      radios[o[0]] = r;
      seg.appendChild(el("label", null, [r, el("span", { text: o[1] })]));
    });
    var linkInput = el("input", { type: "url", id: group + "-link", "aria-label": label + " link", placeholder: kind === "youtube" ? "https://www.youtube.com/watch?v=" : "https://", autocomplete: "off" });
    var textInput = el("input", { type: "text", id: group + "-text", "aria-label": label + " text", maxlength: "200", placeholder: kind === "youtube" ? "For example: ask the team for the recording" : "For example: lyrics sheet, page 12", autocomplete: "off" });
    var noneNote = el("p", { class: "none-note", text: label + " will show as not available." });
    fs.appendChild(seg); fs.appendChild(linkInput); fs.appendChild(textInput); fs.appendChild(noneNote);

    function update() {
      var t = radios.link.checked ? "link" : radios.text.checked ? "text" : "none";
      linkInput.hidden = t !== "link"; linkInput.disabled = t !== "link"; linkInput.required = t === "link";
      textInput.hidden = t !== "text"; textInput.disabled = t !== "text"; textInput.required = t === "text";
      noneNote.hidden = t !== "none";
      linkInput.setCustomValidity(""); textInput.setCustomValidity("");
      if (onChange) onChange();
    }
    Object.keys(radios).forEach(function (k) { radios[k].addEventListener("change", update); });
    linkInput.addEventListener("input", function () { linkInput.setCustomValidity(""); });
    textInput.addEventListener("input", function () { textInput.setCustomValidity(""); });

    var d = data || { type: "link", value: "" };
    radios[d.type] ? (radios[d.type].checked = true) : (radios.link.checked = true);
    if (d.type === "link") linkInput.value = d.value;
    if (d.type === "text") textInput.value = d.value;
    update();

    fs.readValue = function () {
      if (radios.link.checked) return { type: "link", value: safeUrl(linkInput.value) || "" };
      if (radios.text.checked) return { type: "text", value: textInput.value.trim() };
      return { type: "none", value: "" };
    };
    fs.validate = function () {
      if (radios.link.checked && !safeUrl(linkInput.value)) {
        linkInput.setCustomValidity("Enter a link that starts with http:// or https://"); return linkInput;
      }
      if (radios.text.checked && !textInput.value.trim()) {
        textInput.setCustomValidity("Enter the text to show, or choose Not available."); return textInput;
      }
      return null;
    };
    return fs;
  }

  function initForm() {
    var form = document.getElementById("lineup-form");
    var list = document.getElementById("song-fields-list");
    var addBtn = document.getElementById("add-song");
    var dateInput = document.getElementById("lineup-date");
    var leaderInput = document.getElementById("song-leader");
    var notesInput = document.getElementById("lineup-notes");
    var notesCount = document.getElementById("notes-count");
    var status = document.getElementById("form-status");
    var title = document.getElementById("form-title");
    var lead = document.getElementById("form-lead");
    var submit = document.getElementById("form-submit");
    var secondary = document.getElementById("form-secondary");

    var editId = param("edit");
    var editing = editId ? store.get(editId) : null;
    if (editId && !editing) {
      form.hidden = true;
      status.hidden = false; status.className = "status is-error"; status.setAttribute("role", "alert");
      status.textContent = "That line-up was not found, so it cannot be edited. You can add a new one instead.";
      title.textContent = "Edit a line-up";
      return;
    }

    var rows = [];
    function renumber() {
      rows.forEach(function (r, i) {
        r.legend.textContent = "Song " + (i + 1);
        r.removeBtn.hidden = rows.length === 1;
        r.removeBtn.setAttribute("aria-label", "Remove song " + (i + 1));
      });
      addBtn.disabled = rows.length >= MAX_SONGS;
    }
    function addRow(data) {
      if (rows.length >= MAX_SONGS) return null;
      uid += 1;
      var nameId = "song-name-" + uid;
      var nameInput = el("input", { type: "text", id: nameId, maxlength: "200", placeholder: "Song title", autocomplete: "off", required: true });
      nameInput.value = data ? data.name : "";
      nameInput.addEventListener("input", function () { nameInput.setCustomValidity(""); });
      var legend = el("legend", { text: "Song" });
      var mat = sourceField("material", "Material", data && data.material);
      var yt = sourceField("youtube", "YouTube", data && data.youtube);
      var removeBtn = el("button", { type: "button", class: "remove-song", text: "Remove song" });
      var fs = el("fieldset", { class: "song-fields" }, [
        legend,
        el("div", { class: "field" }, [el("label", { for: nameId, text: "Song name" }), nameInput]),
        mat, yt, removeBtn
      ]);
      var row = { fs: fs, legend: legend, nameInput: nameInput, mat: mat, yt: yt, removeBtn: removeBtn };
      rows.push(row);
      list.appendChild(fs);
      removeBtn.addEventListener("click", function () {
        if (rows.length === 1) return;
        var idx = rows.indexOf(row);
        rows.splice(idx, 1);
        list.removeChild(fs);
        renumber();
        (rows[Math.max(0, idx - 1)].nameInput).focus();
      });
      renumber();
      return row;
    }

    if (editing) {
      title.textContent = "Edit line-up";
      lead.textContent = "Change anything below, then save. The date, song leader, songs, links and notes can all be edited.";
      submit.textContent = "Save changes";
      dateInput.value = editing.date; leaderInput.value = editing.leader; notesInput.value = editing.notes;
      (editing.songs.length ? editing.songs : [null]).forEach(function (s) { addRow(s); });
      secondary.textContent = "Cancel"; secondary.href = lineupUrl(editing.id);
    } else {
      addRow(null);
      secondary.textContent = "Clear form";
      secondary.href = "add-lineup.html";
      secondary.addEventListener("click", function (e) {
        e.preventDefault();
        form.reset();
        while (rows.length > 1) { var r = rows.pop(); list.removeChild(r.fs); }
        list.removeChild(rows[0].fs); rows.pop(); addRow(null);
        status.hidden = true; notesCount.textContent = "0 of 500 characters";
        dateInput.setCustomValidity("");
      });
    }

    var updCount = function () { notesCount.textContent = notesInput.value.length + " of 500 characters"; };
    notesInput.addEventListener("input", updCount); updCount();
    dateInput.addEventListener("input", function () { dateInput.setCustomValidity(""); });

    addBtn.addEventListener("click", function () { var r = addRow(null); if (r) r.nameInput.focus(); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.hidden = true;
      var firstBad = null;
      if (!parseISO(dateInput.value)) { dateInput.setCustomValidity("Choose a date, for example 2026-12-19."); firstBad = firstBad || dateInput; }
      else {
        var clash = store.byDate(dateInput.value);
        if (clash && (!editing || clash.id !== editing.id)) {
          dateInput.setCustomValidity("There is already a line-up for this date. Open it and use Edit line-up instead."); firstBad = firstBad || dateInput;
        }
      }
      if (!leaderInput.value.trim()) { leaderInput.setCustomValidity("Enter the song leader's name."); firstBad = firstBad || leaderInput; }
      leaderInput.addEventListener("input", function () { leaderInput.setCustomValidity(""); }, { once: true });
      rows.forEach(function (r) {
        if (!r.nameInput.value.trim()) { r.nameInput.setCustomValidity("Enter the song name."); firstBad = firstBad || r.nameInput; }
        var a = r.mat.validate(), b = r.yt.validate();
        firstBad = firstBad || a || b;
      });
      if (firstBad || !form.checkValidity()) { form.reportValidity(); return; }

      var item = {
        id: editing ? editing.id : store.newId(),
        date: dateInput.value,
        leader: leaderInput.value.trim().slice(0, 100),
        notes: notesInput.value.slice(0, 500),
        songs: rows.map(function (r) { return { name: r.nameInput.value.trim().slice(0, 200), material: r.mat.readValue(), youtube: r.yt.readValue() }; })
      };
      store.upsert(item);
      window.location.href = lineupUrl(item.id, "&saved=1");
    });
  }

  /* ======================= Navigation, search, reset ======================= */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var links = document.getElementById("nav-links");
    if (!toggle || !links) return;
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".site-sidebar")) setOpen(false); });
  }
  function initSearch() {
    var search = document.getElementById("list-search");
    if (!search) return;
    var items = Array.prototype.slice.call(document.querySelectorAll(".index-item"));
    var empty = document.getElementById("empty-state");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase(), shown = 0;
      items.forEach(function (item) {
        var match = item.textContent.toLowerCase().indexOf(q) !== -1;
        item.hidden = !match; if (match) shown += 1;
      });
      empty.hidden = shown !== 0;
    });
  }
  function initFooter() {
    var reset = document.getElementById("reset-data");
    if (reset) reset.addEventListener("click", function () { store.reset(); window.location.href = "index.html"; });
    var warn = document.getElementById("store-warning");
    if (warn && storeMode === "memory") { warn.hidden = false; }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav(); initSearch();
    var page = document.body.getAttribute("data-page");
    if (page === "home") renderHome();
    if (page === "lineup") renderLineup();
    if (page === "add") initForm();
    initFooter();
  });
})();
