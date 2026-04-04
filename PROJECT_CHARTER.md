# Mission Control — Project Charter

## Status
Planning only. Waiting for user approval before implementation begins.

## Goal
Build a Kanban-style mission control system for managing tasks, projects, and agent workflows.
The system should support real-time task visibility, board management, status tracking, and
potentially serve as the operational hub for the OpenClaw org.

## Team topology
- Anmol: product owner and final approver
- CEO: orchestration, alignment, user-facing 30-min updates
- Staff SWE: architecture, decomposition, dependency management, task tracking, PR strategy
- SWE1: frontend / UI
- SWE2: backend / API
- SWE3: shared contracts, types, and test fixtures
- SWE4: platform, CI, tooling

## Execution constraints
- No implementation until Anmol approves plan
- SWEs work in parallel with minimal merge dependencies
- Continuous PR creation without waiting on prior merges
- Staff SWE ensures no engineer is idle
- CEO reports to Anmol every 30 minutes during active work

## Pre-approval deliverables
1. Product/technical plan
2. Repo structure proposal
3. Parallel workstream map for SWE1–4
4. Branch/PR strategy
5. Risk list and assumptions
6. Open questions for Anmol
