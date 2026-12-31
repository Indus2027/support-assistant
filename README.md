# support-assistant

AI Engineering Course — Assignment 1.2

## Assignment 1.2 — Prove Your Key Is Safe

### Command 1: Print .env.local

Command:
cat .env.local

Output:
GEMINI_API_KEY=paste-your-key-here
GEMINI_MODEL=gemini-3.5-flash-lite

### Command 2: Check Git Ignore

Command:
git check-ignore .env.local

Output:
.env.local

### Command 3: Check Git Status

Command:
git status

Output:
On branch main
Your branch is up to date with 'origin/main'.

Untracked files:
        .gitignore

### Why should .env.local not be uploaded to GitHub?

The .env.local file contains private API keys and secrets. Uploading it to GitHub could expose these credentials and allow others to misuse my API account. The .gitignore file prevents Git from tracking this file.

## Assignment 1.3 — Chat Screen Improvement

### Waiting State
While the request was processing, the chat screen displayed "Thinking..." and the Send button was disabled.

### Error Handling
When the API route returned HTTP 500, the chat screen displayed:

"Something went wrong. Please try again."

After the error, I was able to type and send another message. The same error appeared because the API route was still returning HTTP 500.

After restoring the normal API route, I sent a new message successfully and received the expected reply.
