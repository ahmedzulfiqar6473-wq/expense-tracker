# Pocket | Expense Tracker
SC&D Lab Assignment 4 • Step 1 • Dashboard edition • Node.js, HTML, CSS and JavaScript

## Run locally
1. Extract the ZIP. Install Node.js 22 or 24 LTS from https://nodejs.org/ if needed.
2. On Windows double-click Start-Windows.bat, or open the folder containing package.json in VS Code and run `node server.js` in the terminal. No runtime packages or database setup are required.
3. Open http://localhost:3000 in Chrome. Keep the terminal open. Stop with Ctrl+C. Opening index.html directly will not connect to the API.

## Demo
Click **Load sample data** on an empty dashboard. The total should be Rs 9,400. Filter by Food to see Rs 450. Reset filters, edit Campus lunch to Rs 500 and check the new total of Rs 9,450. Refresh and confirm it remains. Search, filter by month, or delete a row with confirmation. Saving an expense clears the filters.

## Development
Run these commands from the project folder using Command Prompt or a terminal with npm installed. The first command requires internet.
```sh
npm ci
npm run lint
npm test -- --verbose
npm run build
```
Jest covers six functions with normal, edge and invalid inputs. The build copies the runtime into dist. Run it separately with `node dist/server.js` after stopping the original server. It has a separate data directory.

## How it works
- public/index.html and style.css provide the dashboard and form. public/app.js handles browser events and chart rendering.
- public/expenses.js contains the shared business rules. Amounts are PKR with up to two decimals. Totals use integer paisas.
- server.js serves the files and handles GET and POST /api/expenses, PUT and DELETE /api/expenses/:id.
- Data stays in local data/*.json files identified by a browser cookie. Use the same browser profile and localhost address. Clearing cookies loses access. No account recovery or authentication is included. Use sample data for demos. Temporary cloud filesystems may lose data on restart or redeployment.
- expenses.test.js contains the Jest cases. The .gitignore excludes user data, installed modules and build output.

## Assignment evidence
Capture the original AI request and response with descriptive captions. Capture the running dashboard and test output. Keep separate evidence for the upcoming refactoring prompt and before/after code, repository, CI/CD pipeline and actual live URL. This local project does not publish anything.

## Dashboard edition
Use Overview for the full dashboard, Expenses for the ledger and Insights for expanded charts. The trend shows the last 7 or 14 days or 6 calendar months through today. Filters apply to totals and charts. Hover or focus a bar to see its date and amount. Dark mode is remembered in your browser. The eye button masks summary and list amounts, but editing and deletion dialogs display the actual amount.

If you already use the first edition, stop the server, back up your folder and replace only its public folder with this edition's public folder. Restart the same server and use the same browser profile to keep access to your records.
