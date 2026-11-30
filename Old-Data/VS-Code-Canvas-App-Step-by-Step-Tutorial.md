# A project manager's guide to VS Code canvases

## Track a fictional SOW review and sign-off

**Audience:** project managers and delivery leads  
**Platform:** VS Code with a Copilot harness session  
**Exercise:** Customer Portal Implementation — SOW v1  
**Estimated time:** 15 minutes  
**Verified:** 30 November 2026

> **Terminology:** this guide uses a **Copilot canvas in VS Code**—an interactive visual surface opened inside a Copilot session. It is not a Microsoft Power Apps canvas app. The example is a purpose-built, repository-scoped SOW review board, not the read-only Session Log canvas from the earlier version of this tutorial.

![A simple workflow: share an SOW, review four cards, track progress, reset approvals for a new SOW version](Canvas-App-Guide-Images/01-sow-review-flow.svg)

*Figure 1. Original illustration of the sample workflow.*

## What you'll do

1. Open a SOW review canvas from the tutorial workspace.
2. Read the initial approval status and reviewer roles.
3. Respond to a review comment and mark it ready for another review.
4. Record a **simulated** sign-off, inspect the progress and history.
5. Reload the canvas to confirm updates persist.
6. Create a new SOW version and verify that older approvals no longer count.
7. Reset the fictional board to its starting point.

## 1. Know what this example does—and does not do

The board tracks four **fictional** review cards for **Customer Portal Implementation**:

| Review | Reviewer role | Due | Starting status |
|---|---|---:|---|
| Scope and deliverables | Project Manager | 2 December | Approved — simulated |
| Technical approach | Solution Architect | 3 December | Pending |
| Pricing and assumptions | Commercial Reviewer | 4 December | Changes requested |
| Contract terms | Legal Reviewer | 5 December | Pending |

Starting progress is **1 of 4 reviews approved for SOW v1**. The proposal is **not ready for submission**.

The board provides editable notes, status transitions, decision history, a progress count, and a version-reset rule. It saves this training state in the workspace so you can reload and continue.

**Every approval-looking action in this tutorial is simulated.** The app does not verify identities, obtain real consent, provide a legally binding signature, approve a proposal, send notifications, or connect to a Microsoft 365/contract system. Do not enter real proposals, customer names, legal terms, or pricing.

The [fictional SOW review sample](Canvas-SOW-Review-Sample.md) lists the exact starting values. The [workspace canvas source](.github/extensions/fullscope-sow-signoff/extension.mjs) is included so you can inspect what the controls do.

## 2. Prerequisites

1. Open the tutorial repository root in VS Code.
2. Use a Copilot session that selects the **Copilot harness**. Canvases are in preview and require a compatible agent session.
3. In VS Code settings, enable `chat.canvases.enabled` if your version exposes it and your organization's policy permits it.
4. Start a **new** Copilot harness session and send an initial message before opening the canvas picker.
5. Use the workspace extension already provided at `.github/extensions/fullscope-sow-signoff/`. No extra package install is required. Review this executable extension's source before enabling it in another repository.

The [official VS Code canvases guide](https://code.visualstudio.com/docs/agents/run/canvases) documents current prerequisites, extension discovery, direct editing, and agent-assisted canvas changes. UI labels may differ as this preview evolves.

### Open the tutorial canvas

Ask Copilot:

```text
Open the SOW Review Board canvas for the fictional proposal in this workspace.
```

Or use the active session's **Canvas** menu and select **SOW Review Board**. If the board isn't listed, verify that you opened the workspace root, selected the Copilot harness, enabled canvases, and allowed the project extension under your organization's policy.

**Expected outcome:** a board appears with four review cards and a banner stating that sign-offs are simulated.

![SOW Review Board showing one of four approvals, role-based review cards, comments, and version controls](Canvas-App-Guide-Images/sow-01-board.png)

*Figure 2. Actual SOW canvas UI captured in a headed Microsoft Edge window from the local canvas opened in VS Code. This is the canvas panel itself, not a screenshot of the surrounding VS Code desktop.*

## 3. Read the board

At the top, check:

- **Proposal and version:** Customer Portal Implementation · v1.
- **Review progress:** one of four required cards is approved.
- **Readiness:** not ready; three reviews still required.
- **SOW version control:** a new version resets approvals instead of carrying them forward.

Each card has a reviewer **role**, due date, current status, note field, available actions, and expandable decision history. A status marked **Approved** also carries a **Simulated only** label.

The count measures only the cards marked Approved for the currently displayed version. It is a useful tutorial indicator, **not an authorization to submit**.

## 4. Respond to a changes-requested review

1. Find **Pricing and assumptions**.
2. Read the demo request: clarify the assumption behind the optional support-hours estimate.
3. Replace the text in **Review note or PM response** with:

   ```text
   Updated the optional support-hours assumption in the proposal draft;
   please review this clarification.
   ```

4. Select **Mark ready for re-review**.
5. Confirm the card now says **Ready for re-review**. It does **not** count as Approved.
6. Expand **Decision history**. The original reviewer request and your PM response are both retained.

![Pricing card moved to ready for re-review while the other review statuses remain unchanged](Canvas-App-Guide-Images/sow-02-pricing-rereview.png)

*Figure 3. A PM response sends the card back for review; it does not sign off on the review.*

Other useful controls:

- **Save note** adds a dated history entry without changing the status.
- **Simulate request for changes** models a reviewer asking for a correction.
- **Mark ready for re-review** is available only after changes were requested.
- Review history records the role label, action, note, timestamp, and SOW version.

## 5. Record a simulated sign-off

1. On the Pricing and assumptions card, select **Record simulated reviewer sign-off**.
2. Confirm any browser prompt if one appears.
3. The card changes to **Approved — Simulated only**, and the count becomes **2 of 4**.
4. Review the card's history. The sign-off explicitly identifies the reviewer as simulated.
5. Select **Refresh**, then reload the canvas page. Confirm the saved status and note remain.

![Pricing is approved for v1 as a simulation; its history records the request, PM response, and simulated sign-off](Canvas-App-Guide-Images/sow-03-simulated-signoff.png)

*Figure 4. The status count and history update together. The board remains not ready because two other cards are pending.*

The interactive button is deliberately called **Record simulated reviewer sign-off** rather than **Approve**. It lets you demonstrate the workflow without implying that Copilot authenticated an approver.

## 6. Create a new SOW version

Approvals apply to the SOW version that was reviewed. A changed proposal must not silently reuse old decisions.

1. In **New version**, enter `v2`.
2. Select **Create version and reset reviews**.
3. Confirm the warning that all four review cards will return to Pending.
4. Verify progress reads **0 of 4** for v2 and the board remains **Not ready for submission**.
5. Expand the Scope and deliverables history. The v1 sign-off is still visible, followed by a v2 reset entry.
6. Notice the old decision remains part of history but no longer counts toward v2.

![Creating v2 returns every review to Pending while retaining v1 decisions in history](Canvas-App-Guide-Images/sow-04-version-reset.png)

*Figure 5. The version boundary prevents v1 sign-offs from counting as v2 approvals.*

The version control changes the board's training-state version label; it does **not** create or edit an actual SOW document.

## 7. Reset the demo

1. Select **Reset demo**.
2. Confirm that you want to replace the current *fictional demo state*.
3. Verify that the board returns to v1 with the initial sample statuses.
4. Reload once more to see that the restored state is saved.

The reset is intended for this tutorial workspace. It overwrites the local demo board file with the sample. Do not use it as an approval-record reset in a real project.

## 8. Ask Copilot to read or update the board

The extension exposes canvas actions so an agent can collaborate on the same board. Try:

```text
Read the SOW Review Board. Summarize which reviews are pending,
which requested changes, and whether the current version is ready.
Do not record an approval.
```

To record a **training-only** PM response:

```text
On the pricing review card, save this note:
"Updated the optional support-hours assumption for re-review."
Do not change its decision status or mark it approved.
```

The available actions are:

| Action | Purpose |
|---|---|
| `get_review_board` | Read the current fictional SOW, card status, notes, and history |
| `update_review_card` | Save a note or apply an explicitly simulated review transition |
| `create_sow_version` | Set a higher version and reset every card to Pending |
| `reset_demo_board` | Restore the starting fictional example |

If you ask Copilot to mark something approved, it can only invoke the explicitly simulated demo action. Review changes in the visible canvas. Do not treat generated notes or status changes as decisions from a named reviewer.

## 9. Where the board saves state

- Initial sample: `.github/extensions/fullscope-sow-signoff/data/sample.json`.
- Editable workspace state: `.github/extensions/fullscope-sow-signoff/data/review.json`.
- Canvas UI and action code: `.github/extensions/fullscope-sow-signoff/`.

The state file is part of the workspace and is ignored by Git in this sample repository. It contains only fictional training values by default. Keep confidential proposal data out of it. Review extension source and data-handling requirements before adapting the board to another workspace.

## 10. When to use a real approval system instead

For genuine SOW or proposal sign-off, use an organization-approved workflow with authenticated approvers, permission checks, version-bound decisions, auditable timestamps, retention, and notification handling. Microsoft documents [Power Automate approvals](https://learn.microsoft.com/en-us/power-automate/get-started-approvals) for document sign-off and sequential or multi-approver flows.

A production design might pair an approved data store and authenticated application with a Power Automate approval flow. Licensing, tenant setup, information protection, legal retention, and permitted connectors must be confirmed by your organization's administrators. This tutorial does not provision any production integration.

## Troubleshooting

| Symptom | Check |
|---|---|
| Canvas menu is missing | Confirm `chat.canvases.enabled`, a new Copilot harness session, an initial message, and the workspace extension |
| Canvas won't open | Review the extension trust/permission prompt and VS Code extension diagnostics |
| Board shows a stale-update message | Refresh; another canvas view changed the state after this page loaded |
| A card cannot move to re-review | It must be in **Changes requested**; add a PM response and follow the allowed transition |
| An approved card cannot be re-approved | Create a higher SOW version; approvals for an older version do not carry forward |
| A history or data error appears | Do not overwrite or hand-edit confidential information; inspect the workspace JSON and extension diagnostic |
| You expected a real approval | This is an offline training canvas. Use the organization's approved sign-off workflow instead |

## Verification notes

The workspace canvas was opened in VS Code, and its capabilities and `get_review_board` action were verified. The visible board was then tested in external Microsoft Edge:

- update a review note and mark a requested change ready for re-review;
- record a simulated sign-off and observe progress move from one to two of four;
- reload and confirm state persistence;
- create v2 and verify all four cards return to Pending while v1 history remains;
- reset and reload the sample.

Focused automated tests cover valid status transitions, the version reset, stale updates, corrupt-state preservation, local HTTP access, and cross-origin rejection. See [the test file](.github/extensions/fullscope-sow-signoff/tests/board.test.mjs).

Screenshots are real captures of the canvas UI served by the active VS Code canvas extension in headed Edge; they are not mockups. Computer Use was unavailable in the unattended session, so no full VS Code desktop screenshot is claimed.

## Sources and disclosure

- [Use canvases with agents — Visual Studio Code](https://code.visualstudio.com/docs/agents/run/canvases): preview status, harness prerequisites, discovery, direct editing, and agent actions.
- [Get started with Power Automate approvals — Microsoft Learn](https://learn.microsoft.com/en-us/power-automate/get-started-approvals): official patterns for document sign-off and multi-approver flows.
- [Canvases lesson — GitHub Copilot workshops](https://github.com/github-samples/copilot-workshops/blob/main/docs/real-world-development/app/9-canvases.md): an interactive triage-board example.

The sample proposal, roles, dates, comments, and sign-off entries are fictional. This document and canvas were created with AI assistance. Canvas availability and interface labels are preview features and may change.
