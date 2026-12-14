/* Ranking compartilhado dos jogos (salvo na planilha do convite).
   Rank.oferecer({ jogo, pontos, tempo, texto, onClose })  -> pergunta se quer salvar e o nome
   Rank.mostrar(jogo | [abas], onClose)                    -> mostra o top 10 */
(function () {
  "use strict";
  var URL = (window.CONVITE || {}).SCRIPT_URL;
  var NOME_KEY = "jogos-alberto-nome";
  var ROTULOS = {
    "corrida": { titulo: "Corrida do Alberto", un: function (x) { return x.pontos + " 🎈"; } },
    "comilanca": { titulo: "Comilança do T-Rex", un: function (x) { return x.pontos + " pts"; } },
    "quebra-12": { titulo: "Quebra-cabeça · Fácil", un: function (x) { return "⏱️ " + fmt(x.pontos) + " · " + x.tempo + " trocas"; } },
    "quebra-20": { titulo: "Quebra-cabeça · Médio", un: function (x) { return "⏱️ " + fmt(x.pontos) + " · " + x.tempo + " trocas"; } },
    "quebra-30": { titulo: "Quebra-cabeça · Difícil", un: function (x) { return "⏱️ " + fmt(x.pontos) + " · " + x.tempo + " trocas"; } },
    "memoria-6": { titulo: "Memória · Fácil", un: function (x) { return x.pontos + " jogadas · " + fmt(x.tempo); } },
    "memoria-8": { titulo: "Memória · Médio", un: function (x) { return x.pontos + " jogadas · " + fmt(x.tempo); } },
    "memoria-12": { titulo: "Memória · Desafio", un: function (x) { return x.pontos + " jogadas · " + fmt(x.tempo); } }
  };
  function fmt(s) { s = s || 0; return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lerNome() { try { return localStorage.getItem(NOME_KEY) || ""; } catch (e) { return ""; } }
  function salvarNome(n) { try { localStorage.setItem(NOME_KEY, n); } catch (e) {} }

  var css = document.createElement("style");
  css.textContent =
    ".rk-bg{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:18px;background:rgba(10,30,14,.6)}" +
    ".rk{width:min(360px,100%);max-height:92vh;overflow:auto;background:#fff8ec;border-radius:28px;padding:20px 18px 16px;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.35);font-family:Fredoka,'Arial Rounded MT Bold',system-ui,sans-serif;color:#3b2412;animation:rkpop .4s cubic-bezier(.2,1.5,.4,1) both}" +
    ".rk h3{margin:0;font-size:26px;color:#1e5e27}.rk p{margin:6px 0 10px;font-size:15px}" +
    ".rk .trof{font-size:46px;line-height:1}" +
    ".rk input{width:100%;font:inherit;font-size:19px;text-align:center;border:2px solid #ead6ae;border-radius:14px;padding:11px;outline:none;background:#fff;color:#3b2412}" +
    ".rk input:focus{border-color:#2f8a3a;box-shadow:0 0 0 4px rgba(124,193,66,.2)}" +
    ".rk .err{color:#d93a3a;font-weight:600;min-height:1.2em;font-size:14px;margin:6px 0 0}" +
    ".rk button{display:block;width:100%;border:0;border-radius:16px;padding:12px;font:inherit;font-weight:700;font-size:18px;cursor:pointer;margin-top:8px}" +
    ".rk .ok{color:#fff;background:linear-gradient(180deg,#5fbf4a,#2f8a3a);box-shadow:0 5px 0 #1e5e27}.rk .ok:disabled{filter:grayscale(.5)}" +
    ".rk .no{background:none;color:#7a5a3a;font-size:15px;font-weight:600}" +
    ".rk ol{list-style:none;margin:10px 0 4px;padding:0;text-align:left}" +
    ".rk li{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;font-size:16px}" +
    ".rk li:nth-child(odd){background:#f6ead2}.rk li.me{background:#ffe0b3;box-shadow:inset 0 0 0 2px #ff8a1f}" +
    ".rk li .n{flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rk li .p{font-weight:700;color:#c25e05;white-space:nowrap;font-size:15px}" +
    ".rk li .pos{width:28px;text-align:center;font-weight:700}" +
    ".rk .tabs{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin:8px 0 2px}.rk .tabs button{width:auto;margin:0;padding:6px 11px;font-size:13.5px;border-radius:999px;background:#f0e2c4;color:#3b2412}" +
    ".rk .tabs button.on{background:#ff8a1f;color:#fff}.rk .vazio{color:#7a5a3a;padding:14px 0}" +
    "@keyframes rkpop{from{opacity:0;transform:scale(.85)}}";
  document.head.appendChild(css);

  function modal(html) {
    var bg = document.createElement("div"); bg.className = "rk-bg";
    bg.innerHTML = '<div class="rk">' + html + "</div>";
    document.body.appendChild(bg);
    return bg;
  }
  function medal(i) { return ["🥇", "🥈", "🥉"][i] || (i + 1) + "º"; }
  function listaHtml(jogo, lista, meuNome) {
    if (!lista.length) return '<div class="vazio">Ninguém no ranking ainda.<br>Seja o primeiro! 🦖</div>';
    var un = (ROTULOS[jogo] || ROTULOS.corrida).un, me = (meuNome || "").toLowerCase();
    return "<ol>" + lista.map(function (x, i) {
      return '<li class="' + (me && x.nome.toLowerCase() === me ? "me" : "") + '"><span class="pos">' + medal(i) + '</span><span class="n">' + esc(x.nome) + '</span><span class="p">' + un(x) + "</span></li>";
    }).join("") + "</ol>";
  }

  function oferecer(o) {
    if (!URL) { o.onClose && o.onClose(); return; }
    var nome = lerNome();
    var bg = modal(
      '<div class="trof">🏆</div><h3>Entrar no ranking?</h3>' +
      "<p>" + esc(o.texto || "") + "<br>Quer salvar seu resultado no ranking do aniversário?</p>" +
      '<input id="rkNome" maxlength="20" placeholder="Seu nome ou apelido" value="' + esc(nome) + '" autocomplete="nickname">' +
      '<p class="err" id="rkErr"></p>' +
      '<button class="ok" id="rkSim">Salvar no ranking</button><button class="no" id="rkNao">Agora não</button>');
    var inp = bg.querySelector("#rkNome");
    setTimeout(function () { if (!nome) inp.focus(); }, 300);
    function fechar() { bg.remove(); o.onClose && o.onClose(); }
    bg.querySelector("#rkNao").onclick = fechar;
    function enviar() {
      var n = inp.value.replace(/\s+/g, " ").trim(), err = bg.querySelector("#rkErr"), b = bg.querySelector("#rkSim");
      if (n.length < 2) { err.textContent = "Digite um nome com pelo menos 2 letras."; inp.focus(); return; }
      err.textContent = ""; b.disabled = true; b.textContent = "Salvando…";
      fetch(URL, { method: "POST", body: JSON.stringify({ acao: "rank", jogo: o.jogo, nome: n, pontos: o.pontos, tempo: o.tempo || 0 }) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) { b.disabled = false; b.textContent = "Salvar no ranking"; err.textContent = res.error || "Não foi possível salvar."; return; }
          salvarNome(n); bg.remove();
          var t = res.posicao === 1 ? "Você é o 1º lugar! 🎉" : res.posicao ? "Seu melhor resultado está em " + res.posicao + "º lugar!" : "Resultado salvo!";
          var bg2 = modal('<div class="trof">🏆</div><h3>Ranking</h3><p><b>' + esc((ROTULOS[o.jogo] || {}).titulo || "") + "</b><br>" + t + "</p>" +
            listaHtml(o.jogo, res.lista || [], n) + '<button class="ok" id="rkOk">Fechar</button>');
          bg2.querySelector("#rkOk").onclick = function () { bg2.remove(); o.onClose && o.onClose(); };
        })
        .catch(function () { b.disabled = false; b.textContent = "Salvar no ranking"; err.textContent = "Sem conexão. Tente de novo."; });
    }
    bg.querySelector("#rkSim").onclick = enviar;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") enviar(); e.stopPropagation(); });
  }

  function mostrar(jogos, onClose) {
    if (typeof jogos === "string") jogos = [jogos];
    var bg = modal('<div class="trof">🏆</div><h3>Ranking</h3>' +
      (jogos.length > 1 ? '<div class="tabs">' + jogos.map(function (j, i) { return '<button data-j="' + j + '" class="' + (i ? "" : "on") + '">' + ROTULOS[j].titulo.replace("Memória · ", "Memória ").replace("Quebra-cabeça · ", "Quebra ") + "</button>"; }).join("") + "</div>" : "<p><b>" + ROTULOS[jogos[0]].titulo + "</b></p>") +
      '<div id="rkLista" class="vazio">Carregando…</div><button class="ok" id="rkOk">Fechar</button>');
    function carregar(j) {
      var box = bg.querySelector("#rkLista"); box.className = "vazio"; box.textContent = "Carregando…";
      if (!URL) { box.textContent = "Ranking indisponível."; return; }
      fetch(URL + "?rank=" + encodeURIComponent(j)).then(function (r) { return r.json(); })
        .then(function (res) { box.className = ""; box.innerHTML = listaHtml(j, res.lista || [], lerNome()); })
        .catch(function () { box.textContent = "Sem conexão."; });
    }
    [].forEach.call(bg.querySelectorAll(".tabs button"), function (b) {
      b.onclick = function () { [].forEach.call(bg.querySelectorAll(".tabs button"), function (x) { x.classList.toggle("on", x === b); }); carregar(b.dataset.j); };
    });
    bg.querySelector("#rkOk").onclick = function () { bg.remove(); onClose && onClose(); };
    bg.addEventListener("click", function (e) { if (e.target === bg) { bg.remove(); onClose && onClose(); } });
    carregar(jogos[0]);
  }

  window.Rank = { oferecer: oferecer, mostrar: mostrar };
})();
