# FRIDAY multi-agent architecture

## Core model

FRIDAY is the central intelligence and coordinator. The specialist agents are role-specific workers selected by the server from the Operator's latest request. They are not separate people or independent background services; each is a separate model call with its own professional instructions.

## Current specialist registry

- Finance: budgeting, savings, debt planning and wealth education
- Career: SDET, Playwright, testing automation and career growth
- Photography: photography, editing, visual storytelling and creator marketing
- Research & Development: technical research, architecture and experiments
- Health & Wellness: general wellness education with clinical boundaries
- Legal Information: general legal information with jurisdiction and lawyer caveats
- Work & Daily Planning: priorities, scheduling and execution plans

## Request flow

1. The authenticated chat endpoint validates the message history.
2. The coordinator checks the latest request and selects up to three relevant agents. An explicit request to assemble the team makes all registered agents available.
3. Agents work sequentially. Each specialist receives the recent conversation context and the earlier specialists' handoff notes.
4. FRIDAY receives the specialist findings and creates one consolidated response.
5. The API returns the response and the actual final status of each specialist for the command-centre UI.

Sequential handoffs are intentional in this first version: later specialists can use and challenge earlier findings. A normal request can make multiple provider calls, so it can take longer and use more API tokens than a single-agent response.

## Greeting and voice

After successful login or registration, the browser creates a greeting using its local clock and the saved Operator nickname (or the fallback name Operator). FRIDAY attempts to speak it using the selected browser voice. Browser autoplay rules may block automatic speech; a visible replay control is provided. The browser's speech-synthesis voices are device-dependent.

The optional Hey FRIDAY wake-word mode uses the browser speech-recognition service while enabled and this tab remains active. It must be enabled manually; microphone access is never silently enabled. Browser speech may be processed by the browser's speech service.

## Learning and memory boundaries

Specialists use the current conversation and peer handoffs to adapt within a task. This version does not silently train models or retain permanent specialist memories. Persistent, user-approved memory, review/edit/delete controls and feedback-based skill refinement require a separate database-backed privacy feature and are not represented as complete in this iteration.

## Current limitations

- Agent selection uses a small, explicit keyword registry; ambiguous tasks may need better routing.
- Agent calls run sequentially in one HTTP request. The UI receives final statuses after the request finishes; it does not yet stream live per-agent progress.
- Agents do not have independent external tools or unrestricted computer access.
- A specialist response is model-generated analysis, not proof that an external action or research task was completed.
- The active provider and API key configuration remain controlled by the existing server environment. This change does not switch FRIDAY to xAI/Grok.
