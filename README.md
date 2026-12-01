# PrepAlert: Setup Guide

## 1. Supabase (mga 10 minuto)
1. Gumawa ng account at New project sa supabase.com. Itago ang database password; huwag ibigay kahit kanino.
2. SQL Editor > New query > i-paste ang BUONG SQL setup code (hiwalay sa project folder) > Run. Dapat "Success".
3. Authentication > Sign In / Providers > Email: i-OFF ang "Confirm email" > Save.
4. Kunin ang Project URL at Publishable key (o anon key) sa Connect button o Project Settings > API Keys.

## 2. config.js
Buksan sa Notepad o VS Code, palitan ang dalawang value, i-save.
HUWAG ilagay ang secret o service_role key.

## 3. I-publish (Netlify)
1. Mag-log in sa Netlify at buksan ang app.netlify.com/drop
2. I-drag ang buong prepalert folder (kasama ang na-edit na config.js).
3. Buksan ang https link sa laptop at phone.
Kapag may binago, i-upload ulit ang folder sa Deploys ng parehong site.

## 4. Checklist bago ang demo (gawin sa totoong devices)
- [ ] Register, log out, log in
- [ ] Add, edit, delete ng task; i-reload at tingnan kung naka-save
- [ ] Mag-log in sa ibang device at tingnan kung lumabas ang data
- [ ] Dalawang account: hindi nakikita ng isa ang data ng isa
- [ ] I-tap ang Enable sound, mag-alarm 2 minuto mula ngayon; subukan ang Snooze at Dismiss
- [ ] Alarm habang nasa ibang tab
- [ ] Allow notifications, gumawa ng task na due sa loob ng 1 oras
- [ ] Danger radar, Priority, Workload (3+ tasks sa isang darating na araw = busy)
- [ ] Pomodoro: start, pause, reset; tapusin ang isang 25 minuto
- [ ] Edit profile

## Demo script (mga 7 minuto, bukod ang Pomodoro)
1. Register/login. 2. Magdagdag ng 4 na task: isang overdue, isang due ngayon, dalawa sa parehong araw
(dagdagan pa ng isa para maging busy). 3. Mag-set ng alarm 2 minuto mula ngayon.
4. Habang naghihintay: Planner, Danger radar, Priority (ipaliwanag ang score), Workload.
5. Tutunog ang alarm: Snooze o Dismiss. 6. Markahang done ang task; ipakita ang Productivity.
7. Pomodoro: magtapos ng isang session BAGO ang defense para may record na maipakita.

## Limitasyon (ilagay sa Scope and Limitations)
- Tutunog lang ang alarm kapag bukas ang PrepAlert, gising ang device, at na-enable ang sound pagkabukas o reload.
- Maaaring ma-delay ng browser ang background tab. Hindi maaasahan kapag naka-lock ang phone o sarado ang browser.
- Sa phone, i-check ang volume at silent mode.
- Kapag lampas 10 minuto bago nabuksan ulit, "Missed alarm" ang lalabas.
- Kailangan ng internet. Nasa device ang timer state at read status ng reminders; nasa Supabase ang
  accounts, tasks, alarms, profile, at natapos na focus sessions.
- Walang forgot password (kailangan ng custom SMTP) at hindi verified ang email.
- Focus history na ipinapakita: huling 90 araw. Ang listahan ng tasks ay para sa prototype (default limit ng Supabase: 1,000 rows).
- Libreng Supabase project: nagpa-pause kapag 1 linggong walang activity.

## Files
index.html (pahina), styles.css (design), app.js (features), logic.js (rules ng alarm, radar, priority, workload),
sounds.js (tunog), sw.js (notifications), config.js (Supabase keys).
