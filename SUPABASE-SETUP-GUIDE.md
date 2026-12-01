# PrepAlert - Supabase Setup Guide (Tagalog)

## Hakbang 1: Gumawa ng Supabase Project

1. Pumunta sa **https://supabase.com**
2. Mag-sign up o mag-log in
3. Click ang **"New Project"**
4. Punan ang:
   - **Project Name**: PrepAlert (o kahit anong gusto mo)
   - **Database Password**: Gumawa ng malakas na password at **ITAGO ITO**
   - **Region**: Piliin ang pinakamalapit (Southeast Asia - Singapore)
5. Click **"Create new project"**
6. Maghintay ng 1-2 minuto habang ginagawa ang database

---

## Hakbang 2: I-setup ang Database

1. Sa Supabase dashboard, pumunta sa **SQL Editor** (sa left sidebar)
2. Click **"New query"**
3. Buksan ang file na `supabase-setup.sql` (nasa parehong folder ng app)
4. **I-copy ang LAHAT** ng code mula sa file na yon
5. **I-paste** sa SQL Editor
6. Click ang **"Run"** button (o press `Ctrl + Enter`)
7. Dapat makita mo ang **"Success. No rows returned"** - TAMA YAN!

**Ano ang ginawa nito?**
- Gumawa ng 4 na tables: profiles, tasks, alarms, focus_sessions
- Nag-setup ng Row Level Security (RLS) para secure
- Nag-setup ng automatic profile creation

---

## Hakbang 3: I-configure ang Email Authentication

1. Sa Supabase dashboard, pumunta sa **Authentication** > **Providers**
2. Hanapin ang **"Email"** provider
3. Click to expand
4. **I-OFF ang "Confirm email"** (toggle to disabled)
   - Bakit? Para hindi na kailangan ng email verification sa testing
5. Click **"Save"**

---

## Hakbang 4: Kunin ang API Keys

1. Sa Supabase dashboard, pumunta sa **Settings** (gear icon sa baba)
2. Click **"API"** sa left sidebar
3. Hanapin ang:
   - **Project URL** (nagsisimula sa `https://`)
   - **anon public key** (mahabang string)

**IMPORTANTE:**
- Itago ang **anon/public key** LANG
- **HUWAG** gamitin ang `service_role` key!

---

## Hakbang 5: I-update ang config.js

1. Buksan ang `config.js` sa Notepad o VS Code
2. Palitan ang dalawang values:

```javascript
window.PREPALERT_CONFIG = {
  SUPABASE_URL: "https://YOUR-PROJECT-ID.supabase.co",  // ← I-paste ang Project URL
  SUPABASE_KEY: "YOUR-PUBLISHABLE-OR-ANON-KEY"          // ← I-paste ang anon public key
};
```

3. **I-save** ang file

---

## Hakbang 6: Test Locally

1. Buksan ang `index.html` sa browser (double-click lang)
2. Dapat makita mo ang login screen
3. Try mag-register ng test account:
   - Full name: Test User
   - Email: test@example.com
   - Password: testpassword123
4. Dapat maka-login ka at makita ang dashboard

**Pag may error:**
- Check ang browser console (press `F12`)
- Siguruhing tama ang URL at key sa `config.js`
- I-check kung na-run mo na ang SQL setup

---

## Hakbang 7: Deploy sa Netlify

### Option A: Drag and Drop (Pinakamadali)

1. Pumunta sa **https://app.netlify.com/drop**
2. Mag-log in sa Netlify (gumawa ng account kung wala pa)
3. **I-drag ang buong `prepalert` folder** sa Netlify drop zone
   - Kasama dapat ang na-edit na `config.js`!
4. Maghintay ng 10-30 seconds
5. Makakakuha ka ng live URL (e.g., `https://random-name-123.netlify.app`)

### Option B: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Sa folder ng prepalert
cd prepalert
netlify deploy --prod
```

---

## Hakbang 8: Final Testing

Test sa tunay na device (phone at laptop):

### Authentication
- [ ] Register new account
- [ ] Log out
- [ ] Log in ulit
- [ ] Gumawa ng 2nd account - dapat hindi makita ang data ng 1st account

### Tasks
- [ ] Add task
- [ ] Edit task
- [ ] Delete task
- [ ] Mark as done
- [ ] I-reload - dapat naka-save pa rin

### Alarms
- [ ] Enable sound
- [ ] Gumawa ng alarm 2 minutes from now
- [ ] Maghintay hanggang tumunog
- [ ] Try Snooze (5 minutes)
- [ ] Try Dismiss

### Cross-device sync
- [ ] Log in sa 2 devices (laptop + phone)
- [ ] Gumawa ng task sa laptop
- [ ] I-reload sa phone - dapat lumabas ang task

### Other features
- [ ] Planner (day/week/month view)
- [ ] Danger Radar
- [ ] Priority Assistant
- [ ] Workload Monitor
- [ ] Pomodoro Timer
- [ ] Productivity stats
- [ ] Edit profile

---

## Troubleshooting

### "Couldn't load your data"
- I-check kung na-run mo ang SQL setup sa Supabase
- I-verify ang URL at key sa `config.js`

### "Invalid login credentials"
- Siguruhing naka-off ang "Confirm email" sa Authentication settings
- Try mag-register ng bagong account

### Walang tunog ang alarm
- Press "Enable sound" button muna
- I-check ang browser volume
- Sa phone, i-check kung naka-silent mode

### Hindi nag-sync ang data
- I-check ang internet connection
- I-reload ang page
- I-check kung pareho ba ang account sa dalawang device

### Alarm hindi tumutunog habang naka-lock ang phone
- Ito ay expected limitation - kailangan bukas ang app at gising ang screen
- Dapat nasa documentation/limitations section

---

## Security Notes

1. **Huwag i-commit ang config.js** sa public repo kung may real API keys
2. Ang **anon key ay safe** gamitin sa client-side (may RLS protection)
3. Huwag **kailanman** ilagay ang `service_role` key sa frontend
4. Para sa production, consider environment variables

---

## Supabase Dashboard Tips

### View ang data
1. Pumunta sa **Table Editor**
2. Piliin ang table (profiles, tasks, alarms, focus_sessions)
3. Makikita mo lahat ng data

### Manual testing sa SQL Editor
```sql
-- Check kung may users
SELECT * FROM auth.users;

-- Check kung may profiles
SELECT * FROM profiles;

-- Check kung may tasks
SELECT * FROM tasks;

-- Check alarms
SELECT * FROM alarms;
```

### Reset ang data (testing lang!)
```sql
-- CAUTION: Buburahin lahat ng data!
DELETE FROM focus_sessions;
DELETE FROM alarms;
DELETE FROM tasks;
DELETE FROM profiles;
```

---

## Paano mag-update ng deployed app?

1. I-edit ang local files
2. Pumunta sa Netlify Dashboard
3. Click ang site mo
4. Click **"Deploys"** tab
5. I-drag ulit ang updated folder sa drop zone
6. Automatic replace ang old version

---

## Free Tier Limitations

Ang Supabase free tier ay may:
- 500MB database storage
- 1GB file storage
- 2GB bandwidth per month
- Nag-pa-pause ang project kung 1 week walang activity
  - Solution: Buksan kahit once a week para mag-wake up

Para sa school project, **more than enough** na ito!

---

## Need Help?

Pag may error:
1. Check ang browser console (F12)
2. Check ang Supabase logs (Logs section sa dashboard)
3. Verify lahat ng steps sa guide na ito
4. Siguraduhing may internet connection

Good luck sa demo! 🎉
