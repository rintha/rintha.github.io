# GitHub Actions deployment

This deployment is restricted to workflow runs triggered by the GitHub user
`MuhammadAliS`. It updates only `/home/muhammad/rintha-portfolio`, requires a
fast-forward update of `main`, and does not restart Nginx, tmux, or other
services.

## One-time setup

1. On the portfolio server, install the restricted deployment key:

   ```bash
   cd /home/muhammad/rintha-portfolio
   ./deploy/setup-github-actions.sh
   ```

2. While signed into GitHub as `MuhammadAliS`, open the repository's
   **Settings → Secrets and variables → Actions** page. Create a repository
   secret named `DEPLOY_SSH_KEY`. Its value is the complete output of:

   ```bash
   cat ~/.ssh/rintha_github_actions
   ```

3. After saving the secret, remove that private key from the server. The public
   key and its restricted `authorized_keys` entry must remain:

   ```bash
   shred -u ~/.ssh/rintha_github_actions
   ```

4. Commit and push these deployment files to `main`. Every later push to
   `main` by `MuhammadAliS` will deploy the exact pushed commit automatically.

## Normal workflow

```bash
git add .
git commit -m "Describe the portfolio change"
git push origin main
```

The running `rintha-portfolio` tmux session serves the files directly, so it
does not need to be restarted after a deployment.
