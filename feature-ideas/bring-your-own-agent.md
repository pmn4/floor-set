# Bring Your Own Agent (MCP + Backend)

## Goals
1. **Ask questions naturally** — chat or talk about form, swaps, or programming without leaving the flow.
2. **Freeform result logging** — send a quick note like *"did 45s on incline DB press for 10, 10, 9"* and have the agent save it to workout history.
3. **Conversational workout creation** — tell the agent what to train today (*"40-minute back and biceps"*) and have the workout appear in Floor Set ready to run.
4. **History-aware suggestions** — let the agent inspect recent sessions to suggest weights, progressions, exercise swaps, or recovery adjustments.

## Why Not "Sign in with Grok / Claude / ChatGPT"?
As of late 2026, provider login buttons do not import a user's personal agent, memory, or conversation history into a third-party web app:
- **OpenAI (Sign in with ChatGPT):** Supports OIDC login and ChatGPT plan token sharing for approved partner apps, but explicitly does not share ChatGPT conversations, memory, or personal agents.
- **Anthropic (Sign in with Claude):** Identity/login only (OIDC); no plan usage, memory, or agent access.
- **xAI / Grok Bot:** No public "Sign in with Grok / bring your own bot" OAuth product for third-party web apps.

## Recommended Architecture
Invert the pattern using **MCP (Model Context Protocol)**, which Grok Bot, Claude, and ChatGPT all support:

1. **Move storage off `localStorage` into Postgres** (hosted on Grok Build with built-in sign-in) so workouts, completed sets, weights, and notes live in a durable backend.
2. **Expose a small REST API + remote MCP server** with tools such as:
   - `get_recent_workouts(limit, muscle_group?)`
   - `create_workout(title, date, exercises[])`
   - `log_sets(workout_id, exercise_id, sets[])`
   - `search_exercises(query, muscle?, equipment?)`
3. **Connect Floor Set as a custom MCP connector** in Grok Bot (including `@Fuel`), Claude, or ChatGPT.

## Optional In-App Chat (Without Switching Apps)
If chatting directly inside Floor Set at the gym becomes important:
- **API-backed in-app assistant:** A compact chat/voice drawer inside Floor Set backed by an API key (stored as a Grok Build secret) reading and writing the same Postgres database.
- **Grok Bot webhook trigger:** A lightweight button or quick-note input that POSTs to a Grok Bot webhook routine so your bot can process freeform text and write back to Floor Set.
