# GitHub Copilot app: a step-by-step project tutorial

**Audience:** developers and project contributors new to the GitHub Copilot desktop app  
**Platform:** Windows examples; the concepts also apply to macOS and Linux  
**Checked against GitHub documentation:** 30 November 2026

> **Scope:** This guide covers the standalone **GitHub Copilot app**, not Microsoft 365 Copilot, the GitHub Copilot extension in VS Code, or GitHub Projects boards. App features and labels can change; GitHub documents app Projects as a public preview.

![Illustrated workflow from setup to a pull request](Copilot-App-Guide-Images/01-workflow.svg)

*Figure 1. Conceptual workflow; this is an illustration, not a screenshot.*

## What you will learn

1. Install the app and sign in.
2. Connect an existing folder or clone a repository.
3. Start a session, understand the code, plan and implement a small change.
4. Review the diff, run tests, and optionally create a pull request.
5. Organize broader work with Projects, Library, issues, canvases, and automations.

### Key terms

| Term | Meaning |
|---|---|
| **Repository (repo)** | A version-controlled collection of project files. A local folder may or may not be a Git repository. |
| **Session** | A task-focused conversation with an agent in a selected folder or repository. |
| **Worktree** | A separate working copy associated with a Git repository, useful for isolating parallel changes. |
| **App Project** | An optional workspace for an ongoing goal, potentially spanning several repositories, sessions, and recurring tasks. |
| **Pull request (PR)** | A proposal to merge changes into a repository, with review and checks. |

**Important distinction:** To work on one existing codebase, connect its folder and start a **session**. Creating a **Project** in the app is optional and is useful for organizing an ongoing goal; it does not mean you have opened a local code folder.

## 1. Prepare

1. Make sure you have a GitHub account and access to a Copilot plan, or configure a supported model provider with your own credentials. Availability, model choices, usage limits, and costs depend on your plan and organization's policies.
2. Install [Git](https://git-scm.com/install/) if it is not already installed. In PowerShell, check:

   ```powershell
   git --version
   ```

3. Choose a **small repository you are authorized to use**. For this tutorial, use a test repository or a working copy with no important uncommitted changes. A plain local folder can also be opened, but Git-specific features such as worktrees and PRs require appropriate repository and remote setup.
4. If you use Copilot Business or Enterprise, ask your administrator whether the GitHub Copilot app policy and required repository access are enabled.
5. Know your organization's rules for source code, confidential information, model providers, tools, network access, and approvals. Do not paste passwords, access tokens, or other secrets into prompts.

## 2. Install and sign in

1. Open the official [GitHub Copilot app download page](https://github.com/features/ai/github-app) in your browser.
2. Download the installer for your operating system and processor. On Windows, choose x64 or ARM64 as appropriate. If unsure, check **Settings > System > About > System type**.
3. Run the installer using your organization's approved software-installation process. Launch **GitHub Copilot**.
4. Select **Sign in to GitHub** and complete the browser prompts with the account authorized for the repository. Follow your organization's sign-in and MFA requirements.
5. If prompted, select a Copilot plan or configure your own model provider. Enter provider credentials only in the app's designated secure setup, not in chat.
6. During onboarding, select suggested repositories, add a local folder, or skip and connect one later. Choose your theme and finish setup.

For GitHub Enterprise Cloud with data residency, choose **GitHub Enterprise Cloud** and enter your enterprise hostname when prompted. GitHub Enterprise Server accounts can be added after initial cloud sign-in. See the [official quickstart](https://docs.github.com/en/copilot/get-started/quickstart-copilot-app).

## 3. Get oriented

![Conceptual layout of navigation, conversation, and project views](Copilot-App-Guide-Images/02-orientation.svg)

*Figure 2. Conceptual orientation, not a screenshot. Panels and controls depend on the current view and app version.*

| Area | Use it for |
|---|---|
| **Sessions** | Connect a folder or repository and start or revisit task sessions. |
| **Projects** | Coordinate an ongoing goal across sessions, artifacts, and optionally repositories. |
| **Chats** | General conversations without creating a dedicated branch or worktree. |
| **Issues / Pull requests** | Find GitHub work items, start work, and review changes and checks. |
| **Automations** | Manage recurring or on-demand agent tasks. |
| **Customize** | Find plugins, skills, MCP servers, and canvases. |
| **Search** | Search across repositories. |

## 4. Open your project folder or repository

### Option A: open a folder already on your computer

1. In the sidebar, select **+** next to **Sessions**.
2. Select **Open local folder**.
3. Browse to your project root—the folder containing the project files—and select it. For example, your own folder might be `C:\Projects\sample-app`.
4. Confirm that the folder appears under **Sessions**. Select **+** again and choose the connected folder under **Start session in**.
5. Verify the selected folder and base branch before sending any task. A folder that is not a Git repository can still be opened, but it does not automatically gain branches, worktrees, or a GitHub remote.

### Explore the session panel tools

After connecting the folder, start a session as described in section 5. Open the **+** menu in the session's right-hand panel to see tools like those below. If the panel is not visible yet, send a first prompt and open the panel. The menu and available features can vary by app version, environment, and policies.

![User-provided screenshot of the session panel menu: Library, Changes, Terminal, Browser, Files, Side chat, Insights, and Canvas](Copilot-App-Guide-Images/03-session-panel-menu.png)

*Figure 3. Session panel menu, from the user's screenshot.*

#### Library: project reference material and artifacts

1. Select **Library** to open the available library view.
2. In an app Project, use **Add > Add file...** or **Add folder...** to add authorized reference material. Select a listed item to inspect it; the Project library also lists agent-generated artifacts.
3. Use **Files**, not Library, to browse the session's repository tree. Only add material you are authorized to share with the agent.

#### Changes: review the diff

1. Select **Changes**; the screenshot also shows `Ctrl+\` as a shortcut.
2. Select a changed file and inspect the added and removed lines. Ask Copilot to explain or correct anything unexpected.
3. If there are no changes, the view may be empty. Check the session's worktree and base branch before interpreting the diff. Section 7 covers review and pull requests.

#### Terminal: run project commands

1. Select **Terminal** to open a terminal in the session; the screenshot shows `Ctrl` plus the backtick key as a shortcut.
2. Verify the working directory and environment before running a command. For a Windows PowerShell session, `Get-Location` displays the current directory; other shells use different commands.
3. Run only commands you understand and are authorized to use, such as a test command documented by the project. Commands can modify files or access the network; review their effects first.

#### Browser: preview a web project

1. Select **Browser** to open the app's browser panel. It can display a web app or page for inspection where supported.
2. To preview a local app, follow that project's documented start instructions and use its displayed local address. Check that the session's environment makes that address reachable.
3. On Microsoft-managed devices, follow the external Microsoft Edge policy for website browsing rather than using an embedded preview. Do not enter credentials or sensitive data into an untrusted page.

#### Files: browse the working folder

1. Select **Files** in a repository or folder session. Expand folders in the tree and select a file to view it; use the available editor controls if you intend to edit.
2. Check the selected file and working directory before editing. A **New worktree** is a separate working copy; **Current checkout** is the existing folder.
3. The app **Project** overview is different from a repository session: it may not show a repository file tree. Start or open a session for the repository to use its **Files** view.
4. If you prefer VS Code, select **Open in VS Code** from the session when available, then open its Explorer with `Ctrl+Shift+E`. Verify the opened folder or worktree.

#### Side chat: ask a focused follow-up

1. Select **Side chat** to open a conversation alongside the main session.
2. Ask a focused question, for example: `Explain the trade-offs in the proposed approach without changing files.`
3. Return to the main conversation for the original task. Where offered, selecting part of an agent response and choosing **Add to Side chat** provides the selected text as context. Do not assume a side-chat answer has automatically changed the main task or any files.

#### Insights: inspect session activity

1. Select **Insights** in the session panel.
2. Inspect the available details, such as **Agent activity**, to see reported tool use. The available information and completeness can depend on the session environment and app version.
3. If activity appears empty or incomplete, compare it with the session conversation and tool results; an empty panel is not proof that no tools ran. See the [reported WSL activity-display issue](https://github.com/github/app/issues/6108).

#### Canvas: work in a shared surface

1. Select **Canvas** to access an available interactive canvas. A canvas can present a board, document, or another task-specific surface alongside the conversation.
2. Use its controls to inspect or update the shared artifact, and give the agent instructions as needed. Review the result before relying on it.
3. If no suitable canvas is available, see section 10 for discovering plugins or using `/create-canvas`. Review plugin permissions and repository changes before approving them.

For examples of the session's diff, terminal, and browser, see [GitHub's walkthrough](https://github.blog/ai-and-ml/github-copilot/github-copilot-app-for-beginners-using-the-diff-terminal-and-browser/). For more on opening a session in an editor, see [continuing a session in VS Code](https://github.blog/ai-and-ml/github-copilot/how-to-continue-a-github-copilot-app-session-in-vs-code/).

### Option B: connect a GitHub repository

1. Select **+** next to **Sessions**, then **Add GitHub repository**.
2. Find the authorized repository, select it, and follow the clone prompts. Choose an appropriate local destination if asked.
3. Select the connected repository under **Start session in**.
4. Verify the repository owner, name, and base branch. If you cannot see a private repository, check the signed-in account, organization authorization, and repository permissions.

### Option C: clone from a Git URL

1. Select **+** next to **Sessions**, then **Clone repository**.
2. Provide the authorized Git URL and follow the prompts to choose a destination.
3. Select the newly connected repository and verify its owner and base branch.

This option also supports other Git hosts. To browse Azure DevOps repositories directly, enable its integration in app settings and connect the appropriate Microsoft account. See [Azure DevOps integration](https://docs.github.com/en/copilot/how-tos/github-copilot-app/manage-azure-devops-work).

## 5. Start a safe first session

1. Select **+** beside **Sessions**, and choose the connected repository or folder under **Start session in**.
2. Below the prompt, choose an **Environment**:
   - **This computer** runs locally. The agent may use your local tools, subject to permissions and any configured sandbox.
   - **Cloud**, where available, runs in a GitHub-hosted sandbox. Verify policy, access, and what data can be sent before using it.
3. For a Git repository, choose a **Workspace** and base branch:
   - **New worktree** isolates the session in a separate working copy. A change there is not automatically a change in your original checkout.
   - **Current checkout** works in the existing checkout and can affect files there. Check for uncommitted work first.
4. Choose **Interactive** mode to collaborate. **Plan** asks for plan review before execution; **Autopilot** works more autonomously. Mode and tool permissions are separate settings.
5. Open the mode menu, then **Tool permissions**, and select **Ask every time** for this first exercise. Review each requested tool and its scope before approval. Do not use **Approve all** merely to make prompts disappear.
6. Select a model and reasoning effort available to you. Usage and premium charges depend on your plan and model.
7. Enter:

   ```text
   Explain the purpose and structure of this repository.
   Identify the main entry points and the documented commands for running
   and testing it. Cite the relevant files. Do not edit files or run commands.
   If something cannot be determined, say so.
   ```

8. Send the prompt. Read the answer and check the cited files. Ask a follow-up if anything is unclear. The agent may request permission even for reading tools, depending on settings.

## 6. Plan and implement a small change

Try a low-risk change in your own test repository. Substitute a real, small task for the example below.

1. Switch the session mode to **Plan**.
2. Send:

   ```text
   Propose a small improvement to the project's documentation or an existing
   test. First inspect relevant files. Describe the files to change, the
   validation to run, and any risks. Do not make changes until I approve.
   ```

3. Review the plan. Check that it is limited to the intended repository and does not modify unrelated files. Ask the agent to revise it if needed.
4. Approve only a plan you understand. Ask the agent to implement it and run the relevant existing tests. Review tool requests before approving them.
5. If a command requires downloading packages, accessing the network, or changing files, confirm it is appropriate for your environment and follows organizational policy.
6. When the agent finishes, ask:

   ```text
   Summarize the changes, list the exact validation commands and results,
   and identify anything you could not verify. Do not commit or push.
   ```

**Tip:** Use `@` to reference files, `#` to reference issues, and `/` to discover available commands. Availability depends on context.

## 7. Review changes, test, and create a PR

1. Select **Changes** above the prompt to inspect the diff. Check additions and deletions file by file.
2. Verify that only intended files changed, no secrets or generated junk were added, and the behavior matches your request. Ask for corrections when needed.
3. Confirm the reported tests actually ran and passed. If tests cannot run, record the reason; do not treat an unverified result as a pass. Run additional project checks when appropriate.
4. If the result is not wanted, inspect the session's changes and follow your team's safe discard procedure. Do not discard unrelated work.
5. If you want to propose the change on GitHub and have the necessary permissions, select **Create PR**. Review the target repository and base branch, title, description, and change set before submitting.
6. Select **PR** above the prompt to inspect the pull request in the app. Follow your repository's required human reviews, CI checks, branch protections, and merge process. A PR is optional; do not create or merge one without authorization.

> **Worktree reminder:** Review and test in the session's actual working directory. Opening your original checkout in another editor may not show changes made in the separate worktree.

## 8. Create an app Project for ongoing work

Use this feature when a goal needs multiple sessions, reference material, or recurring work. GitHub describes Projects as public preview, so controls may change.

1. Select **+** beside **Projects** in the sidebar. The **New project** page opens.
2. Optionally select repositories under **Which repositories should this Project use?**, then select **Add repositories**. A Project can also start without a repository.
3. In the prompt, describe the goal, initial task, desired output, and boundaries. For example:

   ```text
   Coordinate improvements to this project's onboarding documentation.
   First identify the main setup steps and any gaps using the repository
   README. Produce a prioritized list with file references.
   Do not edit files, create issues, or open pull requests.
   ```

4. Optionally open **Library** in the right-hand panel, select **Add**, and choose **Add file...** or **Add folder...** to add authorized reference material. Avoid adding secrets or data you are not allowed to share.
5. Send the prompt. Respond to requests for input or permissions.
6. Open **Overview** to track **Needs input**, **Open**, **Working**, and **Done**. Select a session to inspect its conversation, plan, changes, or PR; use **Steer this session** to redirect it.
7. Return to **Library** to inspect user-provided files and agent-created artifacts. Review outputs before sharing them.

## 9. Use issues and pull requests

### Start from an issue

1. Select **Issues** in the sidebar; find and open an issue for an authorized repository.
2. Select **New session**. The issue context is loaded.
3. Choose **Plan** or **Interactive** and ask the agent to explain acceptance criteria, propose a bounded implementation, and identify tests.
4. Review the plan and work, then follow the review and PR steps in section 7.

### Review an existing PR

1. Select **Pull requests** and open the PR.
2. Check its summary, CI status, and review activity. Open **Files changed** and inspect the diff.
3. Select **New session** to discuss the PR, leave review comments, or ask the agent to propose changes. Verify its analysis independently.
4. When appropriate, use **Review** to submit your review. Use the PR's fix controls only after reviewing their scope; confirm any changes and rerun checks.

## 10. Use canvases and customization

1. Select **Customize > Canvas** to browse available canvases.
2. If a canvas requires a plugin, check its publisher, requested permissions, organizational approval, and data access before selecting **Install plugin**.
3. Select **New session** for an available canvas. Use its controls and the conversation together to inspect or steer the shared artifact.
4. In a session, you can also try `/create-canvas` followed by a description, such as a small task board. The agent may create files and request permissions; review scope before approval.
5. For a team-shared canvas, discuss repository changes with your team first. A personal canvas and a repository-scoped canvas have different sharing and maintenance implications.

Canvases are optional; available surfaces and plugins vary. See [canvas documentation](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions).

## 11. Set up a cautious recurring task

For a Project, ask in its conversation:

```text
Every Monday at 9 AM in my local time zone, summarize the onboarding
documentation in this project's Library and list potential gaps.
Use only the supplied material. Do not change files, create issues,
open pull requests, or send messages.
```

1. Answer any setup questions and review the proposed schedule, scope, tools, and expected output before confirming.
2. Open the Project's **Automations** tab to verify the schedule and next run. Use the task's **...** menu to edit, pause, or delete it.
3. Alternatively, open **Automations > Create automation > Create manually** for a standalone task. Choose the repository, trigger, local or cloud execution, minimal tools, prompt, and any applicable limits; select **Create** or **Create and run**.
4. Inspect the first run's status and output. Pause the automation if it does not behave as intended.

Cloud automation sessions, prompts, and logs are visible to everyone with read access to the repository, even for personal automations. Never put secrets in them. Cloud automations have prerequisites and optional AI credit limits; personal versus shared type affects ownership, identity, and billing. Review [automation documentation](https://docs.github.com/en/copilot/how-tos/github-copilot-app/using-automations) before enabling writes or scheduling.

## 12. Useful prompt recipes

Replace bracketed text with your own context. Verify every answer and cited file.

**Understand code**

```text
Explain how [feature] works from entry point to output. Cite the relevant
files and call out assumptions. Do not modify files.
```

**Debug**

```text
Investigate [symptom]. First reproduce it if safe, then identify likely
causes and evidence. Propose the smallest fix and tests. Do not edit yet.
```

**Add tests**

```text
For [function or behavior], identify missing edge cases and add focused
tests using existing project conventions. Run the relevant tests and
report failures and limitations.
```

**Review a change**

```text
Review the current diff for functional regressions and missing tests.
Report findings with file locations and explain how to reproduce them.
Do not make changes.
```

**Summarize work**

```text
Summarize the work in this session: changes, validation actually performed,
remaining risks, and next steps. Separate verified facts from assumptions.
```

## 13. Troubleshooting and safety checklist

| Problem | What to check |
|---|---|
| Cannot sign in | Verify the intended GitHub account, network access, MFA, and organization policy. Use the app's enterprise sign-in option if applicable. |
| Repository is missing | Check account and organization authorization, repository permissions, and whether it is connected or needs to be cloned by URL. |
| Folder opens but Git controls are missing | Check whether it is a Git repository and whether Git is installed. A plain folder is not automatically a repo. |
| Changes do not appear in the original folder | Check whether the session uses **New worktree** and inspect that worktree's diff. |
| Agent asks to run a command | Read the command and its working directory; approve only if authorized and understood. |
| Cloud, model, Project, or automation unavailable | Check app version, feature rollout, account plan, repository access, and administrator policies. |
| Test fails | Inspect the actual output, ask the agent to diagnose it, rerun the relevant test after a fix, and report any remaining failure. |
| Output looks plausible but uncertain | Check cited files, run appropriate tests, and ask the agent to distinguish evidence from assumptions. |

Before sharing, committing, or merging: **review the diff; protect secrets; verify tests; check permissions, costs, and policy; and obtain the required human approval**. An agent's output is not a substitute for review.

## Official references

- [Getting started with the GitHub Copilot app](https://docs.github.com/en/copilot/get-started/quickstart-copilot-app)
- [Working with agent sessions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions)
- [Working with Projects](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-projects)
- [Managing issues and pull requests](https://docs.github.com/en/copilot/how-tos/github-copilot-app/managing-issues-and-pull-requests)
- [Working with canvas extensions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions)
- [Using automations](https://docs.github.com/en/copilot/how-tos/github-copilot-app/using-automations)
- [GitHub Copilot app downloads and release notes](https://github.com/github/app)
