# Google Cloud project and sign-in (once)

The upload script talks to the YouTube Data API with **your own** Google Cloud project. It costs nothing for this use. These steps are for the user: they involve accepting Google's terms and granting access.

Sign in to Google Cloud with the **same Google account as your YouTube channel**. Console screens change now and then; the names below were checked against Google's documentation in December 2026.

## 1. Project and API

1. Open <https://console.cloud.google.com/projectcreate> and create a project, for example `youtube-upload`.
2. Open <https://console.cloud.google.com/apis/library/youtube.googleapis.com>, check that the new project is selected, and click **Enable**.

## 2. Consent screen

1. Open <https://console.cloud.google.com/auth/overview> (Google Auth Platform) and complete the setup: an app name, your e-mail address, user type **External**.
2. Choose who may use the app:
   - **Personal mode** (<https://console.cloud.google.com/auth/overview/personal>), if the console offers it: only your own account can use the app, without verification, warning screen or weekly sign-in. The choice cannot be undone for this project. This page creates the OAuth client in the same go: choose platform **Desktop app** there, then download the JSON and continue at step 3.3.
   - Otherwise open **Audience** and click **Publish app** (status "In production"). You do not need to submit the app for verification for your own use; at sign-in Google warns that the app is not verified, and you continue through **Advanced**.
   - Do not leave it on "Testing": the sign-in then expires after 7 days.

## 3. OAuth client

1. Open **Clients** (<https://console.cloud.google.com/auth/clients>), click **Create client**, application type **Desktop app**, give it a name, **Create**.
2. **Download the JSON right away**: the console shows the client secret only once. (Lost it? Add a new secret to the client.)
3. Move the file outside any repository:

```bash
mkdir -p ~/.config/youtube-upload && chmod 700 ~/.config/youtube-upload
```

```bash
mv ~/Downloads/client_secret_*.json ~/.config/youtube-upload/client_secret.json
```

A Desktop app client asks for **no** JavaScript origins or redirect URIs. If the form asks for them, the type is still **Web application**: switch to **Desktop app**.

## 4. Sign in

```bash
node <skill>/scripts/upload.mjs auth
```

A browser opens. Pick the account, and then the channel, you want to upload to, and grant access to manage your YouTube account. The script stores a refresh token in `~/.config/youtube-upload/token.json`. Never put either file in a repository. To withdraw access: <https://myaccount.google.com/connections>.

## 5. Your channel

- **Custom thumbnails** need a verified account: <https://www.youtube.com/verify>.
- Create the playlists in YouTube Studio and set their order to **Manual**.
