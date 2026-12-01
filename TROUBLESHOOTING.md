# 🔧 PrepAlert Troubleshooting Guide

Kapag may problema, hanapin dito ang solution!

---

## 🚫 Setup Problems

### "Couldn't load your data" error

**Symptoms:**
- After login, nakakita ng error message
- Data hindi nag-load
- Stuck sa loading screen

**Possible Causes & Solutions:**

1. **SQL setup hindi pa na-run**
   ```
   Solution:
   - Go to Supabase SQL Editor
   - Run the complete supabase-setup.sql script
   - Check for "Success" message
   ```

2. **Wrong API keys sa config.js**
   ```
   Solution:
   - Check kung tama ang SUPABASE_URL
   - Check kung tama ang SUPABASE_KEY
   - Should NOT have quotes extra or spaces
   - Dapat anon key, NOT service_role key
   ```

3. **RLS policies issue**
   ```
   Solution:
   - Sa Supabase, go to Table Editor
   - Check kung enabled ang RLS sa lahat ng tables
   - Run SQL setup ulit para sigurado
   ```

4. **Database connection issue**
   ```
   Solution:
   - Check internet connection
   - Check kung naka-pause ang Supabase project
     (Go to dashboard, click "Restore" if paused)
   ```

---

## 🔐 Authentication Issues

### Cannot register new account

**Error: "User already registered"**
```
Solution:
- Try different email address
- Or delete user sa Supabase Auth dashboard
```

**Error: "Email confirmation required"**
```
Solution:
- Sa Supabase: Authentication > Providers > Email
- Turn OFF "Confirm email" toggle
- Save changes
```

**Error: "Password must be at least 6 characters"**
```
Solution:
- Use longer password (minimum 6 characters)
- Example: "demo123456"
```

---

### Cannot login

**Error: "Invalid login credentials"**
```
Possible causes:
1. Wrong password
   - Try "forgot password" (if implemented)
   - Or register new account

2. Account doesn't exist yet
   - Click "Create an account" first

3. Email verification required
   - Turn off email confirmation (see above)
```

**Stuck sa login screen, walang error**
```
Solution:
1. Check browser console (F12)
2. Look for red error messages
3. Usually: config.js keys mali
```

---

### Auto-logged out

**Keeps asking to login again**
```
Possible causes:
1. Session expired (after ~1 hour)
   - Just login again (normal behavior)

2. Browser cleared cookies
   - Login again

3. Supabase JWT expired
   - Normal, just login again
```

---

## 📝 Task Management Issues

### Tasks not saving

**Click save but task doesn't appear**
```
Solutions:
1. Check internet connection
2. Check browser console for errors
3. Reload page and try again
4. Check if logged in pa ba
```

**Task saves but disappears after reload**
```
Solution:
1. Check RLS policies (run SQL setup again)
2. Check sa Supabase Table Editor:
   - Go to "tasks" table
   - Is data there?
   - If yes, it's a frontend issue
   - If no, it's a database issue
```

---

### Cannot edit/delete tasks

**Buttons not working**
```
Solutions:
1. Check if may JavaScript errors (F12 console)
2. Reload page
3. Check if task ID is valid
```

**Changes not persisting**
```
Solution:
1. Check internet connection
2. Check RLS policies
3. Try logout → login → try again
```

---

### Wrong task showing in list

**Seeing other users' tasks**
```
RED FLAG! Security issue!
Solution:
1. Check RLS policies immediately
2. Run this sa SQL Editor:

SELECT * FROM tasks WHERE user_id != auth.uid();

If may results, there's a security hole.
3. Run SQL setup again to fix policies
```

---

## ⏰ Alarm Problems

### Alarm not ringing

**Set alarm but walang tunog**

**Cause 1: Sound not enabled**
```
Solution:
- Click "Enable sound" button sa page
- Must do this every page load/reload
```

**Cause 2: Browser blocked sound**
```
Solution:
1. Check browser settings
2. Allow sound/autoplay for site
3. Try different browser
```

**Cause 3: Device volume muted**
```
Solution:
- Check device volume
- Check if naka-silent mode (phone)
- Adjust volume slider
```

**Cause 4: Tab closed or browser closed**
```
Expected behavior! Alarm needs:
- Browser open
- Tab open
- Device awake

Document this as limitation!
```

**Cause 5: Device sleep/locked**
```
Expected behavior!
- Phone locked = alarm won't ring
- Computer sleep = alarm won't ring

This is browser limitation, not bug!
```

---

### Alarm rings at wrong time

**Timezone issue**
```
Solution:
1. Check device timezone settings
2. Check alarm time vs device time
3. Code uses local time, not UTC
```

**Repeating when it shouldn't**
```
Solution:
1. Check repeat_days setting
2. Edit alarm → verify repeat days
3. If once-only, repeat days should be empty
```

---

### Cannot dismiss/snooze alarm

**Buttons not working**
```
Solution:
1. Check internet connection
2. Try reload page
3. Check console for errors
4. Force stop: close dialog manually
```

---

### "Missed alarm" notification

**Lumabas missed alarm kahit bukas ang app**
```
Possible causes:
1. Browser throttled background tab
   - Use active tab for important alarms

2. Device was locked
   - Keep device awake for alarms

3. Browser was closed briefly
   - Expected behavior

4. More than 10 minutes late
   - App considers it "missed" after 10 min
```

---

## 🔊 Sound & Notification Issues

### Browser notifications not appearing

**"Not yet allowed" status**
```
Solution:
1. Click "Allow notifications" button
2. Browser will show permission prompt
3. Click "Allow" sa prompt
```

**"Blocked in browser settings"**
```
Solution (Chrome):
1. Click padlock icon sa address bar
2. Find "Notifications"
3. Change to "Allow"
4. Reload page

Solution (Firefox):
1. Settings > Privacy & Security
2. Permissions > Notifications > Settings
3. Find your site, change to "Allow"

Solution (Safari):
1. Safari > Preferences > Websites
2. Notifications
3. Find your site, select "Allow"
```

**Notification appears but no sound**
```
Solution:
- System notification sound separate from app alarm sound
- System notification uses OS sound settings
- Alarm sound uses "Enable sound" button
```

---

### Sound plays but very quiet

```
Solutions:
1. Check device volume
2. Check browser tab volume (some browsers)
3. Sound files might be low volume
   - Adjust in sounds.js if needed
```

---

## 📅 Planner Issues

### Tasks not appearing in calendar

**Task exists but not shown in planner**
```
Solutions:
1. Check filters:
   - Category filter
   - Status filter
   - Search box
   - Clear all filters

2. Check date:
   - Is task due on a different day?
   - Navigate to correct date

3. Reload page
```

---

### Wrong week/month showing

**Calendar date seems off**
```
Solutions:
1. Click "Today" button to reset
2. Check device date/time settings
3. Reload page
```

---

### Month view calendar layout broken

**Days in wrong positions**
```
Solutions:
1. Reload page
2. Try different view (week/day) then back to month
3. Check browser zoom (should be 100%)
4. Clear browser cache
```

---

## 🎯 Deadline Features Issues

### Danger Radar empty

**No dots appearing**
```
Possible causes:
1. No pending tasks
   - Create some tasks first

2. All tasks completed
   - Radar only shows pending tasks

3. JavaScript error
   - Check console (F12)
```

---

### Priority ranking wrong

**Tasks in unexpected order**
```
This might NOT be a bug!
Check the scoring rules:
- Urgency: overdue=60, <24h=50, <3d=35, <7d=20, later=5
- Importance: high=40, med=25, low=10
- Total score = urgency + importance (max 100)

If still wrong:
1. Check task due dates
2. Check task importance levels
3. Check console for errors
```

---

### Deadline reminders not appearing

**No "New" badge on bell icon**
```
Possible causes:
1. No tasks within reminder window
   - Reminders at: overdue, <1h, <24h

2. Already marked as read
   - Check seen storage

3. Need to reload/wait
   - Reminders check every minute
```

---

## 🍅 Pomodoro Problems

### Timer not starting

**Click start but nothing happens**
```
Solutions:
1. Check console for errors
2. Reload page
3. Click "Reset" first, then "Start"
```

---

### Timer not accurate

**Time jumps or freezes**
```
Possible causes:
1. Device went to sleep
   - Keep device awake during session

2. Browser throttled tab
   - Keep tab active/visible

3. Poor performance
   - Close other tabs/apps
```

---

### Session not saving

**Completed session but not in list**
```
Solutions:
1. Check if actually completed (reached 0:00)
2. Check internet connection during completion
3. Check focus_sessions table sa Supabase
4. Check console for save errors
```

---

### Timer state lost after reload

**Expected behavior!**
```
Timer state IS saved to localStorage
Should restore after reload

If not restoring:
1. Check browser localStorage enabled
2. Check incognito/private mode
   (localStorage might not persist)
3. Check console for errors
```

---

## 📊 Stats & Charts Issues

### Productivity stats wrong

**Percentage doesn't match actual**
```
Solutions:
1. Check date filters
   - "Today" uses device date
   - "This week" = Monday to Sunday

2. Reload page to refresh

3. Check task completion dates
   - completed_at timestamp
```

---

### Charts not rendering

**Bars/graphs not visible**
```
Solutions:
1. Check if may data
   - Charts need data to display

2. Reload page

3. Check browser console

4. Try different browser
```

---

### Wrong data in charts

**Numbers don't match tasks**
```
Solutions:
1. Check date range
   - 7-day chart uses last 7 days from today

2. Check filters

3. Check completed_at dates sa database

4. Reload page
```

---

## 🌐 Cross-Device Sync Issues

### Data not syncing between devices

**Changes sa device 1 not visible sa device 2**
```
Important: This is NOT real-time sync!

Expected behavior:
1. Device 1: Make change → saves to Supabase
2. Device 2: Need to RELOAD page to see change

Solutions if still not working:
1. Reload page on both devices
2. Check if same account
3. Check internet connection
4. Check Supabase table editor - is data there?
```

---

### Logged out on one device

**Login sa device 1, pero logged out pa rin sa device 2**
```
Expected behavior!
- Login session separate per device
- Must login on each device

If want to verify sync:
1. Login on device 1
2. Login on device 2 (same account)
3. Both should see same data
```

---

## 🐛 General Errors

### White screen / Blank page

```
Solutions:
1. Check console (F12)
2. Look for JavaScript errors
3. Common causes:
   - config.js syntax error
   - Missing Supabase library
   - CORS issue

4. Try:
   - Hard reload (Ctrl+Shift+R)
   - Clear cache
   - Different browser
```

---

### "Failed to fetch" error

```
Solutions:
1. Check internet connection
2. Check if Supabase project is active (not paused)
3. Check if Supabase having issues:
   - Go to status.supabase.com
4. Check CORS settings (usually not issue with Supabase)
```

---

### Slow performance

```
Solutions:
1. Check internet speed
2. Check device performance
3. Close other tabs/apps
4. Clear browser cache
5. Check if Supabase free tier limits reached
```

---

## 🔍 Debugging Tools

### Browser Console

**How to open:**
- Chrome/Edge: F12 or Ctrl+Shift+I
- Firefox: F12 or Ctrl+Shift+K
- Safari: Cmd+Option+C (enable Developer menu first)

**What to look for:**
- Red errors
- Failed network requests
- JavaScript exceptions

---

### Supabase Dashboard

**Check tables:**
1. Table Editor → select table
2. View all data
3. Check if data is saving

**Check logs:**
1. Logs section sa sidebar
2. See all API requests
3. Check for errors

**Check auth:**
1. Authentication → Users
2. See all registered users
3. Can delete test users here

---

### Network Tab

**Check API calls:**
1. F12 → Network tab
2. Reload page
3. Look for:
   - supabase.co requests
   - 401 errors (auth issue)
   - 500 errors (server issue)
   - Failed requests (internet issue)

---

## 📞 Getting More Help

### Before asking for help, gather:

1. **Error message** (exact text or screenshot)
2. **Console log** (F12 → Console tab, screenshot errors)
3. **What you did** (steps to reproduce)
4. **What you expected** vs **what happened**
5. **Browser & device** (Chrome on Windows? Safari on iPhone?)

### Where to check:

1. **Supabase Docs**: supabase.com/docs
2. **Browser console**: F12
3. **Network tab**: Check API calls
4. **Supabase Dashboard**: Logs section

---

## ✅ Prevention Checklist

Avoid common issues:

**Before deployment:**
- [ ] SQL setup run successfully
- [ ] API keys correct sa config.js
- [ ] Authentication settings configured
- [ ] Test on local first
- [ ] Test all features (use TESTING-CHECKLIST.md)

**Before demo:**
- [ ] Internet connection stable
- [ ] Devices charged
- [ ] Sound enabled & volume up
- [ ] Data prepared (tasks, sessions, etc.)
- [ ] Backup screenshots ready

**Security checklist:**
- [ ] Using anon key (NOT service_role)
- [ ] RLS enabled on all tables
- [ ] RLS policies correct (users can't see others' data)
- [ ] No secrets in frontend code

---

## 🚨 Emergency Demo Day Fixes

### Internet down
```
Backup plan:
1. Use phone hotspot
2. Or show pre-recorded video
3. Or use screenshots + explanation
```

### Alarm won't ring
```
Quick fix:
1. Click "Enable sound" immediately
2. If still fails, play alarm sound manually
3. Explain browser limitation
```

### Login not working
```
Quick fix:
1. Use backup account
2. Or explain with screenshots
3. Show Supabase dashboard as proof backend works
```

### Data not loading
```
Quick fix:
1. Check if Supabase project paused → restore
2. Use pre-prepared demo account
3. Show Table Editor to prove data exists
```

---

**Remember: Some "bugs" are expected limitations!**
Document them properly instead of trying to "fix" them. 📝
