// Extra touch controls for the existing tea game. No second game state or timer.
export function attachTeaPad(game, canvas, read) {
  if (!canvas || canvas.id !== "scene" || canvas.dataset.preview === "true")
    return game;
  const narrow = window.matchMedia("(max-width: 680px)");
  const pad = document.createElement("section");
  pad.className = "tea-pad";
  pad.setAttribute("aria-label", "茶铺操作");
  pad.innerHTML = `<style>
    .tea-pad {display:none}
    @media(max-width:680px){
      .tea-pad{display:grid;gap:10px;padding:14px 6px 10px;font:normal 14px/1.45 system-ui,sans-serif;color:#f5edd8}
      .tea-pad div{display:flex;gap:8px;flex-wrap:wrap}
      .tea-pad button{flex:1;min-height:48px;min-width:0;white-space:normal;background:#262527;color:#f7edda;border:1px solid #514838;border-radius:10px;padding:8px 5px;font:600 15px/1.4 system-ui,sans-serif;touch-action:manipulation}
      .tea-pad button:active{transform:scale(.98)}
      .tea-pad small{font-size:12px;display:block;font-weight:400;opacity:.92;margin-top:3px}
      .tea-pad .serve{background:#ffe1a9;color:#332409}
      .tea-pad button.ready{background:#98e2c4;color:#12352a}
      .tea-pad [hidden]{display:none}
      .tea-pad .note{margin:0;color:#ddd0b5;font-size:14px}
    }
  </style>
  <p class="note" aria-live="polite"></p>
  <div class="orders"><button type="button" data-key="KeyQ"></button><button type="button" data-key="KeyW"></button></div>
  <div class="mix"><button type="button" data-key="Digit1"></button><button type="button" data-key="Digit2"></button><button type="button" data-key="Digit3"></button></div>
  <div class="steps"><button type="button" data-key="Backspace">重配</button><button type="button" data-key="Escape">撤单</button><button type="button" data-key="KeyR">补货 · 4 文</button></div>
  <button type="button" class="serve" data-key="Enter">冲泡</button>`;
  (canvas.closest(".play-screen") || canvas).after(pad);
  const orders = pad.querySelector(".orders");
  const mix = pad.querySelector(".mix");
  const serve = pad.querySelector(".serve");
  const steps = pad.querySelector(".steps");
  const note = pad.querySelector(".note");
  let last = "";
  function paint() {
    if (!narrow.matches) return;
    const state = read();
    const stamp = JSON.stringify(state);
    if (last === stamp) return;
    last = stamp;
    const { stage, tip, offers, choice, blend, stock, ready, finished } = state;
    const recipe = offers[choice];
    orders.hidden = finished || stage !== "browse";
    mix.hidden = finished || stage !== "mix";
    steps.hidden = finished || stage === "brew";
    steps.children[0].hidden = steps.children[1].hidden = stage !== "mix";
    serve.hidden = !finished && stage === "browse";
    serve.classList.toggle("ready", ready);
    serve.textContent = finished
      ? "再开一局"
      : stage === "brew"
        ? ready
          ? "现在出杯"
          : "等待火候…"
        : "冲泡";
    note.textContent =
      !finished && recipe
        ? recipe.label + " · " + recipe.want + "　" + tip
        : tip;
    // Recipe strings come only from the bundled game.
    if (!orders.hidden)
      offers.forEach((r, i) => {
        orders.children[i].innerHTML =
          r.label + " · " + r.price + " 文<small>" + r.want + "</small>";
      });
    if (!mix.hidden)
      ["青茶", "桂花", "陈皮"].forEach((label, i) => {
        mix.children[i].innerHTML =
          label + " ×" + blend[i] + "<small>余 " + stock[i] + " 份</small>";
      });
  }
  pad.addEventListener("click", (event) => {
    const button = event.target.closest("[data-key]");
    if (!button) return;
    game.key(button.dataset.key, true);
    game.key(button.dataset.key, false);
    paint();
  });
  paint();
  return {
    ...game,
    draw(t) {
      game.draw(t);
      paint();
    },
    dispose() {
      pad.remove();
    },
  };
}
