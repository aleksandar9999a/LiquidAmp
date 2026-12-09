---
name: task-workflow
description: Run the LiquidAmp task workflow on GitHub. Plan the task, wait for approval, branch from dev, implement, run ESLint, TypeScript, and unit tests, hand off for a manual check, and open a pull request into dev only after that check. Use when the user starts a task, asks for a plan, a branch, a commit, or a pull request.
---

# Task workflow

A task that changes the app follows these steps in order. A question or a review does not.

The commit and pull request text follows `.cursor/rules/git.mdc`.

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

The approved plan allows a commit on the feature branch. It does not allow a push or a pull request.

## 3. Implement

Follow `code-standards`, `.cursor/rules/architecture.mdc`, and the matching create skill. Stay inside the plan.

## 4. Automated checks

All three pass before the handoff:

- ESLint
- TypeScript
- Unit tests

If a script is missing, say so. Do not treat a missing suite as a pass. Fix failures and run the checks again.

## 5. Commit

One commit on the feature branch. The message states what changed and how to test it, using the git rule. Do not push.

## 6. Manual check

Hand the branch to the user. Name the branch, the commit, and the steps to verify. Stop. Do not open a pull request.

## 7. Pull request

Only after the user says the manual check is OK:

- Push the feature branch
- Open a GitHub pull request into `dev`
- In the body, list what changed and how to test it, using the git rule
- Return the pull request URL

When the user wants changes, stay on the same branch. Fix, re-run the checks, add a commit, and wait for another manual check. Do not open the pull request.
