(function () {
const L = window.Logic;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CATEGORIES = ["Assignment", "Quiz or exam", "Project", "Study", "Class", "Personal", "Other"];
const IMPORTANCE = { 1: "Low", 2: "Medium", 3: "High" };
const SOUNDS = { bell: "School bell", beep: "Digital beep", chime: "Soft chime", siren: "Urgent siren" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MODES = { focus: { name: "Focus", minutes: 25 }, short: { name: "Short break", minutes: 5 }, long: { name: "Long break", minutes: 15 } };
const LEVELS = { overdue: "Overdue", critical: "Within 24 hours", soon: "Within 3 days", later: "Later", done: "Done" };
const PAGES = {
  dashboard: ["Dashboard", ""], planner: ["Academic planner", "Your tasks by day, week, or month."],
  alarms: ["Alarms", "Keep PrepAlert open and your device awake so alarms can ring."],
  radar: ["Deadline Danger Radar", "The closer a dot is to the center, the sooner it’s due."],
  priority: ["Priority assistant", "What to do first, with the reason for each."],
  focus: ["Focus timer", "Pomodoro: study, then rest."], progress: ["Productivity", "Your finished work and focus time."],
  workload: ["Workload monitor", "Pending tasks in the next 14 days."],
  achievements: ["Achievements", "Your badges and daily streak."],
  profile: ["Profile", "Your basic information."]
};
const NAV_NAMES = { dashboard: "Dashboard", planner: "Planner", alarms: "Alarms", radar: "Danger radar", priority: "Priority", focus: "Focus timer", progress: "Productivity", workload: "Workload", achievements: "Achievements", profile: "Profile" };

const blank = () => ({ user: null, profile: {}, tasks: [], alarms: [], sessions: [], achievements: [] });
let S = blank();
let db, page = "dashboard", registering = false, editing = null;
let view = "week", cursor = new Date(), filterCategory = "", filterStatus = "", search = "";
let ringing = [], handled = new Set(), pomo = null, seen = {}, lastRender = "", lastSync = 0, recording = false;

// ---------- Helpers ----------
const fmt = (d, o) => new Date(d).toLocaleString("en-PH", o);
const fmtDay = d => fmt(d, { weekday: "short", month: "short", day: "numeric" });
const fmtTime = d => fmt(d, { hour: "numeric", minute: "2-digit" });
const fmtFull = d => `${fmtDay(d)}, ${fmtTime(d)}`;
const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem(`prepalert:${S.user.id}:${k}`)) ?? fallback; } catch (e) { return fallback; } },
  set(k, v) { try { localStorage.setItem(`prepalert:${S.user.id}:${k}`, JSON.stringify(v)); } catch (e) {} }
};
function toast(message, isError) {
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.textContent = message;
  $("#toasts").append(el);
  setTimeout(() => el.remove(), isError ? 8000 : 5000);
}
async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
const fail = e => { console.error(e); toast(`Couldn’t complete that. ${e.message || "Check your internet connection."}`, true); };

// ---------- Data ----------
// ---------- Theme engine ----------
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1,3),16)/255, g = parseInt(hex.slice(3,5),16)/255, b = parseInt(hex.slice(5,7),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b), l = (max+min)/2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d/(2-max-min) : d/(max+min);
  const h = max === r ? ((g-b)/d + (g<b?6:0))/6 : max === g ? ((b-r)/d+2)/6 : ((r-g)/d+4)/6;
  return [h*360, s, l];
}
function hslToHex(h, s, l) {
  const a = s * Math.min(l, 1-l);
  const f = n => { const k = (n + h/30) % 12; const c = l - a*Math.max(Math.min(k-3,9-k,1),-1); return Math.round(255*c).toString(16).padStart(2,"0"); };
  return "#" + f(0) + f(8) + f(4);
}
function applyTheme(hex) {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) hex = "#1f4a35";
  const [h, s, l] = hexToHsl(hex);
  const dark = hslToHex(h, Math.min(s*1.1,1), Math.max(l-0.1,0.08));
  const med  = hslToHex(h, Math.min(s*0.9,1), Math.min(l+0.1,0.55));
  const sage = hslToHex(h, Math.min(s*0.5,1), Math.min(l+0.35,0.72));
  const soft = hslToHex(h, Math.min(s*0.35,1), Math.min(l+0.5,0.92));
  const r = document.documentElement.style;
  r.setProperty("--forest", dark);
  r.setProperty("--forest-2", med);
  r.setProperty("--sage", sage);
  r.setProperty("--sage-soft", soft);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark);
}

// ---------- Badge definitions ----------
const BADGE_DEFS = [
  { id: "first_step",  label: "First Step",     desc: "Complete your first task",        svg: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 12l3 3 5-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' },
  { id: "five_today",  label: "Speed Runner",   desc: "Complete 5 tasks in one day",     svg: '<path d="M13 2L4.5 13.5H11L9 22l9-12h-6.5L13 2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
  { id: "streak_3",    label: "On Fire",        desc: "Maintain a 3-day streak",         svg: '<path d="M12 2c0 4-4 6-4 10a4 4 0 008 0c0-2-1-3.5-1-5 0 0-1 1.5-1 3a2 2 0 01-4 0c0-3 4-5 2-8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
  { id: "streak_7",    label: "Week Warrior",   desc: "Maintain a 7-day streak",         svg: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 9h18M8 4v5M16 4v5M7 14h3M14 14h3M7 17h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { id: "tasks_10",    label: "Getting Going",  desc: "Complete 10 tasks total",         svg: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
  { id: "tasks_50",    label: "Mountain Mover", desc: "Complete 50 tasks total",         svg: '<path d="M3 20L9 8l4 7 3-4 5 9H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
  { id: "focus_5",     label: "Deep Diver",     desc: "Finish 5 focus sessions",         svg: '<circle cx="12" cy="14" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 14V10M9 3h6M12 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { id: "all_today",   label: "Clean Sweep",    desc: "Complete all tasks due today",    svg: '<path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"/>' },
];
function calcStreak(tasks) {
  const doneDays = new Set(tasks.filter(t => t.completed_at).map(t => L.dateKey(t.completed_at)));
  let streak = 0, day = new Date();
  if (!doneDays.has(L.dateKey(day))) day = L.addDays(day, -1);
  while (doneDays.has(L.dateKey(day))) { streak++; day = L.addDays(day, -1); }
  return streak;
}
async function checkBadges() {
  if (!S.user) return;
  const earned = new Set(S.achievements.map(a => a.badge_id));
  const done = S.tasks.filter(t => t.completed_at);
  const todayKey = L.dateKey(new Date());
  const todayDone = done.filter(t => L.dateKey(t.completed_at) === todayKey).length;
  const streak = calcStreak(S.tasks);
  const dueToday = S.tasks.filter(t => L.dateKey(t.due_at) === todayKey);
  const allTodayDone = dueToday.length > 0 && dueToday.every(t => t.completed_at);
  const candidates = [
    done.length >= 1  && "first_step",
    todayDone >= 5    && "five_today",
    streak >= 3       && "streak_3",
    streak >= 7       && "streak_7",
    done.length >= 10 && "tasks_10",
    done.length >= 50 && "tasks_50",
    S.sessions.length >= 5 && "focus_5",
    allTodayDone      && "all_today",
  ].filter(Boolean).filter(id => !earned.has(id));
  for (const badge_id of candidates) {
    try {
      const row = await run(db.from("achievements").insert({ user_id: S.user.id, badge_id, earned_at: new Date().toISOString() }).select().single());
      S.achievements.push(row);
      const def = BADGE_DEFS.find(d => d.id === badge_id);
      toast("Badge unlocked: " + def.label + "!");
    } catch(e) { /* already earned or duplicate, skip */ }
  }
}

async function loadData() {
  const id = S.user.id;
  const since = L.addDays(new Date(), -90).toISOString();
  const [profile, tasks, alarms, sessions, achievements] = await Promise.all([
    run(db.from("profiles").select("*").eq("id", id).maybeSingle()),
    run(db.from("tasks").select("*").order("due_at")),
    run(db.from("alarms").select("*").order("alarm_time")),
    run(db.from("focus_sessions").select("*").gte("completed_at", since).order("completed_at")),
    run(db.from("achievements").select("*").eq("user_id", id))
  ]);
  if (!S.user || S.user.id !== id) return;
  S.profile = profile || {}; S.tasks = tasks; S.alarms = alarms; S.sessions = sessions;
  S.achievements = achievements || [];
  lastSync = Date.now();
  applyTheme(S.profile.theme_color || null);
}
async function saveRow(table, list, id, values) {
  const row = id ? await run(db.from(table).update(values).eq("id", id).select().single())
                 : await run(db.from(table).insert(values).select().single());
  const i = list.findIndex(x => x.id === row.id);
  if (i < 0) list.push(row); else list[i] = row;
  return row;
}

// ---------- Auth ----------
function setAuthMode(isRegister) {
  registering = isRegister;
  $("#authTitle").textContent = isRegister ? "Create your account" : "Log in";
  $("#authSubmit").textContent = isRegister ? "Create account" : "Log in";
  $("#authSwitch").textContent = isRegister ? "Already registered? Log in" : "New here? Create an account";
  $("#nameField").hidden = !isRegister;
  $("#authForm").full_name.required = isRegister;
  $("#authForm").password.autocomplete = isRegister ? "new-password" : "current-password";
  $("#authMsg").textContent = "";
}
async function submitAuth(event) {
  event.preventDefault();
  const f = event.target, button = $("#authSubmit"), msg = $("#authMsg");
  Sound.unlock();
  button.disabled = true; msg.textContent = "";
  try {
    const email = f.email.value.trim(), password = f.password.value;
    if (registering) {
      const full_name = f.full_name.value.trim();
      if (!full_name) throw new Error("Enter your full name.");
      const data = await run(db.auth.signUp({ email, password, options: { data: { full_name } } }));
      if (!data.session) {
        setAuthMode(false);
        msg.textContent = "Account request received. If you can’t log in, ask the PrepAlert team to turn off “Confirm email” in Supabase.";
      }
    } else await run(db.auth.signInWithPassword({ email, password }));
    f.password.value = "";
  } catch (e) { msg.textContent = e.message; }
  button.disabled = false;
}
function showAuth() {
  stopRinging();
  S = blank(); pomo = null; ringing = []; handled = new Set();
  ["#editor", "#moreMenu"].forEach(s => $(s).close());
  $("#view").innerHTML = ""; $("#notes").innerHTML = ""; $("#notes").hidden = true;
  $("#boot").hidden = true; $("#app").hidden = true; $("#auth").hidden = false;
}
async function startSession(user) {
  if (S.user && S.user.id === user.id) return;
  S = blank(); S.user = user;
  $("#auth").hidden = true; $("#boot").hidden = false; $("#boot").textContent = "Loading your data…";
  try { await loadData(); }
  catch (e) {
    $("#boot").innerHTML = `<p>Couldn’t load your data: ${esc(e.message)}</p><p>Check that the database setup was run in Supabase, then reload.</p><button class="btn" data-act="logout">Log out</button>`;
    return;
  }
  pomo = store.get("pomo", null) || { mode: "focus", endsAt: null, left: MODES.focus.minutes * 60000, count: 0, id: null };
  seen = store.get("reminders", {});
  $("#boot").hidden = true; $("#app").hidden = false;
  go(location.hash.slice(1) || "dashboard");
  tick();
}

// ---------- Shared pieces ----------
const panel = (title, body, extra = "") => `<section class="panel"><header><h2>${title}</h2>${extra}</header>${body}</section>`;
const empty = text => `<p class="empty">${text}</p>`;
function taskItem(t, extra = "") {
  const level = L.dangerLevel(t);
  const tag = level === "later" || level === "done" ? "" : `<span class="tag ${level}">${LEVELS[level]}</span>`;
  return `<div class="item ${t.completed_at ? "done" : ""}">
    <input type="checkbox" ${t.completed_at ? "checked" : ""} data-act="toggle-task" data-id="${t.id}" aria-label="Mark ${esc(t.title)} as done">
    <div class="item-main"><strong>${esc(t.title)}</strong>${tag}
      <small>${esc(fmtFull(t.due_at))} | ${esc(t.category)}${t.subject ? " | " + esc(t.subject) : ""} | ${IMPORTANCE[t.importance]} importance</small>
      ${t.description ? `<small>${esc(t.description)}</small>` : ""}${extra}</div>
    <div class="item-actions"><button class="link" data-act="edit-task" data-id="${t.id}">Edit</button><button class="link danger" data-act="delete-task" data-id="${t.id}">Delete</button></div>
  </div>`;
}
const taskList = (list, none) => list.length ? list.map(t => taskItem(t)).join("") : empty(none);
const meter = (label, p) => `<p><strong>${label}:</strong> ${p.done} of ${p.total} done (${p.percent}%)</p><div class="meter" role="img" aria-label="${p.percent}% complete"><i style="width:${p.percent}%"></i></div>`;
function periods(now = new Date()) {
  const day = L.startOfDay(now), week = L.startOfWeek(now);
  return { today: L.progress(S.tasks, day, L.addDays(day, 1)), week: L.progress(S.tasks, week, L.addDays(week, 7)) };
}
function last7() {
  return Array.from({ length: 7 }, (_, i) => {
    const date = L.addDays(new Date(), i - 6), key = L.dateKey(date);
    return { date, done: S.tasks.filter(t => t.completed_at && L.dateKey(t.completed_at) === key).length,
      focus: S.sessions.filter(s => L.dateKey(s.completed_at) === key) };
  });
}
function alarmWhen(a) {
  if (a.snooze_until && a.enabled) return `Snoozed until ${fmtTime(a.snooze_until)}`;
  const next = a.enabled && L.nextOccurrence(a);
  return next ? `Next: ${fmtFull(next)}` : a.enabled ? "No upcoming time" : "Off";
}

// ---------- Pages ----------
const VIEWS = {
  dashboard() {
    const now = new Date(), p = periods(now), todayKey = L.dateKey(now);
    const top = L.rankTasks(S.tasks)[0];
    const today = S.tasks.filter(t => L.dateKey(t.due_at) === todayKey);
    const upcoming = S.tasks.filter(t => !t.completed_at && new Date(t.due_at) > now && L.dateKey(t.due_at) !== todayKey).slice(0, 5);
    const done = S.tasks.filter(t => t.completed_at).length;
    const attention = S.tasks.filter(t => L.needsAttention(t));
    const streak = calcStreak(S.tasks);
    const week = last7(), weekDone = week.reduce((n, d) => n + d.done, 0), weekFocus = week.reduce((n, d) => n + d.focus.length, 0);
    const alarms = S.alarms.map(a => ({ a, next: a.enabled && (a.snooze_until ? new Date(a.snooze_until) : L.nextOccurrence(a)) }))
      .filter(x => x.next).sort((x, y) => x.next - y.next).slice(0, 3);
    return `<section class="next">${top
      ? `<div><p>Start with this</p><h2>${esc(top.task.title)}</h2><p>${esc(fmtFull(top.task.due_at))}. ${esc(top.reason)}</p></div><a class="btn" href="#priority">See full ranking</a>`
      : `<div><h2>No pending tasks</h2><p>Add your next assignment, quiz, or study session.</p></div><button class="btn" data-act="new-task">Add task</button>`}</section>
    <div class="figures"><div><b>${S.tasks.length - done}</b>Pending</div><div><b>${done}</b>Completed</div><div><b>${attention.length}</b>Need attention</div><div><b>${streak}</b>Day streak</div><div><b>${S.sessions.filter(s => L.dateKey(s.completed_at) === todayKey).length}</b>Focus sessions today</div></div>
    <div class="columns"><div>
      ${panel("Today’s activities", taskList(today, "Nothing scheduled today."))}
      ${panel("Upcoming deadlines", taskList(upcoming, "No upcoming deadlines."), `<a class="link" href="#planner">Open planner</a>`)}
    </div><div>
      ${panel("Productivity", meter("Today", p.today) + meter("This week", p.week) + `<p class="muted">In the last 7 days you finished ${weekDone} task(s) and ${weekFocus} focus session(s).</p>`)}
      ${panel("Needs attention", attention.length ? attention.slice(0, 4).map(t => `<div class="item"><div class="item-main"><strong>${esc(t.title)}</strong><small>${LEVELS[L.dangerLevel(t)]}: ${esc(fmtFull(t.due_at))}</small></div></div>`).join("") : empty("No urgent deadlines."), `<a class="link" href="#radar">Open radar</a>`)}
      ${panel("Next alarms", alarms.length ? alarms.map(x => `<div class="item"><div class="item-main"><strong>${esc(x.a.label)}</strong><small>${esc(fmtFull(x.next))}</small></div></div>`).join("") : empty("No alarms set."), `<a class="link" href="#alarms">Manage alarms</a>`)}
    </div></div>`;
  },

  planner() {
    const matches = t => (!filterCategory || t.category === filterCategory) && (!filterStatus || (filterStatus === "done") === !!t.completed_at)
      && (!search || `${t.title} ${t.subject} ${t.description}`.toLowerCase().includes(search.toLowerCase()));
    const list = S.tasks.filter(matches).sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
    const onDay = d => list.filter(t => L.dateKey(t.due_at) === L.dateKey(d));
    let title, body;
    if (view === "day") { title = fmt(cursor, { weekday: "long", month: "long", day: "numeric", year: "numeric" }); body = taskList(onDay(cursor), "No tasks on this day."); }
    else if (view === "week") {
      const start = L.startOfWeek(cursor);
      title = `${fmtDay(start)} to ${fmtDay(L.addDays(start, 6))}`;
      body = Array.from({ length: 7 }, (_, i) => { const d = L.addDays(start, i); return `<h3 class="day-head">${fmtDay(d)}</h3>${taskList(onDay(d), "No tasks.")}`; }).join("");
    } else {
      const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1), start = L.startOfWeek(first);
      const cells = Math.ceil(((first.getDay() + 6) % 7 + new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()) / 7) * 7;
      title = fmt(cursor, { month: "long", year: "numeric" });
      body = `<div class="month">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<span>${d}</span>`).join("")}${Array.from({ length: cells }, (_, i) => {
        const d = L.addDays(start, i), items = onDay(d);
        return `<button class="cell ${d.getMonth() !== first.getMonth() ? "out" : ""} ${L.dateKey(d) === L.dateKey(new Date()) ? "today" : ""} ${L.dateKey(d) === L.dateKey(cursor) ? "picked" : ""}" data-act="pick-day" data-date="${L.dateKey(d)}" aria-label="${fmtDay(d)}, ${items.length} tasks"><b>${d.getDate()}</b>${items.slice(0, 2).map(t => `<i>${esc(t.title)}</i>`).join("")}${items.length > 2 ? `<i>+${items.length - 2} more</i>` : ""}${items.length ? `<em>${items.length}</em>` : ""}</button>`;
      }).join("")}</div><h3 class="day-head">${fmtDay(cursor)}</h3>${taskList(onDay(cursor), "No tasks on this day.")}`;
    }
    const option = (v, label, current) => `<option value="${v}" ${v === current ? "selected" : ""}>${label}</option>`;
    return `<section class="panel"><header><div class="segmented">${["day", "week", "month"].map(v => `<button data-act="view" data-view="${v}" aria-pressed="${view === v}">${v}</button>`).join("")}</div>
      <div class="row"><button class="btn secondary small" data-act="move" data-step="-1">Previous</button><button class="btn secondary small" data-act="move" data-step="0">Today</button><button class="btn secondary small" data-act="move" data-step="1">Next</button></div></header>
      <div class="filters"><input id="search" type="search" placeholder="Search title or subject" aria-label="Search tasks" value="${esc(search)}">
      <select id="filterCategory" aria-label="Category">${option("", "All categories", filterCategory)}${CATEGORIES.map(c => option(c, c, filterCategory)).join("")}</select>
      <select id="filterStatus" aria-label="Status">${option("", "All statuses", filterStatus)}${option("pending", "Pending", filterStatus)}${option("done", "Completed", filterStatus)}</select></div>
      <h2>${title}</h2>${body}</section>
      ${panel("All matching tasks", taskList(list, "No tasks match. Use “Add task” to create one."))}`;
  },

  alarms() {
    const items = S.alarms.map(a => `<div class="item">
      <input type="checkbox" ${a.enabled ? "checked" : ""} data-act="toggle-alarm" data-id="${a.id}" aria-label="Turn ${esc(a.label)} on or off">
      <div class="item-main"><strong>${esc(a.label)}</strong><small>${fmtTime(L.localDate(a.alarm_date, a.alarm_time))} | ${a.repeat_days.length === 7 ? "Every day" : a.repeat_days.length ? "Every " + a.repeat_days.map(d => DAYS[d]).join(", ") : "Once"} | ${SOUNDS[a.sound]}</small><small>${esc(alarmWhen(a))}</small></div>
      <div class="item-actions"><button class="link" data-act="edit-alarm" data-id="${a.id}">Edit</button><button class="link danger" data-act="delete-alarm" data-id="${a.id}">Delete</button></div></div>`).join("");
    const permission = window.Notification ? Notification.permission : "unsupported";
    return panel("Sound and reminders", `<p>${Sound.ready() ? "Alarm sound is on for this visit." : "Alarm sound is off."} Browser notifications: ${permission === "granted" ? "allowed" : permission === "denied" ? "blocked in browser settings" : permission === "unsupported" ? "not available on this browser" : "not yet allowed"}.</p>
      <div class="row"><button class="btn" data-act="enable-sound">Enable sound</button><button class="btn secondary" data-act="enable-notify">Allow notifications</button></div>
      <p class="muted">Deadline reminders appear when a task is due within 24 hours, within 1 hour, and when it becomes overdue.</p>`)
      + panel("Your alarms", items || empty("No alarms yet. Set one a few minutes from now to test it."), `<button class="btn" data-act="new-alarm">Add alarm</button>`);
  },

  radar() {
    const open = S.tasks.filter(t => !t.completed_at);
    const angle = id => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7) * Math.PI / 180;
    const dots = open.map(t => {
      const level = L.dangerLevel(t), days = (new Date(t.due_at) - new Date()) / L.DAY;
      const r = days < 0 ? 18 : days <= 1 ? 28 + days * 28 : days <= 3 ? 60 + (days - 1) * 20 : days <= 7 ? 104 + (days - 3) * 9 : 165;
      const color = { overdue: "#a8342a", critical: "#d0604f", soon: "#b98200", later: "#2f6a4c" }[level];
      return `<a data-act="edit-task" data-id="${t.id}"><circle cx="${200 + r * Math.cos(angle(t.id))}" cy="${200 + r * Math.sin(angle(t.id))}" r="${t.importance * 2 + 4}" fill="${color}" stroke="#fffdf6" stroke-width="2"><title>${esc(t.title)}: ${LEVELS[level]}</title></circle></a>`;
    }).join("");
    const svg = `<svg class="radar" viewBox="0 0 400 400" role="img" aria-label="Radar of pending deadlines">
      <circle cx="200" cy="200" r="190" fill="#eef3e8"/><circle cx="200" cy="200" r="142" fill="#e3ecdc"/><circle cx="200" cy="200" r="100" fill="#d6e3cd"/><circle cx="200" cy="200" r="58" fill="#f0ddd3"/>
      <path d="M10 200H390M200 10V390" stroke="#a9c3a2"/>
      <g font-size="11" fill="#33483a" text-anchor="middle"><text x="200" y="154">24 hours</text><text x="200" y="112">3 days</text><text x="200" y="70">7 days</text><text x="200" y="25">Later</text></g>${dots}</svg>
      <p class="muted">Bigger dots mean higher importance. Dots at the center are overdue. Select a dot to open the task.</p>`;
    const group = (title, list) => list.length ? `<h3 class="day-head">${title} (${list.length})</h3>${taskList(list, "")}` : "";
    const lists = ["overdue", "critical", "soon"].map(k => group(LEVELS[k], open.filter(t => L.dangerLevel(t) === k))).join("");
    const urgent = open.filter(t => L.needsAttention(t)).length;
    return `<div class="columns"><div>${panel(`${urgent} need immediate attention`, lists || empty("No deadlines within 3 days."))}</div><div>${panel("Radar", svg)}</div></div>`;
  },

  priority() {
    const ranked = L.rankTasks(S.tasks);
    return panel("Recommended order", ranked.length ? ranked.map((r, i) => `<div class="item"><span class="score" title="Priority score out of 100">${r.score}</span><div class="item-main"><strong>${i + 1}. ${esc(r.task.title)}</strong><span class="tag">${r.action}</span><small>${esc(fmtFull(r.task.due_at))}</small><small>${esc(r.reason)}</small></div><div class="item-actions"><button class="link" data-act="complete-task" data-id="${r.task.id}">Mark done</button><button class="link" data-act="edit-task" data-id="${r.task.id}">Edit</button></div></div>`).join("") : empty("No pending tasks to rank."))
      + panel("How the score works", `<p>Score = urgency + importance (maximum 100). It follows fixed rules.</p>
      <p><strong>Urgency:</strong> overdue 60, within 24 hours 50, within 3 days 35, within 7 days 20, later 5.</p><p><strong>Importance:</strong> high 40, medium 25, low 10.</p>
      <p>Ties go to the earlier deadline. “Do first” means due within 3 days (or overdue) with medium or high importance.</p>`);
  },

  focus() {
    const todayKey = L.dateKey(new Date()), today = S.sessions.filter(s => L.dateKey(s.completed_at) === todayKey);
    return `<section class="panel timer"><div class="segmented">${Object.entries(MODES).map(([k, m]) => `<button data-act="mode" data-mode="${k}" aria-pressed="${pomo.mode === k}">${m.name}</button>`).join("")}</div>
      <svg class="timer-face" viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="#e3ecdc" stroke-width="12"/><circle id="timerArc" cx="100" cy="100" r="88" fill="none" stroke="#1f4a35" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 100 100)"/><text id="timerText" x="100" y="115" text-anchor="middle"></text></svg>
      <div class="row"><button class="btn" data-act="timer-toggle">${pomo.endsAt ? "Pause" : pomo.left < MODES[pomo.mode].minutes * 60000 ? "Resume" : "Start"}</button><button class="btn secondary" data-act="timer-reset">Reset</button></div>
      <p class="muted">After every 4th focus session, take a long break.</p></section>`
      + panel("Completed focus sessions", `<p>Today: <strong>${today.length}</strong> session(s), ${today.reduce((n, s) => n + s.minutes, 0)} minutes.</p>` + (today.map(s => `<div class="item"><div class="item-main">${s.minutes}-minute session<small>Finished ${fmtTime(s.completed_at)}</small></div></div>`).join("") || empty("Finish a 25-minute session to record it.")));
  },

  progress() {
    const p = periods(), all = S.tasks.length, done = S.tasks.filter(t => t.completed_at).length;
    const week = last7(), max = Math.max(1, ...week.map(d => d.done));
    const weekDone = week.reduce((n, d) => n + d.done, 0), minutes = week.reduce((n, d) => n + d.focus.reduce((m, s) => m + s.minutes, 0), 0);
    const best = week.reduce((a, b) => (b.done > a.done ? b : a));
    return panel("Completion", meter("Due today", p.today) + meter("Due this week (Monday to Sunday)", p.week) + meter("All tasks", { total: all, done, percent: L.percent(done, all) }) + `<p>Pending: <strong>${all - done}</strong></p>`)
      + panel("Tasks completed in the last 7 days", `<div class="bars">${week.map(d => `<div><b>${d.done}</b><i style="height:${d.done / max * 110}px"></i><span>${DAYS[d.date.getDay()]}</span></div>`).join("")}</div>`)
      + panel("Summary", `<p>You completed <strong>${weekDone}</strong> task(s) and studied for <strong>${minutes}</strong> focus minutes in the last 7 days.${weekDone ? ` Your most productive day was ${fmtDay(best.date)}.` : ""}</p>`
      + week.map(d => `<div class="item"><div class="item-main">${fmtDay(d.date)}<small>${d.done} task(s) completed, ${d.focus.length} focus session(s)</small></div></div>`).join(""));
  },

  workload() {
    const load = L.workload(S.tasks), max = Math.max(3, ...load.map(d => d.count)), tips = L.suggestions(load);
    return panel("Activities per day", load.map(d => `<div class="load-row ${d.busy ? "busy" : ""}"><span>${fmtDay(d.date)}</span><div class="meter"><i style="width:${d.count / max * 100}%"></i></div><span>${d.count}${d.busy ? " (busy)" : ""}</span></div>`).join("") + `<p class="muted">A day with 3 or more pending tasks is marked busy.</p>`)
      + panel("How to spread the work", tips.length ? tips.map(s => `<div class="item"><div class="item-main">Work on <strong>${esc(s.task.title)}</strong> early, on ${fmtDay(s.to)}.<small>It’s due on ${fmtDay(s.from)}, which is a busy day. Its deadline stays the same.</small></div><div class="item-actions"><button class="link" data-act="remind-early" data-id="${s.task.id}" data-date="${L.dateKey(s.to)}">Set a reminder</button></div></div>`).join("") : empty(load.some(d => d.busy) ? "No lighter earlier day is available. Check the priority assistant." : "Your next 14 days have no busy days."));
  },

  achievements() {
    const streak = calcStreak(S.tasks);
    const earned = new Set(S.achievements.map(a => a.badge_id));
    const done = S.tasks.filter(t => t.completed_at).length;
    const streakBar = streak > 0
      ? `<div class="streak-display"><svg viewBox="0 0 24 24" class="streak-icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2c0 4-4 6-4 10a4 4 0 008 0c0-2-1-3.5-1-5 0 0-1 1.5-1 3a2 2 0 01-4 0c0-3 4-5 2-8z"/></svg><div><strong>${streak}-day streak</strong><span>Keep completing tasks every day!</span></div></div>`
      : `<div class="streak-display muted"><svg viewBox="0 0 24 24" class="streak-icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2c0 4-4 6-4 10a4 4 0 008 0c0-2-1-3.5-1-5 0 0-1 1.5-1 3a2 2 0 01-4 0c0-3 4-5 2-8z"/></svg><div><strong>No streak yet</strong><span>Complete a task today to start one.</span></div></div>`;
    const badges = BADGE_DEFS.map(b => {
      const got = earned.has(b.id);
      return `<div class="badge-card ${got ? "earned" : "locked"}">
        <svg viewBox="0 0 24 24" class="badge-svg" fill="none" stroke="currentColor" stroke-width="1.8">${b.svg}</svg>
        <strong>${b.label}</strong><span>${b.desc}</span>
        ${got ? '<span class="tag">Earned</span>' : '<span class="badge-lock">Locked</span>'}
      </div>`;
    }).join("");
    return panel("Daily streak", streakBar)
      + panel(`Badges (${earned.size} of ${BADGE_DEFS.length})`, `<div class="badge-grid">${badges}</div>`)
      + panel("Your progress", `<p>Total tasks completed: <strong>${done}</strong></p><p>Focus sessions: <strong>${S.sessions.length}</strong></p>`);
  },

  profile() {
    const p = S.profile, field = (name, label, max, required) => `<label>${label}<input name="${name}" maxlength="${max}" value="${esc(p[name])}" ${required ? "required" : ""}></label>`;
    const themeHex = p.theme_color || "#1f4a35";
    return panel("Basic information", `<form id="profileForm" class="form-grid">${field("full_name", "Full name", 80, true)}${field("year_level", "Year or grade level", 30)}
      <label class="wide">Email<input value="${esc(S.user.email)}" disabled></label><div class="wide"><button class="btn">Save profile</button></div></form>`)
      + panel("Theme color", `<div class="theme-picker"><label for="themeColor">Pick your color</label><input type="color" id="themeColor" value="${themeHex}" class="color-wheel"><button class="btn" data-act="save-theme">Apply theme</button><button class="btn secondary" data-act="reset-theme">Reset to default</button></div>`)
      + panel("Account", `<button class="btn secondary" data-act="logout">Log out</button>`);
  }
};

// ---------- Navigation and rendering ----------
function buildNav() {
  const link = k => `<a href="#${k}" ${k === page ? 'aria-current="page"' : ""}><svg class="g"><use href="#s-${k}"/></svg><span>${NAV_NAMES[k]}</span></a>`;
  const main = ["dashboard", "planner", "alarms", "focus"];
  $("#nav").innerHTML = Object.keys(PAGES).map(link).join("");
  $("#tabs").innerHTML = main.map(link).join("") + `<button data-act="more" ${main.includes(page) ? "" : 'aria-current="page"'}><svg class="g"><use href="#s-more"/></svg><span>More</span></button>`;
  $("#moreList").innerHTML = Object.keys(PAGES).filter(k => !main.includes(k)).map(link).join("");
}
function go(name) {
  page = PAGES[name] ? name : "dashboard";
  $("#moreMenu").close();
  buildNav(); render(); window.scrollTo(0, 0);
}
function render() {
  if (!S.user || !pomo) return;
  const hello = (S.profile.full_name || "").split(" ")[0];
  $("#pageTitle").textContent = page === "dashboard" && hello ? `Hi, ${hello}` : PAGES[page][0];
  $("#pageSub").textContent = page === "dashboard" ? fmt(new Date(), { weekday: "long", month: "long", day: "numeric" }) : PAGES[page][1];
  $("#view").innerHTML = VIEWS[page]();
  lastRender = L.timeKey(new Date());
  updateTimer(); renderNotes();
  $("#soundBar").hidden = Sound.ready();
}

// ---------- Deadline reminders ----------
function reminders() {
  return S.tasks.filter(t => !t.completed_at).map(t => {
    const left = new Date(t.due_at) - Date.now();
    const stage = left < 0 ? "overdue" : left <= L.HOUR ? "hour" : left <= L.DAY ? "day" : null;
    return stage && { key: `${t.id}:${t.due_at}:${stage}`, task: t, text: { overdue: "Overdue", hour: "Due within 1 hour", day: "Due within 24 hours" }[stage] };
  }).filter(Boolean);
}
function renderNotes() {
  const list = reminders(), unread = list.filter(r => seen[r.key] !== "read").length;
  $("#noteCount").textContent = unread; $("#noteCount").hidden = !unread;
  $("#notes").innerHTML = `<div class="row"><h2>Reminders</h2>${unread ? '<button class="link" data-act="read-all">Mark all as read</button>' : ""}</div>`
    + (list.map(r => `<button class="item link" data-act="edit-task" data-id="${r.task.id}"><strong>${esc(r.task.title)}</strong><br>${r.text}: ${esc(fmtFull(r.task.due_at))}${seen[r.key] !== "read" ? ' <span class="tag">New</span>' : ""}</button>`).join("") || empty("No deadline reminders right now."));
}
async function notify(title, body, tag) {
  if (!window.Notification || Notification.permission !== "granted") return;
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) await reg.showNotification(title, { body, tag }); else new Notification(title, { body, tag });
  } catch (e) { console.warn(e); }
}
function checkReminders() {
  const fresh = reminders().filter(r => !seen[r.key]);
  if (!fresh.length) return;
  fresh.forEach(r => { seen[r.key] = "new"; notify(r.text, r.task.title, r.key); });
  store.set("reminders", seen);
  toast(fresh.length === 1 ? `${fresh[0].text}: ${fresh[0].task.title}` : `You have ${fresh.length} new deadline reminders.`);
  if (!ringing.length) Sound.play("chime");
  renderNotes();
}

// ---------- Alarm engine ----------
function checkAlarms() {
  const now = new Date();
  S.alarms.forEach(a => {
    const state = L.alarmState(a, now);
    if (!state) return;
    const key = `${a.id}:${state.at.getTime()}`;
    if (handled.has(key)) return;
    handled.add(key);
    if (state.type === "ring") {
      ringing.push({ id: a.id, at: state.at });
      notify("PrepAlert alarm", a.label, key);
    } else {
      toast(`Missed alarm: ${a.label} (${fmtFull(state.at)})`, true);
      finishAlarm(a);
    }
  });
  showRinging();
}
function showRinging() {
  ringing = ringing.filter(r => S.alarms.some(a => a.id === r.id && a.enabled));
  const dialog = $("#ringing");
  if (!ringing.length) { stopRinging(); return; }
  const alarm = S.alarms.find(a => a.id === ringing[0].id);
  if (dialog.dataset.id !== alarm.id || !dialog.open) {
    dialog.dataset.id = alarm.id;
    $("#ringLabel").textContent = alarm.label;
    $("#ringTime").textContent = fmtTime(ringing[0].at);
    if (!dialog.open) dialog.showModal();
    Sound.start(alarm.sound);
  }
  $("#ringSoundNote").innerHTML = Sound.ready() ? "" : 'Your browser blocked the sound. <button class="link" data-act="enable-sound">Tap to play it</button>';
}
function stopRinging() { Sound.stop(); const d = $("#ringing"); d.dataset.id = ""; if (d.open) d.close(); }
// Binabago muna sa screen, saka sine-save, para tumigil agad ang tunog kahit mabagal ang internet
async function patchAlarm(alarm, values) {
  Object.assign(alarm, values);
  try { await run(db.from("alarms").update(values).eq("id", alarm.id)); } catch (e) { fail(e); }
}
function finishAlarm(a) {
  const values = { last_handled_at: new Date().toISOString(), snooze_until: null };
  if (!a.repeat_days.length) values.enabled = false;
  return patchAlarm(a, values).then(render);
}
function answerAlarm(snooze) {
  const current = ringing.shift();
  const alarm = current && S.alarms.find(a => a.id === current.id);
  stopRinging();
  if (alarm) {
    if (snooze) patchAlarm(alarm, { snooze_until: new Date(Date.now() + 5 * 60000).toISOString(), last_handled_at: new Date().toISOString() }).then(render);
    else finishAlarm(alarm);
    toast(snooze ? "Snoozed for 5 minutes." : "Alarm dismissed.");
  }
  showRinging(); render();
}

// ---------- Pomodoro ----------
const savePomo = () => store.set("pomo", pomo);
function setMode(mode) { Object.assign(pomo, { mode, endsAt: null, left: MODES[mode].minutes * 60000, id: null }); savePomo(); }
function updateTimer() {
  if (!pomo) return;
  const left = pomo.endsAt ? Math.max(0, pomo.endsAt - Date.now()) : pomo.left;
  const seconds = Math.ceil(left / 1000), text = `${L.pad(Math.floor(seconds / 60))}:${L.pad(seconds % 60)}`;
  document.title = pomo.endsAt ? `${text} ${MODES[pomo.mode].name} | PrepAlert` : "PrepAlert";
  if (!$("#timerText")) return;
  $("#timerText").textContent = text;
  $("#timerArc").style.strokeDashoffset = 100 - left / (MODES[pomo.mode].minutes * 60000) * 100;
}
async function checkTimer() {
  if (!pomo || !pomo.endsAt || pomo.endsAt > Date.now() || recording) return;
  recording = true;
  const finished = { ...pomo };
  let next = "focus";
  if (finished.mode === "focus") { pomo.count++; next = pomo.count % 4 === 0 ? "long" : "short"; }
  setMode(next);
  Sound.play("chime");
  const message = finished.mode === "focus" ? `Focus session done. Time for a ${MODES[next].name.toLowerCase()}.` : "Break is over. Ready to focus?";
  toast(message); notify("PrepAlert timer", message, "pomodoro");
  if (finished.mode === "focus") await saveSession({ id: finished.id, minutes: MODES.focus.minutes, completed_at: new Date(finished.endsAt).toISOString() });
  recording = false;
  render();
}
async function saveSession(row) {
  const waiting = store.get("unsaved", []).filter(x => x.id !== row.id).concat(row);
  store.set("unsaved", waiting);
  await flushSessions();
}
async function flushSessions() {
  for (const row of store.get("unsaved", [])) {
    const { error } = await db.from("focus_sessions").insert(row);
    if (error && error.code !== "23505") { toast("Focus session not yet saved. PrepAlert will try again.", true); return; }
    if (!S.sessions.some(s => s.id === row.id)) S.sessions.push(row);
    store.set("unsaved", store.get("unsaved", []).filter(x => x.id !== row.id));
  }
}

// ---------- Editors ----------
function openEditor(kind, id, preset = {}) {
  const list = kind === "task" ? S.tasks : S.alarms, row = id ? list.find(x => x.id === id) : null;
  editing = { kind, id: row ? row.id : null, original: row };
  const soon = new Date(Date.now() + (kind === "task" ? L.DAY : 2 * 60000));
  const options = (entries, selected) => entries.map(([v, label]) => `<option value="${esc(v)}" ${String(v) === String(selected) ? "selected" : ""}>${esc(label)}</option>`).join("");
  let fields;
  if (kind === "task") {
    const t = row || { title: "", description: "", subject: "", category: "Assignment", importance: 2, due_at: soon };
    fields = `<label class="wide">Task title<input name="title" required maxlength="120" value="${esc(t.title)}"></label>
      <label class="wide">Description<textarea name="description" rows="3" maxlength="1000">${esc(t.description)}</textarea></label>
      <label>Subject<input name="subject" maxlength="80" value="${esc(t.subject)}"></label><label>Category<select name="category">${options(CATEGORIES.map(c => [c, c]), t.category)}</select></label>
      <label>Due or scheduled date<input name="date" type="date" required value="${L.dateKey(t.due_at)}"></label><label>Time<input name="time" type="time" required value="${L.timeKey(t.due_at)}"></label>
      <label class="wide">Importance<select name="importance">${options(Object.entries(IMPORTANCE), t.importance)}</select></label>`;
  } else {
    const a = row || { label: "", sound: "bell", alarm_date: L.dateKey(soon), alarm_time: L.timeKey(soon), repeat_days: [], task_id: "", ...preset };
    fields = `<label class="wide">Linked task (optional)<select name="task_id">${options([["", "No linked task"], ...S.tasks.filter(t => !t.completed_at || t.id === a.task_id).map(t => [t.id, t.title])], a.task_id || "")}</select></label>
      <label class="wide">Alarm label<input name="label" required maxlength="80" value="${esc(a.label)}"></label>
      <label>Date (start date if repeating)<input name="date" type="date" required value="${a.alarm_date}"></label><label>Time<input name="time" type="time" required value="${a.alarm_time.slice(0, 5)}"></label>
      <fieldset class="days wide"><legend>Repeat on (leave blank to ring once)</legend>${DAYS.map((d, i) => `<label><input type="checkbox" name="repeat" value="${i}" ${a.repeat_days.includes(i) ? "checked" : ""}>${d}</label>`).join("")}<button type="button" class="link" data-act="every-day">Every day</button></fieldset>
      <label>Sound<select name="sound">${options(Object.entries(SOUNDS), a.sound)}</select></label><div class="row"><button type="button" class="btn secondary" data-act="test-sound">Test sound</button></div>`;
  }
  $("#editorForm").innerHTML = `<h2>${row ? "Edit" : "Add"} ${kind}</h2><div class="form-grid">${fields}<p class="form-msg wide" id="editorMsg" role="alert"></p><div class="row wide"><button class="btn" id="editorSave">Save ${kind}</button><button type="button" class="btn secondary" data-act="close-editor">Cancel</button></div></div>`;
  $("#notes").hidden = true;
  $("#editor").showModal();
}
async function submitEditor(event) {
  event.preventDefault();
  const f = event.target, msg = $("#editorMsg"), button = $("#editorSave"), v = n => f.elements[n].value.trim();
  button.disabled = true;
  try {
    const due = L.localDate(v("date"), v("time"));
    if (isNaN(due)) throw new Error("Enter a valid date and time.");
    if (editing.kind === "task") {
      if (!v("title")) throw new Error("Enter a task title.");
      await saveRow("tasks", S.tasks, editing.id, { user_id: S.user.id, title: v("title"), description: v("description"), subject: v("subject"), category: v("category"), importance: Number(v("importance")), due_at: due.toISOString() });
      S.tasks.sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
    } else {
      if (!v("label")) throw new Error("Enter an alarm label.");
      const repeat_days = [...f.querySelectorAll("[name=repeat]:checked")].map(x => Number(x.value));
      if (!repeat_days.length && due <= new Date()) throw new Error("Choose a future date and time.");
      Sound.unlock().then(() => { $("#soundBar").hidden = Sound.ready(); });
      await saveRow("alarms", S.alarms, editing.id, { user_id: S.user.id, task_id: v("task_id") || null, label: v("label"), sound: v("sound"), alarm_date: v("date"), alarm_time: v("time"), repeat_days, enabled: true, armed_at: new Date().toISOString(), last_handled_at: null, snooze_until: null });
    }
    $("#editor").close(); toast(`${editing.kind === "task" ? "Task" : "Alarm"} saved.`); render(); checkReminders();
  } catch (e) { msg.textContent = e.message; }
  button.disabled = false;
}
async function setDone(id, done) {
  const task = S.tasks.find(t => t.id === id);
  try {
    await saveRow("tasks", S.tasks, id, { completed_at: done ? new Date().toISOString() : null });
    if (done) for (const a of S.alarms.filter(a => a.task_id === id && a.enabled && !a.repeat_days.length)) await patchAlarm(a, { enabled: false, snooze_until: null });
    toast(done ? `Completed: ${task.title}` : "Task moved back to pending.");
    if (done) await checkBadges();
  } catch (e) { fail(e); }
  render();
}
async function remove(table, list, id) {
  await run(db.from(table).delete().eq("id", id));
  const i = list.findIndex(x => x.id === id);
  if (i >= 0) list.splice(i, 1);
}

// ---------- Actions ----------
const ACTIONS = {
  "new-task": () => openEditor("task"), "new-alarm": () => openEditor("alarm"),
  "edit-task": el => openEditor("task", el.dataset.id), "edit-alarm": el => openEditor("alarm", el.dataset.id),
  "close-editor": () => $("#editor").close(),
  "toggle-task": el => setDone(el.dataset.id, el.checked), "complete-task": el => setDone(el.dataset.id, true),
  async "delete-task"(el) {
    if (!confirm("Delete this task and any alarms linked to it?")) return;
    await remove("tasks", S.tasks, el.dataset.id);
    S.alarms = S.alarms.filter(a => a.task_id !== el.dataset.id);
    showRinging(); render();
  },
  async "delete-alarm"(el) { if (!confirm("Delete this alarm?")) return; await remove("alarms", S.alarms, el.dataset.id); showRinging(); render(); },
  async "toggle-alarm"(el) {
    const a = S.alarms.find(x => x.id === el.dataset.id), on = el.checked;
    if (on && !a.repeat_days.length && !L.nextOccurrence(a)) { toast("That time has passed. Choose a new date and time."); render(); openEditor("alarm", a.id); return; }
    await patchAlarm(a, { enabled: on, snooze_until: null, armed_at: new Date().toISOString() });
    showRinging(); render();
  },
  "every-day": () => document.querySelectorAll("[name=repeat]").forEach(c => c.checked = true),
  async "test-sound"() { if (await Sound.unlock()) Sound.play($("#editorForm").elements.sound.value); else toast("Sound is blocked in this browser.", true); $("#soundBar").hidden = Sound.ready(); },
  async "enable-sound"() {
    if (!await Sound.unlock()) return toast("Couldn’t enable sound. Check your browser settings.", true);
    if (ringing.length) { $("#ringing").dataset.id = ""; showRinging(); } else Sound.play("bell");
    render();
  },
  async "enable-notify"() {
    if (!window.Notification) return toast("This browser doesn’t support notifications here.");
    await Notification.requestPermission(); render();
  },
  snooze: () => answerAlarm(true), dismiss: () => answerAlarm(false),
  "toggle-notes"() { const n = $("#notes"); n.hidden = !n.hidden; $(".bell").setAttribute("aria-expanded", String(!n.hidden)); },
  "read-all"() { reminders().forEach(r => seen[r.key] = "read"); store.set("reminders", seen); renderNotes(); },
  view: el => { view = el.dataset.view; render(); },
  move(el) {
    const step = Number(el.dataset.step);
    if (!step) cursor = new Date();
    else if (view === "month") cursor = new Date(cursor.getFullYear(), cursor.getMonth() + step, 1);
    else cursor = L.addDays(cursor, step * (view === "week" ? 7 : 1));
    render();
  },
  "pick-day": el => { cursor = L.localDate(el.dataset.date); render(); },
  "remind-early"(el) {
    const t = S.tasks.find(x => x.id === el.dataset.id);
    openEditor("alarm", null, { task_id: t.id, label: `Work on: ${t.title}`.slice(0, 80), alarm_date: el.dataset.date, alarm_time: "18:00" });
  },
  mode: el => { if (pomo.endsAt && !confirm("Stop the running timer?")) return; setMode(el.dataset.mode); render(); },
  "timer-toggle"() {
    Sound.unlock().then(() => { $("#soundBar").hidden = Sound.ready(); });
    if (pomo.endsAt) { pomo.left = Math.max(0, pomo.endsAt - Date.now()); pomo.endsAt = null; }
    else { pomo.endsAt = Date.now() + pomo.left; pomo.id = pomo.id || crypto.randomUUID(); }
    savePomo(); render();
  },
  "timer-reset": () => { setMode(pomo.mode); render(); },
  more: () => $("#moreMenu").showModal(),
  async "save-theme"() {
    const hex = $("#themeColor").value;
    applyTheme(hex);
    try {
      S.profile = await run(db.from("profiles").update({ theme_color: hex }).eq("id", S.user.id).select().single());
      toast("Theme saved.");
    } catch(e) { fail(e); }
  },
  async "reset-theme"() {
    applyTheme("#1f4a35");
    try {
      S.profile = await run(db.from("profiles").update({ theme_color: null }).eq("id", S.user.id).select().single());
      toast("Theme reset to default.");
      render();
    } catch(e) { fail(e); }
  },
  async logout() { await db.auth.signOut({ scope: "local" }); showAuth(); }
};

document.addEventListener("click", async event => {
  if (event.target.id === "moreMenu") $("#moreMenu").close();
  if (!event.target.closest(".notes, .bell")) $("#notes").hidden = true;
  const el = event.target.closest("[data-act]");
  if (!el) return;
  try { await ACTIONS[el.dataset.act](el); } catch (e) { fail(e); render(); }
});
document.addEventListener("input", event => {
  const t = event.target;
  if (t.id === "search") { search = t.value; const at = t.selectionStart; render(); const box = $("#search"); box.focus(); box.setSelectionRange(at, at); }
  if (t.id === "filterCategory") { filterCategory = t.value; render(); }
  if (t.id === "filterStatus") { filterStatus = t.value; render(); }
  if (t.name === "task_id" && t.value) {
    const label = $("#editorForm").elements.label, task = S.tasks.find(x => x.id === t.value);
    if (!label.value) label.value = task.title.slice(0, 80);
  }
});
document.addEventListener("submit", async event => {
  if (event.target.id === "authForm") return submitAuth(event);
  if (event.target.id === "editorForm") return submitEditor(event);
  if (event.target.id === "profileForm") {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.target)].map(([k, v]) => [k, v.trim()]));
    try { S.profile = await run(db.from("profiles").upsert({ id: S.user.id, ...values }).select().single()); toast("Profile saved."); render(); }
    catch (e) { fail(e); }
  }
});
$("#ringing").addEventListener("cancel", e => e.preventDefault()); // dapat Snooze o Dismiss
$("#ringing").addEventListener("close", () => { if (ringing.length) { $("#ringing").dataset.id = ""; showRinging(); } });
$("#authSwitch").addEventListener("click", () => setAuthMode(!registering));

// Password toggle
document.addEventListener("click", event => {
  if (event.target.closest(".toggle-password")) {
    const btn = event.target.closest(".toggle-password");
    const input = btn.previousElementSibling;
    const isVisible = btn.dataset.visible === "true";
    input.type = isVisible ? "password" : "text";
    btn.dataset.visible = !isVisible;
    btn.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
    btn.querySelector("use").setAttribute("href", isVisible ? "#s-eye" : "#s-eye-off");
  }
});

window.addEventListener("hashchange", () => { if (S.user && pomo) go(location.hash.slice(1)); });

// ---------- Orasan ----------
// Typing sa form o search: huwag i-redraw para hindi mawala ang tina-type
const busyTyping = () => $("#editor").open || (document.activeElement && document.activeElement.closest("#view") && document.activeElement.matches("input, select, textarea"));
async function sync() {
  if (!S.user || !pomo || busyTyping()) return;
  lastSync = Date.now();
  try { await flushSessions(); await loadData(); if (!busyTyping()) render(); } catch (e) { console.warn(e); }
}
function tick() {
  if (!S.user || !pomo) return;
  checkAlarms(); Sound.pulse(); updateTimer(); checkTimer(); checkReminders();
  if (L.timeKey(new Date()) !== lastRender && !busyTyping()) render();
  if (Date.now() - lastSync > 120000) sync();
}
// Web Worker ang orasan dahil mas hindi ito pinapabagal sa background tab
try {
  const worker = new Worker(URL.createObjectURL(new Blob(["setInterval(() => postMessage(1), 1000)"], { type: "text/javascript" })));
  worker.onmessage = tick;
} catch (e) { setInterval(tick, 1000); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) { tick(); sync(); } });

// ---------- Start ----------
function init() {
  const c = window.PREPALERT_CONFIG || {};
  if (!window.supabase) { $("#boot").textContent = "Couldn’t load Supabase. Check your internet connection and reload."; return; }
  if (!c.SUPABASE_URL || c.SUPABASE_URL.includes("YOUR-") || c.SUPABASE_KEY.includes("YOUR-")) {
    $("#boot").textContent = "Almost ready: put your Supabase Project URL and publishable key in config.js, then reload."; return;
  }
  db = window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_KEY);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  // setTimeout: iwasan ang pagtawag sa Supabase sa loob mismo ng auth callback
  db.auth.onAuthStateChange((event, session) => setTimeout(() => {
    if (session) startSession(session.user); else if (event === "INITIAL_SESSION" || event === "SIGNED_OUT") showAuth();
  }, 0));
}
init();
})();
