(() => {
  const itens = window.PRESENTES || [];
  const CHAVE = "samuel-e-leila:presentes";
  let marcas = {};
  try { marcas = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) {}

  const estado = { categoria: "Todos", situacao: "todos", busca: "" };
  const temos = (i) => (i.id in marcas ? marcas[i.id] : i.temos);
  const categorias = [...new Set(itens.map((i) => i.categoria))];

  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const semAcento = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const check = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function chips() {
    const todos = ["Todos", ...categorias];
    $("#categorias").innerHTML = todos.map((c) => {
      const n = c === "Todos" ? itens.length : itens.filter((i) => i.categoria === c).length;
      return `<button class="chip${c === estado.categoria ? " sel" : ""}" role="tab" aria-selected="${c === estado.categoria}" data-c="${esc(c)}">${esc(c)}<small>${n}</small></button>`;
    }).join("");
  }

  function card(i) {
    const t = temos(i);
    const foto = i.imagem
      ? `<img src="${esc(i.imagem)}" alt="${esc(i.nome)}" loading="lazy">`
      : `<div class="vazio"><div>${esc(i.nome.charAt(0))}<span>${i.link ? "foto em breve" : "sem anúncio ainda"}</span></div></div>`;
    const destino = i.link || i.busca || "";
    const abre = destino ? `href="${esc(destino)}" target="_blank" rel="noopener"` : "";
    const loja = i.loja || (t ? "Já em casa" : i.busca ? "Ainda sem anúncio escolhido" : "Ainda sem link");
    const botao = i.link ? "Ver anúncio" : i.busca ? "Ver opções" : t ? "Já temos" : "Sem link";
    return `<article class="card${t ? " temos" : ""}">
      <a class="foto" ${abre} ${destino ? "" : 'tabindex="-1" aria-hidden="true"'}>${foto}${t ? '<span class="selo">Já temos</span>' : ""}${i.ilustrativa ? '<span class="ilustra">Foto ilustrativa</span>' : ""}</a>
      <div class="corpo">
        <h3>${esc(i.nome)}</h3>
        <span class="loja">${esc(loja)}</span>
        <div class="acoes">
          <a class="ver${destino ? "" : " desab"}" ${abre}>${botao}</a>
          <button class="marca" data-id="${esc(i.id)}" aria-pressed="${t}" title="${t ? "Desmarcar" : "Marcar como já temos"}" aria-label="${t ? "Desmarcar " : "Marcar como já temos: "}${esc(i.nome)}">${check}</button>
        </div>
      </div>
    </article>`;
  }

  function lista() {
    const q = semAcento(estado.busca.trim());
    const filtrados = itens.filter((i) =>
      (estado.categoria === "Todos" || i.categoria === estado.categoria) &&
      (estado.situacao === "todos" || (estado.situacao === "temos") === temos(i)) &&
      (!q || semAcento(i.nome + " " + i.categoria + " " + i.loja).includes(q)));

    if (!filtrados.length) { $("#lista").innerHTML = '<p class="nada">Nenhum presente por aqui.</p>'; return; }
    $("#lista").innerHTML = categorias
      .map((c) => {
        const g = filtrados.filter((i) => i.categoria === c);
        if (!g.length) return "";
        const ok = g.filter(temos).length;
        return `<section class="grupo"><h2>${esc(c)} <small>${ok} de ${g.length} já temos</small></h2><div class="grade">${g.map(card).join("")}</div></section>`;
      }).join("");
  }

  function resumo() {
    const ok = itens.filter(temos).length;
    $("#progresso").style.width = (ok / itens.length * 100) + "%";
    $("#contagem").innerHTML = `<b>${ok}</b> de <b>${itens.length}</b> itens já em casa · faltam <b>${itens.length - ok}</b>`;
  }

  function tudo() { chips(); lista(); resumo(); }

  $("#categorias").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    estado.categoria = b.dataset.c; chips(); lista();
  });
  $("#situacao").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    estado.situacao = b.dataset.v;
    document.querySelectorAll("#situacao button").forEach((x) => x.classList.toggle("sel", x === b));
    lista();
  });
  $("#busca").addEventListener("input", (e) => { estado.busca = e.target.value; lista(); });
  $("#lista").addEventListener("click", (e) => {
    const b = e.target.closest(".marca"); if (!b) return;
    const i = itens.find((x) => x.id === b.dataset.id);
    marcas[i.id] = !temos(i);
    if (marcas[i.id] === i.temos) delete marcas[i.id];
    try { localStorage.setItem(CHAVE, JSON.stringify(marcas)); } catch (err) {}
    lista(); resumo();
  });

  const filtros = document.querySelector(".filtros");
  new IntersectionObserver(([e]) => filtros.classList.toggle("colado", e.intersectionRatio < 1), { threshold: [1], rootMargin: "-1px 0px 0px 0px" }).observe(filtros);

  tudo();
})();
