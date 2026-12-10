# Getting the form emails working

Every form on the site posts to a small Google Apps Script that runs in your own Google account. It:

- emails you the answers, with the photos attached. A reply goes straight to the person who filled in the form.
- saves the photos in a Drive folder called **Have you met Gannon? uploads**, one folder per form.
- links the selfie but never attaches it, so it can't be forwarded by mistake. Delete it from Drive once you've checked it.
- sends the person a short "We have got it" receipt. It never repeats what they typed, and each address gets at most one receipt every 10 minutes.

Until you finish these steps, the forms still go to the thanks page but send nothing.

## Set it up (about 5 minutes)

1. Sign in to the Gmail account you want the emails to go to.
2. Go to [script.google.com](https://script.google.com) and click **New project**.
3. Name it "Have you met Gannon? forms".
4. Delete what's in `Code.gs`, then paste in everything from `apps-script/Code.gs` in this folder. Save.
5. In the function menu at the top, choose **testSetup**, then click **Run**.
   - Google asks for permission. Click through: **Advanced** > **Go to Have you met Gannon? forms**, then **Allow**. You see this warning because you wrote the script yourself and Google hasn't reviewed it.
   - You should get an email titled "Have you met Gannon?: New message from Contact us".
6. Click **Deploy** > **New deployment**. Click the cog next to "Select type" and pick **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**. This lets the site post to it. It still only ever emails you.
7. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
8. Send the URL to Claude to add to the site, or add it yourself: in `app.js`, find `var FORM_ENDPOINT = "";` and paste the URL between the quotes.

## If you change the script later

Go to **Deploy** > **Manage deployments** > the pencil icon > Version: **New version** > **Deploy**. The URL stays the same.

## Limits worth knowing

- A free Gmail account can send about 100 emails a day from a script. Each form uses up to two: one to you and one receipt. That's around 50 forms a day.
- Photos are shrunk to 1,600 pixels on the person's device before sending. This keeps them small and strips hidden details such as where the photo was taken.


## Big videos and slides

Pitch videos and slides up to 500 MB go straight from the browser to Drive, into a folder called "Have you met Gannon? uploads in progress". When the pitch is sent, the file moves into that pitch's folder. Anything left in the uploads-in-progress folder is from someone who gave up, so clear it out now and then.

After updating Code.gs, run `testSetup` once from the editor so Google asks for the new permission (connecting to external services), then deploy a new version as above.
