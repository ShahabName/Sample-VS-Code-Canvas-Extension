# Sample VS Code Canvas Extension

An interactive **SOW Review Board** for learning how to use Copilot canvases in VS Code. This repository includes the workspace canvas extension, a fictional project-manager exercise, a step-by-step tutorial, screenshots, and tests.

> **Training only:** all proposal data and sign-offs are simulated. The board does not authenticate reviewers, collect real approvals, send notifications, or replace an approved system of record. Never enter confidential proposal, pricing, customer, or personal information.

## What you will see

Four review cards track scope, technical approach, pricing, and contract terms. You can update notes, mark a card ready for re-review, record a simulated sign-off, inspect history, and create a new SOW version. A new version resets all four cards to Pending so previous decisions do not silently carry forward.

![SOW Review Board showing four fictional review cards and progress](Canvas-App-Guide-Images/sow-01-board.png)

## Prerequisites

- VS Code with a Copilot-enabled account and a version that supports canvases in a **Copilot harness** session. Canvases are a preview feature; see the [official prerequisites](https://code.visualstudio.com/docs/agents/run/canvases#_prerequisites).
- Permission to use the repository and load its workspace extension. These GitHub repositories are private; another user must first be granted access.
- Git to clone the repository. **Node.js 22 or later** is optional for running the included tests; VS Code's Copilot host supplies the extension SDK, so no npm install is required.

## Get started

1. Clone the repository you have access to. For example, replace `<owner>` with the authorized owner:

   ```powershell
   git clone https://github.com/<owner>/Sample-VS-Code-Canvas-Extension.git
   ```

2. In VS Code, choose **File > Open Folder** and open the **repository root**. Review the source under `.github/extensions/fullscope-sow-signoff/` and trust the workspace or extension only if you trust its source and your organization's policy allows it.
3. In VS Code Settings, enable `chat.canvases.enabled` if available and permitted. Start a **new Copilot harness session**, then send an initial message. The setting applies to newly created sessions.
4. Ask Copilot:

   ```text
   Open the SOW Review Board canvas for the fictional proposal in this workspace.
   ```

   Alternatively, open the active session's **Canvas** menu and select **SOW Review Board**. If prompted to load a workspace extension, inspect the request before approving it.
5. Confirm the board opens with **1 of 4 required reviews approved for v1** and **Not ready for submission**. The first open creates a local fictional state file automatically.
6. Follow the [step-by-step Markdown tutorial](VS-Code-Canvas-App-Step-by-Step-Tutorial.md) or the [illustrated PDF](VS-Code-Canvas-App-Step-by-Step-Tutorial.pdf).

## Try the exercise

1. On **Pricing and assumptions**, enter a fictional response and select **Mark ready for re-review**. The progress count stays at 1 of 4.
2. Select **Record simulated reviewer sign-off**. The count becomes 2 of 4. Expand **Decision history**.
3. Select **Refresh** or reopen the canvas to confirm the state persists.
4. Create `v2` and confirm all four reviews return to Pending while v1 history remains.
5. Select **Reset demo** and confirm to restore the starting state.

The canvas starts on first use and offers `get_review_board`, `update_review_card`, `create_sow_version`, and `reset_demo_board` actions to the Copilot agent. Ask the agent to read the board or update a demo note; do not treat any simulated action as a real approval.

## Files and state

| Path | Purpose |
|---|---|
| [Tutorial (Markdown)](VS-Code-Canvas-App-Step-by-Step-Tutorial.md) | Detailed walkthrough and troubleshooting |
| [Tutorial (PDF)](VS-Code-Canvas-App-Step-by-Step-Tutorial.pdf) | Illustrated printable version |
| [Fictional SOW sample](Canvas-SOW-Review-Sample.md) | Starting review cards and exercise |
| [Canvas extension](.github/extensions/fullscope-sow-signoff/extension.mjs) | Workspace canvas registration and actions |
| [Sample state](.github/extensions/fullscope-sow-signoff/data/sample.json) | Fictional baseline used on first open and reset |
| [Tests](.github/extensions/fullscope-sow-signoff/tests/board.test.mjs) | State and local-server checks |
| [Images](Canvas-App-Guide-Images/) | Workflow illustration and real screenshots of the canvas UI |

The extension creates `.github/extensions/fullscope-sow-signoff/data/review.json` on first open and saves changes there. That local demo state and temporary lock files are intentionally ignored by Git; the committed `sample.json` supplies a clean starting point to every clone. **Reset demo** replaces the current local demo state with the sample. Historical events are a local teaching aid, not a tamper-proof audit trail.

## Validate

From the repository root, with Node.js 22 or later:

```powershell
node --test .github\extensions\fullscope-sow-signoff\tests\board.test.mjs
node --check .github\extensions\fullscope-sow-signoff\extension.mjs
```

These tests do not require npm packages. To verify the actual canvas, open it in a supported Copilot harness session as described above; a passing Node test alone does not confirm the VS Code host can load it.

## Troubleshooting

- **Canvas not listed:** open the repository root, confirm `chat.canvases.enabled`, start a new Copilot harness session and send a message; check workspace-extension trust and organizational policy. See [VS Code troubleshooting](https://code.visualstudio.com/docs/agents/run/canvases#_troubleshooting).
- **Board state changed elsewhere:** select **Refresh**, review the latest values, and retry.
- **Changes requested cannot be signed off:** add a response and choose **Mark ready for re-review** first.
- **PDF links to local files do not open:** some PDF viewers restrict local file links. Open the corresponding files directly from the repository or use the Markdown tutorial.

## Real approvals

For production, use an organization-approved system with authenticated reviewers, version-bound decisions, access controls, retention, and audit records. [Power Automate approvals](https://learn.microsoft.com/en-us/power-automate/get-started-approvals) is a documented option; connecting this sample to one would require separate design, authorization, and implementation.
