# Mystery Message

Create an account, verify your email and share the dashboard link at `/u/<username>`. Visitors can send anonymous messages of 10–300 characters. Only the signed-in owner can read or delete messages and pause delivery.

## Local setup

Use Node.js 22.12+ and run `npm ci`. Configure these values in an untracked `.env.local` or your hosting provider's secret manager.

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | MongoDB connection including the database name. Ensure the users collection has unique indexes on username and email. |
| NEXTAUTH_URL | Public app origin without a trailing slash, e.g. http://localhost:3000 for development. Also used in email links. |
| NEXTAUTH_SECRET | Stable, randomly generated secret shared across instances. |
| RESEND_API_KEY | Required to deliver verification codes. |
| RESEND_FROM | Sender on a verified Resend domain. The default onboarding address is limited to Resend testing. |
| OPENAI_API_KEY | Optional for More ideas. Built-in prompts and message delivery work without it. |

Run `npm run dev`. After a failed email or an expired code, retry signup with the same address. Only the latest code works, for one hour. Before public deployment, configure rate limits for sign-in, registration, verification, anonymous sends and paid suggestions.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm run build`, then `npm test`. The integration test requires `mongod` on PATH and free loopback ports 29763 and 39763. It launches a temporary MongoDB instance and the production build, disables provider keys and reads test codes from the isolated database. Check actual email delivery and optional generated prompts separately with a configured staging account.
