# Atelier

A Herdr window with the usual spaces and agents sidebar, a painted office of agent statues above, and the live terminal below. The look is oil paint: near-black umber, ochre gold, pale bone.

The painted office screenshot is stored as `preview.png.b64` and restored by the installer.

## What you see

Left: the shipped Herdr sidebar, 268 px wide, with Spaces above Agents. Top of the work area: the shipped tab bar, 46 px. Below that, the office takes about two thirds of the remaining height, minimum 280 px. The terminal takes the rest, minimum 180 px.

The office is a dark painted room (`#0c0b09`) with a lamp, empty counter, clock, and door. Each running agent is a 3:4 portrait card of an oil-painted statue working with paper, books, a lamp, a scroll, or a ledger. No computers. Under each portrait: the agent name in `#e8dcc8`, the action and age, and the machine in `#c4a574` (`This computer` or the remote machine name).

The selected statue has a pale `#e8dcc8` frame. Idle statues sit slightly dimmer. A gold scrollbar appears under the row when the desks overflow.

## How it behaves

- Idle: slow opacity breathe, hollow status dot
- Thinking: faster pulse and a 700 ms spinner
- Planning: slower pulse and a 1200 ms spinner
- Working: gold pulse and a 900 ms spinner
- Waiting or blocked: stronger pulse, pale “Needs you” badge
- Done: gold mark, no pulse

Click a statue to focus that agent. Hover shows pin, rename, and close. Right-click opens Focus, Peek, Pin, Rename, and Close. Close asks first. Wheel, drag, and the header arrows scroll the row. Empty state: “No agents running”.

## Built from

Layout `atelier`: row of `sidebar` (`sheet-side` top/spaces/agents/foot) and `work` (`sheet-tabs`, then `office` with mod `atelier`, then `main` with the active tab and `sheet-pane` headers, plus the hidden Files/Changes panel). Theme `atelier`. Root background `chrome`, titlebar none.

Mod `atelier` reads `agents()`, `spaces()`, `focused()`, `theme()`, `settings()`. It calls `setAgentOrder`, `agent.focus`, `terminal.pin`, `terminal.peek`, `pane.rename`, `pane.close`, and opens `confirm`. Art: `room.jpg` and `statue-1.jpg` through `statue-8.jpg`. No programs, no network.

## Watch out

Keep statue paths as `mods/atelier/statue-N.jpg`. Do not use native horizontal overflow for the desk row: a vertical wheel will not move it, and hover redraws can jump the position. Store the scroll offset in the mod and map wheel delta to that offset. Planning and thinking come from the agent title; Herdr itself only reports working, blocked, done, and idle. The layout still needs the shipped `sheet-side`, `sheet-tabs`, `sheet-pane`, `files`, `changes`, and `confirm` mods.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/atelier` passes
- Switching to `atelier` shows the painted office above the terminal
- Each running agent has a statue, a machine label, and a click that focuses it
- Extra agents can be reached by scrolling the desk row
