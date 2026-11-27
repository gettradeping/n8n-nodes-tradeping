# Tradeping for n8n

Lead generation for roofing, HVAC, real estate and mortgage in your n8n workflows with the [Tradeping](https://gettradeping.com) REST API: B2B leads from companies hiring right now, with the decision maker, a verified work email and a drafted three-step cold email sequence you send from your own mailbox. This community node sends ordinary HTTP resource requests and returns JSON responses. It does not connect to an MCP server or use JSON-RPC.

## Installation

Install `n8n-nodes-tradeping` from **Settings → Community nodes** in your n8n instance. You can also install the npm package in a self-hosted n8n installation.

## Authentication

Create the **Tradeping OAuth2 API** credential, select **Connect my account**, sign in to Tradeping, and approve the listed permissions. Credentials use dynamic registration, OAuth authorization code flow, PKCE, expiring access tokens, and refresh tokens. The API resource is `https://gettradeping.com/v1`; these tokens are separate from the Tradeping MCP connector's tokens. Disconnect at any time from `https://gettradeping.com/oauth/n8n/connections`.

## Resources and operations

Choose a **Resource**, then an **Operation**. Only operations and input fields for that resource are shown. Resources: Account, Lead, Block List.

| Operation                | HTTP request                     | What it does                                                                                                                                          |
| ------------------------ | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account → Get            | `GET /v1/account`                | Your plan and limits (verified leads, AI rewrites, sends a day), usage so far, targeting, mailbox status and the latest lead run.                     |
| Lead → Get Many          | `GET /v1/leads`                  | Leads in your feed, newest first (up to 200), with the buying signal, decision maker, verified email, score and drafts. Optional status filter.       |
| Lead → Get               | `GET /v1/leads/:leadId`          | One lead with its signal, contact, drafts, status and sequence step.                                                                                  |
| Lead → Find New          | `POST /v1/runs`                  | Runs today's lead research for your trade and regions. Each verified lead counts toward your plan's allowance. Run again while `status` is `running`. |
| Lead → Update            | `PATCH /v1/leads/:leadId`        | Edit drafts (first, follow1, follow2), set the status, or record a step you sent yourself.                                                            |
| Lead → Rewrite With AI   | `POST /v1/leads/:leadId/rewrite` | Rewrites the three-step sequence with AI for that company. Uses one AI rewrite from your plan.                                                        |
| Lead → Send Next Message | `POST /v1/leads/:leadId/send`    | Sends the next step as a real email from your connected mailbox. Needs **Confirm Send** on.                                                           |
| Block List → Get Many    | `GET /v1/suppressions`           | Addresses that are never emailed from your account (unsubscribes and manual blocks).                                                                  |
| Block List → Add         | `POST /v1/suppressions`          | Adds one or more addresses to your block list.                                                                                                        |

## Example

Find today's leads, then approve the best one.

1. Add a **Tradeping** node with **Lead → Get Many**, open **Options**, and set **Status** to `New`. Run it. The output is one item:

   ```json
   {
   	"result": [
   		{
   			"id": "3f2b8c1e-5d4a-4b6f-9c2d-7a1e0b9f4c3d",
   			"company": "Cedar Fork Medical Plaza",
   			"city": "Franklin",
   			"signal": {
   				"type": "hiring_surge",
   				"title": "Facilities Manager · Building Engineer",
   				"date": "2026-11-24"
   			},
   			"contact": {
   				"name": "Marcus Reyes",
   				"title": "Director of Facilities",
   				"email": "marcus.reyes@cedarforkmedical.com",
   				"emailStatus": "verified"
   			},
   			"score": 97,
   			"status": "new",
   			"step": 0,
   			"drafts": {
   				"first": { "subject": "Your facilities hire at Cedar Fork", "body": "Hi Marcus, …" }
   			}
   		}
   	]
   }
   ```

2. Add a second **Tradeping** node with **Lead → Update**. Set **Lead ID** to the first lead's `id`, either typed (`3f2b8c1e-5d4a-4b6f-9c2d-7a1e0b9f4c3d`) or as the expression `{{ $json.result[0].id }}`. Under **Update Fields**, add **Status** = `Approved` and run it. It sends `PATCH /v1/leads/3f2b8c1e-5d4a-4b6f-9c2d-7a1e0b9f4c3d` with `{"status":"approved"}` and returns the updated lead with `"status": "approved"`.

Add **Lead → Send Next Message** with the same Lead ID and **Confirm Send** on to email the first step.

The package ships a full workflow in [`examples/daily-leads-to-first-message.json`](examples/daily-leads-to-first-message.json): weekday schedule → Find New → Get Many (status New) → one item per lead → score of 85 or more → Update (approve) → Send Next Message. To import it, download the file, open a new workflow in n8n, choose **⋯ → Import from File** (or paste the JSON onto the canvas), then select your Tradeping credential in each Tradeping node. Turn Confirm Send off in the last node if you want to review drafts before anything is sent.

## Sending email

**Send Next Message** sends a real email from your own mailbox as soon as the step runs, so it only works with **Confirm Send** turned on (the request carries `confirmSend: true`). Every send follows the same rules as the Tradeping app: verified addresses only, your block list and Tradeping's opt-out list are checked, follow-ups wait three days after the previous step, and your plan's daily send cap applies. Connect your mailbox in Tradeping's Settings first.

## Workflow behavior

Each input item produces one linked output item with the API's JSON response. List operations return the list under `result`; **Return All** or **Limit** controls how many entries are kept. Plan limits and refused actions (allowance used, daily cap reached, lead closed, missing confirmation) fail the item with Tradeping's message; enable **Continue On Fail** to keep going. HTTP errors omit credentials and raw request headers. Requests use the fixed product API origin, encode resource identifiers, and do not follow redirects.

## Development and support

Run `npm ci --ignore-scripts`, `npm test`, and `npm run review` to build and validate the package with the n8n node CLI and community package scanner. Source and release automation: [gettradeping/n8n-nodes-tradeping](https://github.com/gettradeping/n8n-nodes-tradeping). Report node issues in [GitHub Issues](https://github.com/gettradeping/n8n-nodes-tradeping/issues).

Product: [Tradeping](https://gettradeping.com) · [API docs](https://gettradeping.com/developers/) · [Privacy](https://gettradeping.com/privacy/)

MIT license.
