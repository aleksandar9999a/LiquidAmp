---
name: task-workflow
description: Run the LiquidAmp task workflow on GitHub. Plan the task, wait for approval, branch from dev, implement, run ESLint, TypeScript, and unit tests, and hand off for a manual check. Commit, open a pull request, or merge only when the user explicitly asks in that message. Use when the user starts a task, asks for a plan, a branch, a commit, or a pull request.
---

# Task workflow

A task that changes the app follows these steps in order. A question or a review does not.

The commit and pull request text follows `.cursor/rules/git.mdc`.

Never commit, push, open a pull request, or merge unless the user explicitly asks for that action in the current message. An approved plan, "start work", a green check, or a finished manual check is not that ask. Silence is not an ask.

## 1. Plan

Write a short plan:

- Goal, and why it matters
- Features and files the change will touch
- Out of scope
- Automated checks
- What the user will verify by hand

Stop. Wait for an explicit approval. Do not create a branch, edit the app, commit, or push before that. Silence is not approval. If the user changes the goal, update the plan and wait again.

## 2. Branch

After approval:

- Fetch and update `dev`
- Create `feature/<kebab-name>` from `dev`
- Do the work on that branch. Do not commit on `dev`

## 3. Implement

Follow `code-standards`, `.cursor/rules/architecture.mdc`, and the matching create skill. Stay inside the plan.

## 4. Automated checks

All three pass before the handoff:

- ESLint
- TypeScript
- Unit tests

If a script is missing, say so. Do not treat a missing suite as a pass. Fix failures and run the checks again.

## 5. Handoff

Hand the branch to the user. Name the branch and the steps to verify. Stop. Leave the changes uncommitted until the user asks for a commit.

## 6. Commit

Only after the user explicitly asks for a commit:

- One commit on the feature branch
- The message states what changed and how to test it, using the git rule
- Do not push

## 7. Pull request

Only after the user explicitly asks for a pull request, and only after the manual check is OK:

- Push the feature branch
- Open a GitHub pull request into `dev`
- In the body, list what changed and how to test it, using the git rule
- Return the pull request URL

Do not merge the pull request unless the user explicitly asks to merge it.

When the user wants changes, stay on the same branch. Fix, re-run the checks, and wait. Commit again only when the user asks for another commit.
