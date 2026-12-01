# 📋 PrepAlert Testing Checklist

Gamitin ito bago ang demo para sigurado na lahat ay gumagana!

---

## 🔐 Authentication (5 minutes)

### Registration
- [ ] Nag-load ang login page
- [ ] "New here? Create an account" link gumagana
- [ ] Nag-register ng test account (email: `test1@example.com`, password: `test123456`)
- [ ] Nag-redirect sa dashboard pagkatapos mag-register
- [ ] Nakita ang welcome message with name

### Login/Logout
- [ ] Nag-logout successfully
- [ ] Nag-login gamit ang parehong credentials
- [ ] Nag-load ang previous data (kung meron na)
- [ ] Reload page → still logged in (until logout)

### Multiple Accounts
- [ ] Gumawa ng 2nd account (`test2@example.com`)
- [ ] Log in as user 1 → gumawa ng task
- [ ] Log out → log in as user 2
- [ ] User 2 HINDI nakakakita ng task ng user 1 ✅

**Expected Result**: Bawat user ay may sariling isolated data

---

## 📝 Tasks Management (10 minutes)

### Create Task
- [ ] Click "Add task" button
- [ ] Punan ang form:
  - Title: "Sample Assignment"
  - Category: "Assignment"
  - Subject: "Math"
  - Importance: High
  - Due date: Tomorrow 11:59 PM
  - Description: "Sample description"
- [ ] Save → lumabas sa dashboard
- [ ] Check sa Planner → nandoon din

### Edit Task
- [ ] Click "Edit" sa task
- [ ] Change title to "Updated Assignment"
- [ ] Change importance to Medium
- [ ] Save → nag-update ang display

### Complete Task
- [ ] Click checkbox sa task
- [ ] Naging checked at may strikethrough
- [ ] Lumabas sa Productivity stats
- [ ] Reload → still marked as done

### Delete Task
- [ ] Click "Delete" sa task
- [ ] Confirm → nawala sa list
- [ ] Reload → permanently deleted

### Filter and Search
- [ ] Gumawa ng 5 tasks (different categories at dates)
- [ ] Sa Planner, try ang:
  - [ ] Search by title
  - [ ] Filter by category
  - [ ] Filter by status (pending/completed)
- [ ] Filters ay gumagana nang sabay-sabay

**Expected Result**: CRUD operations ay gumagana at nag-pe-persist

---

## ⏰ Alarms (15 minutes)

### Setup Sound
- [ ] Click "Enable sound" button
- [ ] Lumabas ang "Alarm sound is on" message
- [ ] Sound bar nawala

### Notifications Permission
- [ ] Click "Allow notifications"
- [ ] Browser nag-request ng permission
- [ ] Allow → status nag-update

### Create Alarm
- [ ] Go to Alarms page
- [ ] Click "Add alarm"
- [ ] Set alarm 2 minutes from current time
- [ ] Label: "Test Alarm"
- [ ] Sound: School bell
- [ ] Repeat: No repeat (once only)
- [ ] Save → lumabas sa list

### Wait for Alarm (IMPORTANT!)
- [ ] Huwag i-close ang tab
- [ ] Keep device awake
- [ ] After 2 minutes, dapat:
  - [ ] May sound na tumunog
  - [ ] Lumabas ang alarm dialog
  - [ ] May browser notification (kung naka-allow)

### Test Snooze
- [ ] Pag tumunog → click "Snooze 5 minutes"
- [ ] Dialog nagsara
- [ ] Alarm status shows "Snoozed until..."
- [ ] After 5 minutes → tumunog ulit

### Test Dismiss
- [ ] Pag tumunog → click "Dismiss"
- [ ] Dialog nagsara
- [ ] Alarm nag-off (kung once only)
- [ ] No repeat alarm: enabled = false

### Recurring Alarm
- [ ] Gumawa ng bagong alarm
- [ ] Set "Repeat every: Mon, Wed, Fri"
- [ ] Save
- [ ] After dismiss, dapat enabled pa rin
- [ ] Next occurrence ay tama

### Missed Alarm
- [ ] Set alarm 1 minute from now
- [ ] I-close ang tab
- [ ] Wait 11 minutes
- [ ] Buksan ulit → dapat "Missed alarm" notification

**Expected Result**: Alarms tumutunog on time, snooze/dismiss gumagana

---

## 📅 Planner Views (5 minutes)

### Day View
- [ ] Switch to "day" view
- [ ] Nakita ang tasks for selected day
- [ ] "Previous" / "Today" / "Next" buttons gumagana

### Week View
- [ ] Switch to "week" view
- [ ] Nakita ang 7 days (Mon-Sun)
- [ ] Tasks ay grouped by day
- [ ] Navigate to previous/next week

### Month View
- [ ] Switch to "month" view
- [ ] Calendar layout ay tama
- [ ] Tasks appear as dots sa dates
- [ ] Click date → show tasks for that day
- [ ] Grey dates = previous/next month

**Expected Result**: Lahat ng views ay accurate at navigable

---

## 🎯 Deadline Features

### Danger Radar
- [ ] Go to Danger Radar page
- [ ] Gumawa ng tasks:
  - [ ] 1 overdue (past date)
  - [ ] 1 due today
  - [ ] 1 due tomorrow
  - [ ] 1 due next week
- [ ] Check radar:
  - [ ] Overdue = center (red)
  - [ ] Today = close to center (orange)
  - [ ] Tomorrow = medium distance (yellow-ish)
  - [ ] Next week = far from center (green)
- [ ] Bigger dots = higher importance
- [ ] Click dot → opens task editor

### Priority Assistant
- [ ] Go to Priority page
- [ ] Check ranking order:
  - [ ] Overdue + high importance = highest score
  - [ ] Soon + low importance = lower score
- [ ] Scores are computed correctly (check guide sa README)
- [ ] "Mark done" button gumagana

### Deadline Reminders
- [ ] Gumawa ng task due in 30 minutes
- [ ] Wait → dapat may notification:
  - [ ] "Due within 1 hour" (when <1 hour)
  - [ ] "Due within 24 hours" (when <24 hours)
  - [ ] "Overdue" (when past due)
- [ ] Bell icon shows badge count
- [ ] Click bell → open reminders panel
- [ ] "Mark all as read" gumagana

**Expected Result**: Radar, priority, at reminders ay accurate

---

## 🍅 Pomodoro Timer (25+ minutes)

### Mode Switching
- [ ] Switch between Focus / Short break / Long break
- [ ] Timer resets sa correct duration:
  - Focus = 25 min
  - Short break = 5 min
  - Long break = 15 min

### Timer Controls
- [ ] Click "Start" → timer countdown begins
- [ ] Display updates every second
- [ ] Progress circle animates
- [ ] Click "Pause" → timer stops
- [ ] Click "Resume" → continues from where it stopped
- [ ] Click "Reset" → back to full time

### Complete Session (IMPORTANTE PARA SA DEMO!)
- [ ] Start 25-minute focus session
- [ ] Wait until 0:00 (or test with shorter time in code)
- [ ] Session completes → auto-switches to break mode
- [ ] Session record saved sa database
- [ ] Lumabas sa "Completed focus sessions" list
- [ ] Session count nag-update

### Session Counter
- [ ] After 4 focus sessions → suggests long break
- [ ] Counter resets correctly

### Persistence
- [ ] Nag-pause ng timer
- [ ] Reload page
- [ ] Timer state na-restore (time left, mode, etc.)

**Expected Result**: Timer accurate, sessions naka-record

---

## 📊 Productivity Stats (5 minutes)

### Completion Meters
- [ ] "Due today" meter → shows correct %
- [ ] "Due this week" meter → shows correct %
- [ ] "All tasks" meter → shows correct %

### 7-Day Chart
- [ ] Bar chart shows tasks completed per day
- [ ] Bars proportional sa count
- [ ] Correct day labels (Sun-Sat)

### Focus Summary
- [ ] Shows total focus sessions last 7 days
- [ ] Shows total minutes
- [ ] Most productive day identified

### Real-time Updates
- [ ] Complete a task → meters update immediately
- [ ] Finish a focus session → stats update

**Expected Result**: Stats reflect actual data accurately

---

## 📈 Workload Monitor (5 minutes)

### Workload Display
- [ ] Shows next 14 days
- [ ] Task count per day accurate
- [ ] "Busy" badge appears on days with 3+ tasks
- [ ] Progress bars proportional

### Suggestions
- [ ] Pag may busy day → may suggestions
- [ ] Suggests moving work to lighter day
- [ ] "Set a reminder" button gumagana
- [ ] Creates reminder for suggested date

**Expected Result**: Workload accurately reflects upcoming tasks

---

## 👤 Profile Management (2 minutes)

### Edit Profile
- [ ] Go to Profile page
- [ ] Edit fields:
  - Full name
  - Course/strand
  - Year/grade level
  - School
- [ ] Save → data na-update
- [ ] Reload → changes persist
- [ ] Dashboard greeting updates (if changed name)

### Email Display
- [ ] Email field is disabled (read-only)
- [ ] Shows correct email from account

**Expected Result**: Profile editable except email

---

## 🌐 Cross-Device Sync (10 minutes)

### Setup
- [ ] Deploy sa Netlify (or use local for both)
- [ ] Open sa laptop browser
- [ ] Open sa phone browser (same URL)
- [ ] Login with SAME account sa dalawa

### Task Sync
- [ ] Laptop: gumawa ng task "Device Test"
- [ ] Phone: reload → dapat lumabas ang task
- [ ] Phone: edit task → change title
- [ ] Laptop: reload → dapat nag-update

### Real-time vs Manual Sync
- [ ] Data syncs on page load/refresh
- [ ] No automatic real-time sync (expected behavior)
- [ ] Actions trigger fetch → updates UI

### Cross-Device Alarm
- [ ] Laptop: set alarm 2 min from now
- [ ] Phone: reload → dapat nakita ang alarm
- [ ] Wait → both devices should ring (kung bukas both)

**Expected Result**: Data consistent across devices after refresh

---

## 🔊 Sound & Notifications (5 minutes)

### Browser Sound
- [ ] Fresh page load → sound is OFF by default
- [ ] Click "Enable sound" → plays test sound
- [ ] Sound works sa alarms
- [ ] Sound works sa reminders (chime)

### Browser Notifications
- [ ] Desktop: notification appears outside browser
- [ ] Mobile: notification appears sa notification center
- [ ] Click notification → opens PrepAlert tab
- [ ] Multiple notifications don't spam

### Limitations
- [ ] Alarm HINDI tumutunog pag:
  - [ ] Tab is closed
  - [ ] Phone is locked
  - [ ] Browser is closed
- [ ] Document this sa limitations section! ⚠️

**Expected Result**: Sound at notifications work within browser limitations

---

## 🐛 Error Handling (5 minutes)

### No Internet
- [ ] Disconnect internet
- [ ] Try to add task → shows error toast
- [ ] Reconnect → can save now

### Invalid Data
- [ ] Try to save task with empty title → validation error
- [ ] Try to register with existing email → error message
- [ ] Try wrong password → "Invalid credentials"

### Database Errors
- [ ] Check na may proper error messages
- [ ] No white screen of death
- [ ] Error toasts have red background

**Expected Result**: Errors handled gracefully with clear messages

---

## 📱 Mobile Responsiveness (5 minutes)

### Layout
- [ ] Sidebar becomes bottom tabs sa mobile
- [ ] Buttons touchable (not too small)
- [ ] Forms usable sa mobile keyboard
- [ ] Dialogs fit screen

### Touch Interactions
- [ ] Swipe to dismiss dialogs (if applicable)
- [ ] Tap targets are large enough
- [ ] No horizontal scroll issues

**Expected Result**: Usable sa phone without issues

---

## 🎓 Demo Scenario Walkthrough (7 minutes)

Sundin ito EXACTLY para sa demo:

### 1. Introduction (30 sec)
- [ ] Show login page
- [ ] Explain PrepAlert features

### 2. Login/Register (30 sec)
- [ ] Register or login
- [ ] Show dashboard

### 3. Add Tasks (1 min)
- [ ] Add overdue task (yesterday)
- [ ] Add task due today (11:59 PM)
- [ ] Add 2 tasks due same day next week
- [ ] Add 1 more (para maging 3 = busy day)

### 4. Set Alarm (30 sec)
- [ ] Set alarm 2 minutes from now
- [ ] Label: "Demo Alarm"

### 5. While Waiting (3 min)
- [ ] Show Planner (day/week/month views)
- [ ] Show Danger Radar → explain colors
- [ ] Show Priority → explain score
- [ ] Show Workload → busy day indicator

### 6. Alarm Rings (1 min)
- [ ] Alarm tumunog
- [ ] Demonstrate Snooze
- [ ] Or Dismiss

### 7. Mark Task Done (30 sec)
- [ ] Check task as complete
- [ ] Show Productivity stats

### 8. Pomodoro (if time allows, or show pre-recorded)
- [ ] Show completed session from before
- [ ] Explain 25-min focus system

**Total: ~7 minutes** (perfect for thesis demo!)

---

## ✅ Final Pre-Demo Checklist

**Data Preparation**
- [ ] Completed at least 1 Pomodoro session (para may record)
- [ ] May mix ng completed at pending tasks
- [ ] May tasks sa different dates
- [ ] May alarm na ready i-demonstrate

**Device Preparation**
- [ ] Laptop fully charged
- [ ] Phone fully charged
- [ ] Both devices connected to wifi
- [ ] Browser tabs ready (PrepAlert + Supabase dashboard)
- [ ] Volume tested at appropriate level
- [ ] No auto-sleep/screen lock during demo

**Account Preparation**
- [ ] Demo account created (nice name, not "test@test.com")
- [ ] Profile filled out (name, course, school)
- [ ] Some productivity history generated

**Backup Plan**
- [ ] Screenshots ready kung may technical issue
- [ ] Offline demo video (optional)
- [ ] Printed report/documentation ready

---

## 🚨 Common Demo Day Issues

| Problema | Solution |
|----------|----------|
| Alarm hindi tumunog | Click "Enable sound" before setting alarm |
| Internet slow | Pre-load page before demo starts |
| Browser notification blocked | Explain it's browser setting, show screenshot |
| Phone locked → alarm missed | Keep phone awake during demo |
| Forgot password | Use password manager or write down beforehand |

---

## 📸 Screenshots to Take

Para sa documentation:
- [ ] Dashboard with tasks
- [ ] Planner calendar view
- [ ] Danger Radar with dots
- [ ] Priority ranking list
- [ ] Alarm ringing dialog
- [ ] Pomodoro timer running
- [ ] Productivity charts
- [ ] Profile page
- [ ] Mobile view
- [ ] Cross-device sync (2 devices side by side)

---

## 🎯 Success Criteria

### Minimum Viable Demo (Must Have)
✅ User can register/login
✅ User can CRUD tasks
✅ Alarms ring on time
✅ Planner shows correct tasks
✅ Data persists across page reload

### Complete Demo (Should Have)
✅ All features listed above
✅ Cross-device sync works
✅ Pomodoro timer completes session
✅ Deadline reminders appear
✅ All stats/charts accurate

### Impressive Demo (Nice to Have)
✅ Live demonstration of alarm ringing
✅ 2 devices syncing simultaneously
✅ Rich productivity history
✅ No bugs or errors during demo
✅ Smooth, practiced presentation

---

**Good luck sa demo! Gawin mo yan! 💪🚀**
