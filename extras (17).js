
(function () {
  const ATT = [
    ["Present","bg-emerald-50 text-emerald-800 border-emerald-300"],["Late","bg-amber-50 text-amber-800 border-amber-300"],
    ["Casual","bg-sky-50 text-sky-800 border-sky-300"],["Casual Short","bg-sky-50 text-sky-800 border-sky-300"],["Casual Half","bg-sky-50 text-sky-800 border-sky-300"],["Casual Short Half","bg-sky-50 text-sky-800 border-sky-300"],
    ["Sick","bg-violet-50 text-violet-800 border-violet-300"],["Sick Short","bg-violet-50 text-violet-800 border-violet-300"],["Sick Half","bg-violet-50 text-violet-800 border-violet-300"],["Sick Short Half","bg-violet-50 text-violet-800 border-violet-300"],
    ["Paper Leave","bg-slate-100 text-slate-800 border-slate-300"],["Maternity Leave","bg-pink-50 text-pink-800 border-pink-300"],["Annual Leave","bg-indigo-50 text-indigo-800 border-indigo-300"],["Uninformed Leave","bg-red-50 text-red-800 border-red-300"]
  ];
  const ATT_CLS = Object.fromEntries(ATT);
  const GROUPS = ["Present","Late","Casual","Sick","Paper Leave","Maternity Leave","Annual Leave","Uninformed Leave"];
  const grp = st => st.indexOf("Casual") === 0 ? "Casual" : st.indexOf("Sick") === 0 ? "Sick" : st;
  const esc = v => escapeHtml(String(v == null ? "" : v));
  const $ = id => document.getElementById(id);
  const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  let coordMode = false;

  function campusTeachers() {
    const c = $("att-campus").value;
    return appState.teachers.filter(t => t.campus === c).sort((a, b) => a.name.localeCompare(b.name));
  }
  function dayRec() { return appState.attendance[$("att-date").value] || {}; }

  window.renderAttendance = function () {
    const date = $("att-date").value || todayStr(), rec = dayRec(), list = campusTeachers();
    $("att-day-title").textContent = $("att-campus").value + " · Daily Register · " + date;
    const openNow = isOpenDay($("att-campus").value, date); $("att-open-day").checked = openNow;
    const note = $("att-day-note"); note.classList.toggle("hidden", openNow); note.textContent = openNow ? "" : "Closed day. Tick “Open (working) day” above if teachers worked, so it counts in the monthly open days.";
    const counts = {};
    list.forEach(t => { const st = (rec[t.id] || {}).status; if (st) counts[st] = (counts[st] || 0) + 1; });
    const marked = Object.values(counts).reduce((a, b) => a + b, 0);
    $("att-chips").innerHTML = '<span class="px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold">' + marked + " / " + list.length + " marked</span>" +
      Object.keys(counts).map(k => '<span class="px-2.5 py-1 rounded-full border text-[11px] font-bold ' + ATT_CLS[k] + '">' + esc(k) + ": " + counts[k] + "</span>").join("");
    $("att-table").innerHTML = '<thead class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500"><tr><th class="px-4 py-2.5 w-10">#</th><th class="px-4 py-2.5">Teacher</th><th class="px-4 py-2.5">Status</th><th class="px-4 py-2.5">Note (optional)</th></tr></thead><tbody class="divide-y divide-slate-100">' +
      (list.length ? list.map((t, i) => {
        const r = rec[t.id] || {};
        return '<tr><td class="px-4 py-2 text-slate-400">' + (i + 1) + '</td><td class="px-4 py-2 font-semibold text-slate-900">' + esc(t.name) + (t.staffType && t.staffType !== "Teacher" ? ' <span class="ml-1 px-1.5 py-0.5 rounded-full border text-[10px] font-bold ' + (t.staffType.indexOf("Coordinator (") === 0 ? "border-amber-300 bg-amber-50 text-amber-800" : "border-indigo-300 bg-indigo-50 text-indigo-800") + '">' + esc(t.staffType === "Teacher & Coordinator" ? "Teacher + Coordinator" : "Coordinator") + "</span>" : "") + '<div class="text-[10px] font-mono text-slate-400">' + esc(t.id) + '</div></td>' +
          '<td class="px-4 py-2"><select onchange="attSet(\'' + t.id + '\', this.value)" class="px-2.5 py-1.5 rounded-lg border text-xs font-bold ' + (r.status ? ATT_CLS[r.status] : "border-slate-300 text-slate-500") + '"><option value="">— Not marked —</option>' +
          ATT.map(a => '<option value="' + a[0] + '"' + (r.status === a[0] ? " selected" : "") + ">" + a[0] + "</option>").join("") + '</select></td>' +
          '<td class="px-4 py-2"><input type="text" value="' + esc(r.note) + '" onchange="attNote(\'' + t.id + '\', this.value)" placeholder="e.g., informed by phone" class="w-full min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" /></td></tr>';
      }).join("") : '<tr><td colspan="4" class="px-4 py-6 text-center text-slate-500">No teachers registered for this campus.</td></tr>') + "</tbody>";
    renderMonth();
    renderAttCalendar();
  };

  // ---- Open (working) days: Mon-Fri open by default; Saturdays/Sundays closed unless ticked; any day can be overridden ----
  function dayKey(y, m, d) { return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0"); }
  function isOpenDay(campus, key) {
    const f = ((appState.dayFlags || {})[campus] || {})[key];
    if (typeof f === "boolean") return f;
    const wd = new Date(parseInt(key.slice(0, 4), 10), parseInt(key.slice(5, 7), 10) - 1, parseInt(key.slice(8, 10), 10)).getDay();
    return wd >= 1 && wd <= 5;
  }
  function openDaysInMonth(campus, y, m) {
    let open = 0, sat = 0; const n = new Date(y, m, 0).getDate();
    for (let d = 1; d <= n; d++) { const k = dayKey(y, m, d); if (isOpenDay(campus, k)) { open++; if (new Date(y, m - 1, d).getDay() === 6) sat++; } }
    return { open: open, sat: sat };
  }
  window.attToggleOpen = function (on) {
    appState.dayFlags = appState.dayFlags || {};
    const c = $("att-campus").value, d = $("att-date").value; if (!d) return;
    const flags = appState.dayFlags[c] = appState.dayFlags[c] || {};
    const wd = new Date(parseInt(d.slice(0, 4), 10), parseInt(d.slice(5, 7), 10) - 1, parseInt(d.slice(8, 10), 10)).getDay();
    if (on === (wd >= 1 && wd <= 5)) delete flags[d]; else flags[d] = on;
    saveState(); renderAttendance();
  };
  let sumMode = "month";
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  window.attSumMode = function (m) { sumMode = m; renderMonth(); };
  window.attSumPick = function () {
    const y = $("att-sum-year").value, m = sumMode === "year" ? (calYm || todayStr().slice(0, 7)).slice(5, 7) : $("att-sum-month").value;
    calYm = y + "-" + m; renderAttendance();
  };
  function renderMonth() {
    const campus = $("att-campus").value, list = campusTeachers();
    const ym = calYm || ($("att-date").value || todayStr()).slice(0, 7), y = parseInt(ym.slice(0, 4), 10), mo = parseInt(ym.slice(5, 7), 10);
    const yearly = sumMode === "year", prefix = yearly ? String(y) : ym;
    // controls
    const sm = $("att-sum-month"), sy = $("att-sum-year");
    sm.innerHTML = MON.map((n, i) => '<option value="' + String(i + 1).padStart(2, "0") + '">' + n + "</option>").join(""); sm.value = ym.slice(5, 7); sm.style.display = yearly ? "none" : "";
    const yrs = []; for (let k = 2025; k <= 2032; k++) yrs.push(k); if (yrs.indexOf(y) < 0) yrs.push(y);
    sy.innerHTML = yrs.map(k => '<option value="' + k + '">' + k + "</option>").join(""); sy.value = String(y);
    $("att-mode-month").className = "px-3 py-1.5 font-semibold " + (yearly ? "text-slate-600 hover:bg-slate-50" : "bg-slate-900 text-white");
    $("att-mode-year").className = "px-3 py-1.5 font-semibold " + (yearly ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50");
    // open days
    let open = 0, sat = 0; const perMonth = [];
    for (let m = yearly ? 1 : mo; m <= (yearly ? 12 : mo); m++) { const o = openDaysInMonth(campus, y, m); open += o.open; sat += o.sat; perMonth.push([MON[m - 1].slice(0, 3), o.open]); }
    $("att-month-title").textContent = (yearly ? "Yearly Summary · " + y : "Monthly Summary · " + MON[mo - 1] + " " + y) + " · " + campus;
    $("att-sum-info").innerHTML = '<strong class="text-slate-800">' + open + " open days</strong>" + (sat ? " (" + sat + " open Saturday" + (sat > 1 ? "s" : "") + ")" : "") +
      (yearly ? " · " + perMonth.map(p => p[0] + " " + p[1]).join(" · ") : "") + ". Leave is counted in days: Short = 0.25, Half = 0.5, Short Half = 0.75. Attendance % = days attended ÷ open days (a half-day leave counts as 0.5 attended).";
    // counts per teacher
    const tot = {};
    Object.keys(appState.attendance).filter(d => d.indexOf(prefix) === 0).forEach(d => {
      Object.entries(appState.attendance[d]).forEach(([tid, r]) => { if (!r.status) return; const g = grp(r.status), w = LEAVE_DAYS[r.status], c = (tot[tid] = tot[tid] || {}); c[g] = (c[g] || 0) + (w === undefined ? 1 : w); c.__att = (c.__att || 0) + attendedCredit(r.status); });
    });
    const LEAVES = ["Casual", "Sick", "Paper Leave", "Maternity Leave", "Annual Leave", "Uninformed Leave"];
    let sumAtt = 0; const sum = { Present: 0, Late: 0, Casual: 0, Sick: 0, "Paper Leave": 0, "Maternity Leave": 0, "Annual Leave": 0, "Uninformed Leave": 0 };
    const cell = (n, bad) => '<td class="px-3 py-2 text-center ' + (n ? "font-bold " + (bad ? "text-red-700" : "text-slate-900") : "text-slate-300") + '">' + fmtDays(n) + "</td>";
    const rows = list.map(t => {
      const c = tot[t.id] || {}; GROUPS.forEach(g => { sum[g] += c[g] || 0; });
      const leave = LEAVES.reduce((a, g) => a + (c[g] || 0), 0), pres = c.__att || 0; sumAtt += pres;
      const pct = open ? Math.min(100, Math.round(pres / open * 100)) : null;
      return '<tr><td class="px-3 py-2 font-semibold text-slate-900">' + esc(t.name) + '</td><td class="px-3 py-2 text-center text-slate-600">' + open + "</td>" +
        GROUPS.map(g => cell(c[g] || 0, g === "Uninformed Leave" || g === "Late")).join("") + cell(leave, false) +
        '<td class="px-3 py-2 text-center font-bold ' + (pct === null ? "text-slate-300" : pct >= 90 ? "text-emerald-700" : pct >= 75 ? "text-amber-700" : "text-red-700") + '">' + (pct === null ? "—" : pct + "%") + "</td></tr>";
    });
    const allLeave = LEAVES.reduce((a, g) => a + sum[g], 0), allPct = open && list.length ? Math.min(100, Math.round(sumAtt / (open * list.length) * 100)) : null;
    $("att-month-table").innerHTML = '<thead class="bg-slate-50 border-b border-slate-200 text-slate-500"><tr><th class="px-3 py-2">Teacher</th><th class="px-3 py-2 text-center">Open days</th>' + GROUPS.map(g => '<th class="px-3 py-2 text-center">' + g.replace(" Leave", "") + "</th>").join("") + '<th class="px-3 py-2 text-center">Total leave</th><th class="px-3 py-2 text-center">Attendance %</th></tr></thead><tbody class="divide-y divide-slate-100">' + rows.join("") +
      '</tbody><tfoot class="bg-slate-50 border-t-2 border-slate-300 font-bold text-slate-900"><tr><td class="px-3 py-2">Campus total</td><td class="px-3 py-2 text-center">' + open + "</td>" + GROUPS.map(g => '<td class="px-3 py-2 text-center">' + fmtDays(sum[g]) + "</td>").join("") + '<td class="px-3 py-2 text-center">' + fmtDays(allLeave) + '</td><td class="px-3 py-2 text-center">' + (allPct === null ? "—" : allPct + "%") + "</td></tr></tfoot>";
  }

  // ---- Month calendar: shows which days are marked for the selected campus ----
  let calYm = null;
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  window.attCalNav = function (delta) {
    if (!calYm) calYm = ($("att-date").value || todayStr()).slice(0, 7);
    let y = parseInt(calYm.slice(0, 4), 10), m = parseInt(calYm.slice(5, 7), 10) - 1 + delta;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    calYm = y + "-" + String(m + 1).padStart(2, "0"); renderAttCalendar();
  };
  window.attPickDay = function (d) { $("att-date").value = d; calYm = d.slice(0, 7); renderAttendance(); };
  function renderAttCalendar() {
    const el = $("att-calendar"); if (!el) return;
    if (!calYm) calYm = ($("att-date").value || todayStr()).slice(0, 7);
    const y = parseInt(calYm.slice(0, 4), 10), m = parseInt(calYm.slice(5, 7), 10) - 1;
    const days = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const list = campusTeachers(), total = list.length, sel = $("att-date").value, today = todayStr();
    let full = 0, openCount = 0, cells = "";
    for (let i = 0; i < lead; i++) cells += "<div></div>";
    for (let d = 1; d <= days; d++) {
      const key = calYm + "-" + String(d).padStart(2, "0"), rec = appState.attendance[key] || {};
      let marked = 0, flag = false;
      list.forEach(t => { const r = rec[t.id]; if (r && r.status) { marked++; if (r.status === "Late" || r.status === "Uninformed Leave") flag = true; } });
      const isFull = total > 0 && marked === total, isPart = marked > 0 && !isFull;
      if (isFull) full++;
      if (isOpenDay($("att-campus").value, key)) openCount++;
      const isOpen = isOpenDay($("att-campus").value, key), isSat = new Date(y, m, d).getDay() === 6;
      const tone = isFull ? "bg-emerald-600 text-white font-extrabold border border-emerald-700" : isPart ? "bg-amber-100 text-amber-900 font-bold border border-amber-400" : (isOpen ? "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50" : "bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200");
      cells += '<button type="button" onclick="attPickDay(\'' + key + '\')" title="' + key + (marked ? " · " + marked + "/" + total + " marked" : " · not marked") + '" class="relative h-11 rounded-lg text-sm leading-tight ' + tone + (key === sel ? " ring-2 ring-indigo-600 ring-offset-1" : "") + '">' + d +
        (isFull ? '<span class="block text-[9px] leading-none">✓</span>' : isPart ? '<span class="block text-[9px] leading-none">' + marked + "/" + total + "</span>" : (key === today ? '<span class="block text-[9px] leading-none text-sky-600 font-bold">today</span>' : "")) +
        (flag ? '<span class="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500"></span>' : "") + (isSat && isOpen ? '<span class="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-sky-500" title="Open Saturday"></span>' : "") + "</button>";
    }
    $("att-cal-title").textContent = MONTHS[m] + " " + y;
    $("att-cal-sub").textContent = $("att-campus").value + " · " + full + " fully marked · " + openCount + " open days";
    el.innerHTML = '<div class="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">' + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(x => "<div>" + x + "</div>").join("") + '</div><div class="grid grid-cols-7 gap-1">' + cells + "</div>";
  }

  window.attSet = function (tid, st) {
    const d = $("att-date").value; const day = appState.attendance[d] = appState.attendance[d] || {};
    const old = day[tid] || {};
    if (!st && !old.note) delete day[tid]; else day[tid] = { status: st, note: old.note || "", campus: $("att-campus").value };
    saveState(); renderAttendance();
  };
  window.attNote = function (tid, v) {
    const d = $("att-date").value; const day = appState.attendance[d] = appState.attendance[d] || {};
    const old = day[tid] || { status: "" };
    day[tid] = { status: old.status, note: v.trim(), campus: $("att-campus").value };
    if (!day[tid].status && !day[tid].note) delete day[tid];
    saveState();
  };
  window.attMarkAllPresent = function () {
    if (!isOpenDay($("att-campus").value, $("att-date").value)) { showToast("This is a closed day. Tick “Open (working) day” first.", "warning"); return; }
    const d = $("att-date").value; const day = appState.attendance[d] = appState.attendance[d] || {}; let n = 0;
    campusTeachers().forEach(t => { if (!(day[t.id] && day[t.id].status)) { day[t.id] = { status: "Present", note: (day[t.id] || {}).note || "", campus: $("att-campus").value }; n++; } });
    saveState(); renderAttendance(); showToast(n + " teacher(s) marked Present.");
  };

  // ---- Conduct, HR & Remarks ----
  const HR_TYPES = [
    ["Appreciation / Commendation","pos"],["Outstanding Performance","pos"],["Went Above and Beyond","pos"],["Positive Parent / Student Feedback","pos"],
    ["Counselling / Meeting Held","neu"],["Performance Improvement Plan Started","neu"],["Punctuality Concern","neg"],["Irresponsible / Lack of Accountability","neg"],
    ["Issue with Colleagues","neg"],["Parent Complaint","neg"],["Student Complaint","neg"],["Policy Violation","ser"],["Warning Letter Issued","ser"],["Final Warning Issued","ser"],["Show-Cause Notice Issued","ser"],["Other","neu"]
  ];
  const HR_TONE = { pos: "bg-emerald-50 text-emerald-800 border-emerald-300", neu: "bg-slate-100 text-slate-700 border-slate-300", neg: "bg-amber-50 text-amber-800 border-amber-300", ser: "bg-red-50 text-red-800 border-red-300" };
  const HR_ROLES = ["Admin Officer","School Director","Academic Team","HR","Campus Coordinator","Other"];
  const curT = () => appState.teachers.find(t => t.id === appState.selectedTeacherId);

  window.renderHrPanel = function () {
    const t = curT(), el = $("st-hr-panel"); if (!t || !el) return;
    t.hrNotes = t.hrNotes || [];
    const ym = todayStr().slice(0, 7), tot = {};
    Object.keys(appState.attendance).filter(d => d.slice(0, 7) === ym).forEach(d => { const r = appState.attendance[d][t.id]; if (r && r.status) tot[grp(r.status)] = (tot[grp(r.status)] || 0) + 1; });
    const line = Object.keys(tot).length ? Object.entries(tot).map(([k, v]) => k + " " + v).join(" · ") : "No attendance marked yet this month";
    el.innerHTML = '<div class="px-5 py-4 bg-slate-100 border-b border-slate-200"><h3 class="font-bold text-slate-900 text-sm">Conduct, HR &amp; Remarks</h3><p class="text-xs text-slate-500 mt-0.5">For Admin Officer, School Director, Academic Team and HR. Attendance this month: ' + esc(line) + '</p></div>' +
      '<div class="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5"><div class="lg:col-span-5 space-y-3">' +
      '<div class="grid grid-cols-2 gap-2"><div><label class="block text-[11px] font-semibold text-slate-600 mb-1">Type *</label><select id="hr-type" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs">' + HR_TYPES.map(x => "<option>" + x[0] + "</option>").join("") + '</select></div>' +
      '<div><label class="block text-[11px] font-semibold text-slate-600 mb-1">Date</label><input type="date" id="hr-date" value="' + todayStr() + '" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" /></div>' +
      '<div><label class="block text-[11px] font-semibold text-slate-600 mb-1">Added by *</label><input type="text" id="hr-by" placeholder="Name" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" /></div>' +
      '<div><label class="block text-[11px] font-semibold text-slate-600 mb-1">Role</label><select id="hr-role" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs">' + HR_ROLES.map(x => "<option>" + x + "</option>").join("") + '</select></div></div>' +
      '<div><label class="block text-[11px] font-semibold text-slate-600 mb-1">Remarks</label><textarea id="hr-remarks" rows="3" placeholder="Details, reference no. of letter, action taken..." class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"></textarea></div>' +
      '<button type="button" onclick="hrAdd()" class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition">+ Add Entry</button>' +
      '<div class="pt-3 border-t border-slate-200"><label class="block text-[11px] font-semibold text-slate-600 mb-1">General remarks on this teacher</label><textarea id="hr-general" rows="3" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs">' + esc(t.generalRemarks) + '</textarea><button type="button" onclick="hrSaveGeneral()" class="mt-2 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Save Remarks</button></div></div>' +
      '<div class="lg:col-span-7 space-y-2" id="hr-list">' + (t.hrNotes.length ? t.hrNotes.slice().reverse().map(n => {
        const tone = (HR_TYPES.find(x => x[0] === n.type) || [0, "neu"])[1];
        return '<div class="p-3 rounded-lg border ' + HR_TONE[tone] + '"><div class="flex items-start justify-between gap-2"><div><strong class="text-xs">' + esc(n.type) + '</strong><div class="text-[11px] opacity-80">' + esc(n.date) + " · " + esc(n.by) + " (" + esc(n.role) + ')</div></div><button type="button" onclick="hrDelete(\'' + n.id + '\')" class="text-[11px] font-semibold underline opacity-70 hover:opacity-100">Delete</button></div>' + (n.remarks ? '<p class="text-xs mt-1.5 whitespace-pre-wrap">' + esc(n.remarks) + "</p>" : "") + "</div>";
      }).join("") : '<p class="text-xs text-slate-500 p-4 border border-dashed border-slate-300 rounded-lg">No entries yet. Warning letters, appreciation and concerns will be listed here.</p>') + "</div></div>";
  };
  window.hrAdd = function () {
    const t = curT(), by = $("hr-by").value.trim(); if (!t) return;
    if (!by) { showToast("Please enter who is adding this entry.", "warning"); return; }
    (t.hrNotes = t.hrNotes || []).push({ id: "HR-" + Date.now().toString(36), type: $("hr-type").value, date: $("hr-date").value || todayStr(), by: by, role: $("hr-role").value, remarks: $("hr-remarks").value.trim() });
    saveState(); renderHrPanel(); showToast("Entry added to " + t.name + ".");
  };
  window.hrDelete = function (id) {
    const t = curT(); if (!t) return;
    showConfirmModal("Delete entry?", "This removes the entry from " + t.name + "'s record.", () => { t.hrNotes = t.hrNotes.filter(n => n.id !== id); saveState(); renderHrPanel(); });
  };
  window.hrSaveGeneral = function () { const t = curT(); if (!t) return; t.generalRemarks = $("hr-general").value.trim(); saveState(); showToast("Remarks saved."); };

  // hook into existing renderers
  const _rst = renderSingleTeacherDashboard;
  renderSingleTeacherDashboard = function () { _rst(); renderHrPanel(); };
  const _sw = switchTab;
  switchTab = function (id) { if (coordMode && id !== "attendance") id = "attendance"; _sw(id); if (id === "attendance") renderAttendance(); };

  function applyRole() {
    coordMode = location.hash === "#coordinator";
    document.body.classList.toggle("coord-mode", coordMode);
    const util = $("cloud-sync-btn") && $("cloud-sync-btn").parentElement; if (util) util.style.display = coordMode ? "none" : "";
    const h1 = document.querySelector("#gsites-header h1"); if (h1) h1.textContent = coordMode ? "iFeel Teacher Attendance · Coordinators" : "iFeel Classroom Observation & Training Portal";
    if (coordMode) switchTab("attendance");
  }
  document.addEventListener("DOMContentLoaded", () => {
    const sel = $("att-campus"); sel.innerHTML = IFEEL_CAMPUSES.map(c => "<option>" + c + "</option>").join("");
    $("att-date").value = todayStr();
    sel.addEventListener("change", renderAttendance); $("att-date").addEventListener("change", () => { calYm = ($("att-date").value || todayStr()).slice(0, 7); renderAttendance(); });
    window.addEventListener("hashchange", applyRole); applyRole();
    try { const v = document.getElementById("view-attendance"); if (v && !v.classList.contains("hidden")) renderAttendance(); } catch (e) {}
  });
})();
