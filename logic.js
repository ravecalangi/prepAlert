// Mga panuntunan ng PrepAlert (walang UI dito, para madaling i-test at ipaliwanag sa defense)
(function (root) {
  const HOUR = 3600000, DAY = 86400000;
  const RING_WINDOW = 10 * 60000; // lampas 10 minuto = "missed", hindi na tutunog

  const pad = n => String(n).padStart(2, "0");
  // Petsa ayon sa oras ng device (hindi UTC)
  const dateKey = d => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const timeKey = d => { d = new Date(d); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const localDate = (date, time = "00:00") => new Date(`${date}T${time.slice(0, 5)}:00`);
  const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const startOfWeek = d => { const x = startOfDay(d); return addDays(x, -((x.getDay() + 6) % 7)); }; // Lunes

  // ---------- Deadline Danger Radar ----------
  function dangerLevel(task, now = new Date()) {
    if (task.completed_at) return "done";
    const left = new Date(task.due_at) - now;
    if (left < 0) return "overdue";
    if (left <= DAY) return "critical";
    if (left <= 3 * DAY) return "soon";
    return "later";
  }
  const needsAttention = (task, now = new Date()) => {
    const level = dangerLevel(task, now);
    return level === "overdue" || level === "critical" || (level === "soon" && task.importance === 3);
  };

  // ---------- Priority Decision Assistant ----------
  // Score = urgency (hanggang 60) + importance (hanggang 40)
  function priority(task, now = new Date()) {
    const left = new Date(task.due_at) - now;
    let urgency, when;
    if (left < 0) { urgency = 60; when = "Overdue"; }
    else if (left <= DAY) { urgency = 50; when = "Due within 24 hours"; }
    else if (left <= 3 * DAY) { urgency = 35; when = "Due within 3 days"; }
    else if (left <= 7 * DAY) { urgency = 20; when = "Due within 7 days"; }
    else { urgency = 5; when = "Due in more than 7 days"; }
    const weight = { 1: 10, 2: 25, 3: 40 }[task.importance];
    const urgent = urgency >= 35, important = task.importance >= 2;
    const action = urgent && important ? "Do first"
      : important ? "Schedule time for it"
      : urgent ? "Finish it quickly" : "Do it later";
    return {
      score: urgency + weight, urgency, weight, action,
      reason: `${when} (${urgency} urgency points) and ${["", "low", "medium", "high"][task.importance]} importance (${weight} points).`
    };
  }
  const rankTasks = (tasks, now = new Date()) => tasks.filter(t => !t.completed_at)
    .map(t => ({ task: t, ...priority(t, now) }))
    .sort((a, b) => b.score - a.score || new Date(a.task.due_at) - new Date(b.task.due_at));

  // ---------- Alarms ----------
  function occurrenceOn(alarm, day) {
    const key = dateKey(day);
    if (!alarm.repeat_days.length) return key === alarm.alarm_date ? localDate(key, alarm.alarm_time) : null;
    if (key < alarm.alarm_date || !alarm.repeat_days.includes(new Date(day).getDay())) return null;
    return localDate(key, alarm.alarm_time);
  }
  function nextOccurrence(alarm, now = new Date()) {
    if (!alarm.repeat_days.length) {
      const at = localDate(alarm.alarm_date, alarm.alarm_time);
      return at > now ? at : null;
    }
    let day = startOfDay(Math.max(now, localDate(alarm.alarm_date)));
    for (let i = 0; i <= 8; i++, day = addDays(day, 1)) {
      const at = occurrenceOn(alarm, day);
      if (at && at > now) return at;
    }
    return null;
  }
  // "ring" = patunugin ngayon, "missed" = lumampas habang sarado ang site, null = wala pa
  function alarmState(alarm, now = new Date()) {
    if (!alarm.enabled) return null;
    if (alarm.snooze_until) {
      const at = new Date(alarm.snooze_until);
      if (at > now) return null;
      return { type: now - at <= RING_WINDOW ? "ring" : "missed", at };
    }
    const since = Math.max(new Date(alarm.armed_at).getTime(), alarm.last_handled_at ? new Date(alarm.last_handled_at).getTime() : 0);
    // Hanapin ang pinakahuling nakaraang schedule (hanggang 7 araw pabalik)
    let at = null;
    if (!alarm.repeat_days.length) at = localDate(alarm.alarm_date, alarm.alarm_time);
    else for (let i = 0; i <= 7 && !at; i++) {
      const candidate = occurrenceOn(alarm, addDays(now, -i));
      if (candidate && candidate <= now) at = candidate;
    }
    if (!at || at > now || at.getTime() <= since) return null;
    return { type: now - at <= RING_WINDOW ? "ring" : "missed", at };
  }

  // ---------- Productivity at workload ----------
  const percent = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
  function progress(tasks, from, to) { // mga task na ang deadline ay nasa [from, to)
    const list = tasks.filter(t => new Date(t.due_at) >= from && new Date(t.due_at) < to);
    const done = list.filter(t => t.completed_at).length;
    return { total: list.length, done, pending: list.length - done, percent: percent(done, list.length) };
  }
  function workload(tasks, now = new Date(), days = 14, busyAt = 3) {
    return Array.from({ length: days }, (_, i) => {
      const date = addDays(startOfDay(now), i), key = dateKey(date);
      const list = tasks.filter(t => !t.completed_at && dateKey(t.due_at) === key);
      return { date, key, tasks: list, count: list.length, busy: list.length >= busyAt };
    });
  }
  // Para sa busy na araw: imungkahing gawin nang maaga ang pinakamababang priority
  function suggestions(load, now = new Date(), busyAt = 3) {
    const planned = load.map(d => d.count), out = [];
    load.forEach((day, i) => {
      if (!day.busy || i === 0) return;
      const movable = rankTasks(day.tasks, now).reverse();
      for (const item of movable) {
        if (planned[i] < busyAt) break;
        let best = -1;
        for (let j = 0; j < i; j++) if (planned[j] < busyAt - 1 && (best < 0 || planned[j] < planned[best])) best = j;
        if (best < 0) break;
        planned[best]++; planned[i]--;
        out.push({ task: item.task, from: day.date, to: load[best].date });
      }
    });
    return out;
  }

  const api = { HOUR, DAY, pad, dateKey, timeKey, localDate, startOfDay, addDays, startOfWeek, dangerLevel, needsAttention,
    priority, rankTasks, occurrenceOn, nextOccurrence, alarmState, percent, progress, workload, suggestions };
  if (typeof module !== "undefined") module.exports = api; else root.Logic = api;
})(this);
