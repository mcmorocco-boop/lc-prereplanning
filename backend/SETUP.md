# Connecting the LC Workspace to the MC Google Sheet

About 10 minutes, done once, from the **MC HAKI shared Google account**.

## 1. Create the Sheet
1. Sign in to the MC HAKI account and open sheets.new.
2. Name it **LC Workspace 27.28**.

## 2. Add the script
1. In the Sheet: **Extensions → Apps Script**.
2. Delete everything in the editor, then paste the full contents of `backend/Code.gs` from this repo.
3. Click the save icon. Name the project **LC Workspace backend** if asked.

## 3. Run setup once
1. In the function menu at the top (next to Debug), choose **setup**, then click **Run**.
2. Google asks for permission: **Review permissions → pick the MC HAKI account → Advanced → Go to LC Workspace backend (unsafe) → Allow**.
   ("Unsafe" only means Google hasn't reviewed a script you wrote yourself. It only touches this one Sheet.)
3. Go back to the Sheet. You now have five tabs: Config, Passwords, Sections, Feedback, Funnels.

## 4. Set the passwords
1. **Config** tab: replace `change-me-mc` with the MC password.
2. **Passwords** tab: change each LC's password (the current ones are filled in so nothing breaks).
3. Leave **deadline** empty for now. When you set it, use the form `2027-01-15 23:59`.

## 5. Deploy
1. In Apps Script: **Deploy → New deployment**.
2. Click the gear next to "Select type" → **Web app**.
3. Execute as: **Me**. Who has access: **Anyone**.
4. Click **Deploy**, then copy the **Web app URL** (it ends in `/exec`).
5. Send that URL to Claude, who pastes it into `sync.js` and removes the passwords from the page.

## Later
- **Change a password or the deadline:** edit the Config or Passwords tab. No redeploy needed.
- **Change the script:** paste the new code, then **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**. The URL stays the same.
- **Log everyone out:** change the `secret` value in Config.
- **Never share the Sheet publicly.** It holds every LC's data and all the passwords.
