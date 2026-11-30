# Customer Portal Implementation: SOW v1

**Fictional training data only. This is not a Microsoft proposal, customer, SOW, or approval record.**

Target date: 18 December 2026  
Review checkpoints: 2–5 December 2026  
SOW: v1

## Required review cards

| Review | Reviewer role | Due | Starting status | Demo note |
|---|---|---|---|---|
| Scope and deliverables | Project Manager | 2 December | Approved — simulated | Deliverables and exclusions reviewed |
| Technical approach | Solution Architect | 3 December | Pending | No decision recorded |
| Pricing and assumptions | Commercial Reviewer | 4 December | Changes requested | Clarify the optional support-hours assumption |
| Contract terms | Legal Reviewer | 5 December | Pending | No decision recorded |

**Starting progress:** 1 of 4 reviews approved for v1. The proposal is not ready for submission.

## Tutorial exercise

1. On the Pricing and assumptions card, replace the demo request with a fictional PM response explaining the pricing assumption.
2. Select **Mark ready for re-review**. The status changes, but the card does not count as approved.
3. Select **Record simulated reviewer sign-off**. Progress changes to 2 of 4, still not ready.
4. Reload the canvas and confirm that the state and review history persist.
5. Create version v2. The board resets all four cards to Pending and retains v1 decisions in history.
6. Select **Reset demo** to restore the starting state.

All reviewer actions are simulated by the person operating the canvas. The board does not authenticate reviewer identities, establish legal consent, approve a proposal, or integrate with a system of record.

## Source of truth

The initial board is in `.github/extensions/fullscope-sow-signoff/data/sample.json`. The editable local tutorial state is created on first open at `.github/extensions/fullscope-sow-signoff/data/review.json` and is ignored by Git. Do not replace fictional content with confidential proposal or customer information.
