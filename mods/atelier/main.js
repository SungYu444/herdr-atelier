import { View, div, image, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import {
  agents,
  focused,
  spaces,
  run,
  theme,
  setAgentOrder,
  openOverlay,
  closeOverlay,
  props,
  settings,
} from "herdr";

const STATUES = [
  "mods/atelier/statue-1.jpg",
  "mods/atelier/statue-2.jpg",
  "mods/atelier/statue-3.jpg",
  "mods/atelier/statue-4.jpg",
  "mods/atelier/statue-5.jpg",
  "mods/atelier/statue-6.jpg",
  "mods/atelier/statue-7.jpg",
  "mods/atelier/statue-8.jpg",
];

const ACTION = {
  planning: "Planning",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting",
  blocked: "Needs you",
  done: "Done",
  idle: "Idle",
};

function hash(text) {
  let n = 0;
  for (let i = 0; i < text.length; i++) n = (n * 33 + text.charCodeAt(i)) >>> 0;
  return n;
}

function statueFor(address) {
  return STATUES[hash(address) % STATUES.length];
}

function age(ms) {
  if (ms == null) return "";
  const minutes = Math.floor((Date.now() - ms) / 60000);
  if (minutes < 1) return "<1m";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`;
}

function machineOf(agent) {
  const space = spaces().find((s) => s.id === agent.space);
  return space?.machine || "This computer";
}

function actionOf(agent) {
  if (agent.status === "blocked") return "blocked";
  if (agent.status === "done") return "done";
  if (agent.status === "idle") return "idle";
  const title = `${agent.title ?? ""} ${agent.pane_name ?? ""} ${agent.tab_name ?? ""}`.toLowerCase();
  if (/\bplan/.test(title)) return "planning";
  if (/think|reason/.test(title)) return "thinking";
  if (/wait|approv|permission|confirm|needs you/.test(title)) return "waiting";
  return "working";
}

function motion(action) {
  if (action === "idle") return { from: 0.78, to: 0.94, period: 2600 };
  if (action === "thinking") return { from: 0.86, to: 1, period: 800 };
  if (action === "planning") return { from: 0.84, to: 1, period: 1400 };
  if (action === "working") return { from: 0.88, to: 1, period: 1100 };
  if (action === "waiting" || action === "blocked") return { from: 0.72, to: 1, period: 700 };
  return null;
}

export default class Atelier extends View {
  init(_props, cx) {
    this.size = { width: 900, height: 360 };
    this.hover = null;
    this.offset = 0;
    this.drag = null;
    this.dragMoved = false;
    this.cardStep = 160;
    this.maxOffset = 0;
  }

  setOffset(next, cx) {
    const clamped = Math.max(0, Math.min(this.maxOffset, next));
    if (clamped === this.offset) return;
    this.offset = clamped;
    cx.notify();
  }

  wheel(e, cx) {
    let dx = e.delta?.x ?? 0;
    let dy = e.delta?.y ?? 0;
    if (e.delta_lines && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      dx = (e.delta_lines.x ?? 0) * 48;
      dy = (e.delta_lines.y ?? 0) * 48;
    }
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (!delta) return;
    this.setOffset(this.offset + delta, cx);
  }

  render(cx) {
    if (props()?.deskMenu) return this.renderMenu();
    const t = theme();
    const list = agents();
    setAgentOrder(list.map((a) => a.address));
    const focus = focused();
    const selected = list.find((agent) => agent.address === focus?.terminal)?.address ?? null;
    const height = Math.max(220, this.size.height);
    const chrome = 160;
    const cardH = Math.max(128, Math.min(220, height - chrome));
    const cardW = Math.round(cardH * 0.75);
    const viewportW = Math.max(200, this.size.width - 32);
    const contentW = list.length === 0 ? 0 : list.length * cardW + Math.max(0, list.length - 1) * 14;
    this.cardStep = cardW + 14;
    this.maxOffset = Math.max(0, contentW - viewportW);
    this.offset = Math.max(0, Math.min(this.offset, this.maxOffset));
    const overflow = this.maxOffset > 0;

    return v_flex()
      .id("atelier-root")
      .size_full()
      .relative()
      .overflow_hidden()
      .bg("#0c0b09")
      .on_scroll_wheel((e, cx) => this.wheel(e, cx))
      .on_size_change((size, cx) => {
        const zoom = settings().zoom ?? 1;
        const next = { width: size.width / zoom, height: size.height / zoom };
        if (next.width === this.size.width && next.height === this.size.height) return;
        this.size = next;
        cx.notify();
      })
      .child(image("mods/atelier/room.jpg").absolute().top(0).left(0).size_full())
      .child(div().absolute().top(0).left(0).size_full().bg("#0c0b09aa"))
      .child(
        v_flex()
          .size_full()
          .px(16)
          .pt(12)
          .pb(10)
          .gap(10)
          .child(
            h_flex()
              .items_center()
              .justify_between()
              .child(div().text_size(12).text_color("#c4a574").child("ATELIER"))
              .child(
                h_flex()
                  .gap(8)
                  .items_center()
                  .when(overflow, (el) =>
                    el
                      .child(this.scrollButton("scroll-left", "mods/workspace-chrome/chevron-left.svg", (cx) => this.setOffset(this.offset - this.cardStep, cx)))
                      .child(this.scrollButton("scroll-right", "mods/workspace-chrome/chevron-right.svg", (cx) => this.setOffset(this.offset + this.cardStep, cx))),
                  )
                  .child(
                    div()
                      .text_size(12)
                      .text_color("#b5a48a")
                      .child(list.length === 1 ? "1 agent" : `${list.length} agents`),
                  ),
              ),
          )
          .child(
            list.length === 0
              ? v_flex()
                  .flex_1()
                  .items_center()
                  .justify_center()
                  .child(div().text_size(16).text_color("#e8dcc8").child("No agents running"))
                  .child(div().text_size(12).text_color("#b5a48a").child("Start an agent and a statue will take a desk."))
              : v_flex()
                  .flex_1()
                  .w_full()
                  .min_w_0()
                  .gap(8)
                  .child(
                    div()
                      .id("atelier-desks")
                      .relative()
                      .flex_1()
                      .w_full()
                      .min_w_0()
                      .overflow_hidden()
                      .on_scroll_wheel((e, cx) => this.wheel(e, cx))
                      .on_mouse_down("left", (e) => {
                        this.drag = { x: e.position.x, offset: this.offset };
                        this.dragMoved = false;
                      })
                      .on_window_mouse_move((e, cx) => {
                        if (!this.drag || e.pressed_button !== "left") return;
                        const dx = this.drag.x - e.position.x;
                        if (Math.abs(dx) > 4) this.dragMoved = true;
                        this.setOffset(this.drag.offset + dx, cx);
                      })
                      .on_window_mouse_up("left", () => {
                        this.drag = null;
                      })
                      .child(
                        h_flex()
                          .absolute()
                          .top(0)
                          .left(-this.offset)
                          .h_full()
                          .w(contentW)
                          .gap(14)
                          .items_end()
                          .children(list.map((agent) => this.desk(agent, selected, cardW, cardH, t))),
                      ),
                  )
                  .when(overflow, (el) => el.child(this.scrollbar(viewportW, contentW))),
          ),
      );
  }

  scrollbar(viewportW, contentW) {
    const track = Math.max(80, viewportW);
    const thumb = Math.max(36, Math.round((viewportW / contentW) * track));
    const maxThumb = Math.max(0, track - thumb);
    const left = this.maxOffset === 0 ? 0 : Math.round((this.offset / this.maxOffset) * maxThumb);
    return div()
      .id("atelier-scroll-track")
      .w_full()
      .h(8)
      .relative()
      .bg("#14110d")
      .child(div().absolute().top(1).left(left).w(thumb).h(6).bg("#c4a574"));
  }

  scrollButton(id, icon, onClick) {
    return div()
      .id(id)
      .w(22)
      .h(22)
      .items_center()
      .justify_center()
      .border(1)
      .border_color("#3d3428")
      .bg("#14110d")
      .cursor_pointer()
      .hover((s) => s.bg("#2a231c"))
      .on_click((_e, cx) => onClick(cx))
      .child(svg(icon).size(12).text_color("#e8dcc8"));
  }

  desk(agent, selected, cardW, cardH, t) {
    const on = selected === agent.address;
    const action = actionOf(agent);
    const pulse = motion(action);
    const idle = action === "idle";
    const blocked = action === "blocked" || action === "waiting";
    const working = action === "working" || action === "thinking" || action === "planning";
    const border = on || blocked ? "#e8dcc8" : working ? "#c4a574" : "#3d3428";
    const name = agent.pane_name || agent.program?.name || agent.app || "Agent";
    const when = age(agent.since);
    const machine = machineOf(agent);
    const hovered = this.hover === agent.address;

    return v_flex()
      .id(`desk-${agent.address}`)
      .w(cardW)
      .flex_none()
      .gap(6)
      .opacity(idle && !on ? 0.78 : 1)
      .cursor_pointer()
      .on_hover((hoveredNow, cx) => {
        this.hover = hoveredNow ? agent.address : this.hover === agent.address ? null : this.hover;
        cx.notify();
      })
      .on_click(() => {
        if (this.dragMoved) return;
        run("agent.focus", { terminal: agent.address });
      })
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        openOverlay({
          mod: "atelier",
          kind: "popup",
          at: "pointer",
          width: 210,
          height: 196,
          props: { deskMenu: true, address: agent.address, pane: agent.pane, name, machine },
        });
      })
      .child(
        div()
          .relative()
          .w(cardW)
          .h(cardH)
          .overflow_hidden()
          .border(on ? 2 : 1)
          .border_color(border)
          .bg("#14110d")
          .when(working, (el) => el.shadow_md())
          .child(
            image(statueFor(agent.address))
              .size_full()
              .when(Boolean(pulse), (el) => el.loop("opacity", pulse)),
          )
          .child(this.badge(action, cardW))
          .when(hovered, (el) => el.child(this.actions(agent, name, machine))),
      )
      .child(
        v_flex()
          .w(cardW)
          .px(6)
          .py(4)
          .bg("#14110dcc")
          .border(1)
          .border_color(on ? "#c4a574" : "#3d3428")
          .child(div().text_size(12).text_color("#e8dcc8").truncate().child(name))
          .child(
            h_flex()
              .gap(6)
              .items_center()
              .child(this.statusMark(action, t))
              .child(
                div()
                  .text_size(11)
                  .text_color(t[agent.status] ?? "#b5a48a")
                  .truncate()
                  .child(`${ACTION[action] ?? action}${when ? ` · ${when}` : ""}`),
              ),
          )
          .child(
            div()
              .text_size(11)
              .text_color("#c4a574")
              .truncate()
              .child(agent.space_name && agent.space_name !== "~" ? `${machine} · ${agent.space_name}` : machine),
          ),
      );
  }

  badge(action, cardW) {
    if (action === "idle") return div();
    const label = ACTION[action] ?? action;
    const bg = action === "blocked" || action === "waiting" ? "#e8dcc8" : "#14110dcc";
    const fg = action === "blocked" || action === "waiting" ? "#0c0b09" : "#e8dcc8";
    return div()
      .absolute()
      .top(8)
      .left(8)
      .px(6)
      .py(2)
      .bg(bg)
      .child(div().text_size(10).text_color(fg).child(label));
  }

  statusMark(action, t) {
    if (action === "working" || action === "thinking" || action === "planning") {
      const ms = action === "thinking" ? 700 : action === "planning" ? 1200 : 900;
      return svg("mods/workspace-chrome/spinner.svg").size(11).text_color("#c4a574").spin(ms);
    }
    if (action === "blocked" || action === "waiting") {
      return div().text_size(11).text_color("#e8dcc8").child("!");
    }
    if (action === "done") return div().size(7).rounded_full().bg("#d4b896");
    return div().size(7).rounded_full().border(1).border_color("#7a6c58");
  }

  actions(agent, name, machine) {
    const stop = (_e, cx) => cx.stop_propagation();
    const button = (id, icon, title, onClick) =>
      div()
        .id(id)
        .w(22)
        .h(22)
        .items_center()
        .justify_center()
        .bg("#0c0b09cc")
        .border(1)
        .border_color("#3d3428")
        .cursor_pointer()
        .hover((s) => s.bg("#2a231c"))
        .on_mouse_down("left", stop)
        .on_click((_e, cx) => {
          cx.stop_propagation();
          onClick();
        })
        .child(svg(icon).size(12).text_color("#e8dcc8"));

    return h_flex()
      .absolute()
      .top(8)
      .right(8)
      .gap(4)
      .child(button(`pin-${agent.address}`, agent.pinned ? "mods/workspace-chrome/pin-off.svg" : "mods/workspace-chrome/pin.svg", "Pin", () => run("terminal.pin", { terminal: agent.address, pinned: !agent.pinned })))
      .child(button(`rename-${agent.address}`, "mods/workspace-chrome/square-pen.svg", "Rename", () => run("pane.rename", { pane: agent.pane })))
      .child(button(`close-${agent.address}`, "mods/workspace-chrome/x.svg", "Close", () => this.askClose(agent, name, machine)));
  }

  askClose(agent, name, machine) {
    openOverlay({
      mod: "confirm",
      kind: "dialog",
      width: 380,
      height: 180,
      props: {
        title: "Close this agent?",
        detail: `${name} on ${machine} will stop.`,
        command: { name: "pane.close", args: { pane: agent.pane } },
      },
    });
  }

  renderMenu() {
    const p = props() ?? {};
    const agent = agents().find((a) => a.address === p.address);
    const row = (id, label, onClick) =>
      h_flex()
        .id(id)
        .h(28)
        .px(10)
        .items_center()
        .cursor_pointer()
        .hover((s) => s.bg("#2a231c"))
        .on_click(() => {
          closeOverlay(p.overlay);
          onClick();
        })
        .child(div().text_size(12).text_color("#e8dcc8").child(label));

    return v_flex()
      .id("atelier-menu")
      .size_full()
      .py(6)
      .bg("#1a1612")
      .child(row("menu-focus", "Focus", () => run("agent.focus", { terminal: p.address })))
      .child(row("menu-peek", "Peek", () => run("terminal.peek", { terminal: p.address })))
      .child(row("menu-pin", agent?.pinned ? "Unpin" : "Pin", () => run("terminal.pin", { terminal: p.address, pinned: !agent?.pinned })))
      .child(row("menu-rename", "Rename", () => run("pane.rename", { pane: p.pane })))
      .child(row("menu-close", "Close", () => this.askClose({ pane: p.pane, address: p.address }, p.name, p.machine)));
  }
}
