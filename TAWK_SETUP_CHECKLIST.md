# Tawk.to Setup Checklist

## 1️⃣ Sign Up & Get Property ID (2 minutes)
- [ ] Go to https://tawk.to and sign up (free)
- [ ] Create a new Property for your Bit Trading platform
- [ ] Copy your **Property ID** from Settings > Advanced
- [ ] Example Property ID: `1a2b3c4d5e6f7g8h`

## 2️⃣ Set Environment Variable (1 minute)
- [ ] Create `.env.local` file in project root
- [ ] Add: `NEXT_PUBLIC_TAWK_PROPERTY_ID=YOUR_PROPERTY_ID_HERE`
- [ ] Save the file

## 3️⃣ Verify Integration (2 minutes)
- [ ] Run: `npm run dev`
- [ ] Open your app in browser
- [ ] Look for **Tawk chat widget** in bottom-right corner
- [ ] You should see a teal/blue chat bubble

## 4️⃣ Test Messaging (2 minutes)
- [ ] Click the chat widget
- [ ] Send a test message: "Hello Tawk!"
- [ ] Open https://tawk.to/dashboard in another tab
- [ ] You should see your message appear in the admin dashboard
- [ ] Send a reply from dashboard
- [ ] Check if it appears in your app

## 5️⃣ Customize Appearance (5 minutes) - OPTIONAL
- [ ] Go to https://tawk.to/dashboard
- [ ] Click **Settings > Appearance**
- [ ] Customize:
  - [ ] Change colors to match your brand (blue/teal theme)
  - [ ] Set welcome message
  - [ ] Set offline message
  - [ ] Choose widget position (bottom-right is good)
  - [ ] Set custom name for your support team

## 6️⃣ Add Team Members (5 minutes) - OPTIONAL
- [ ] Go to **Settings > Team > Members**
- [ ] Click "Invite Agent"
- [ ] Enter your support team emails
- [ ] They'll receive invitation to join
- [ ] No agent seat limits on free plan!

## 7️⃣ Set Working Hours (2 minutes) - OPTIONAL
- [ ] Go to **Settings > Hours of Operation**
- [ ] Set your support team's working hours
- [ ] Users will see "We're offline" message when outside hours

---

## ⚠️ Troubleshooting

### Widget Not Showing?
```
✓ Check: NEXT_PUBLIC_TAWK_PROPERTY_ID is correct
✓ Check: .env.local file exists in project root
✓ Restart dev server: npm run dev
✓ Clear browser cache (Ctrl+Shift+Delete)
✓ Check console (F12) for errors
```

### Can't See Messages in Dashboard?
```
✓ Make sure you're logged into Tawk.to
✓ Check Property is selected (top-left dropdown)
✓ Property status should be GREEN (active)
✓ Refresh dashboard page
```

### Messages Not Delivering?
```
✓ Check internet connection
✓ Check browser console (F12 > Console tab)
✓ Try different browser
✓ Try Incognito/Private mode
```

---

## 📱 Mobile Testing

After setup, test on mobile:
```bash
# Get your local IP (e.g., 192.168.1.100)
npm run dev

# On phone, open: http://YOUR_LOCAL_IP:3000
# Chat widget should be responsive
```

---

## 🎯 Next Steps After Setup

1. **Test thoroughly** - Use different devices, browsers
2. **Customize bot** - Create FAQ responses in Tawk
3. **Train team** - Show team members how to use Tawk
4. **Monitor analytics** - Check dashboard for usage patterns
5. **Gather feedback** - Ask users about chat experience

---

## 📞 Need Help?

- **Tawk Documentation:** https://help.tawk.to
- **Tawk Support Chat:** Use the chat on https://tawk.to (they're very responsive!)
- **Developer Docs:** https://developer.tawk.to

