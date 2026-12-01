# ⚡ PrepAlert Quick Setup (5-Minute Version)

## ✅ Checklist

### 1️⃣ Supabase Account (2 min)
- [ ] Pumunta sa **supabase.com** at mag-sign up
- [ ] New Project → lagyan ng name at password
- [ ] Hintayin mag-setup (1-2 min)

### 2️⃣ Database Setup (1 min)
- [ ] SQL Editor → New query
- [ ] Copy-paste LAHAT ng code sa `supabase-setup.sql`
- [ ] Run → dapat "Success"

### 3️⃣ Authentication Config (30 sec)
- [ ] Authentication → Providers → Email
- [ ] **I-OFF** ang "Confirm email"
- [ ] Save

### 4️⃣ Get API Keys (30 sec)
- [ ] Settings → API
- [ ] Copy ang **Project URL**
- [ ] Copy ang **anon public key**

### 5️⃣ Update config.js (1 min)
```javascript
window.PREPALERT_CONFIG = {
  SUPABASE_URL: "PASTE-PROJECT-URL-DITO",
  SUPABASE_KEY: "PASTE-ANON-KEY-DITO"
};
```

### 6️⃣ Test Local
- [ ] Double-click `index.html`
- [ ] Register test account
- [ ] Try add task

### 7️⃣ Deploy (Netlify)
- [ ] app.netlify.com/drop
- [ ] Drag buong `prepalert` folder
- [ ] Hintayin ang link

---

## 🚨 Common Mistakes

| ❌ Mali | ✅ Tama |
|---------|---------|
| Ginamit ang service_role key | Dapat anon/public key LANG |
| Hindi na-run ang SQL setup | Kailangan i-run ang buong script |
| Naka-on pa ang "Confirm email" | Dapat OFF para sa testing |
| Wrong URL format | Dapat https://xxx.supabase.co |

---

## 📱 Final Test Before Demo

1. **Register** → Log out → **Log in** ✅
2. **Add task** → Reload → still there? ✅
3. **Set alarm** 2 min from now → tumunog? ✅
4. **Login sa 2 devices** → nag-sync? ✅
5. **2 accounts** → hindi nakita ang data ng isa? ✅

---

## 🆘 Quick Troubleshooting

**"Couldn't load your data"**
→ Check kung na-run mo ang SQL setup

**"Invalid login credentials"**
→ I-off ang "Confirm email" sa Supabase

**Walang tunog**
→ Press "Enable sound" button

**Hindi nag-sync**
→ Reload ang page, check internet

---

## 📞 Supabase Dashboard Links

Pagkatapos mag-login:
- **SQL Editor**: Para sa queries
- **Table Editor**: Makita ang data
- **Authentication**: Manage users
- **API Settings**: Kunin ang keys
- **Logs**: Para sa debugging

---

## 🎯 Demo Day Tips

1. **Pomodoro**: Mag-complete ng session BEFORE demo para may record
2. **Busy day**: Gumawa ng 3+ tasks sa same day para makita ang "busy" indicator
3. **Alarm**: Set 2 minutes away, ipakita ang snooze at dismiss
4. **Devices**: Dalhin ang laptop AT phone para ipakita ang sync

Ayan, good luck! 🚀
