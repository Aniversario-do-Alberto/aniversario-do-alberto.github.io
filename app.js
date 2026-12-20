(function () {
  "use strict";
  var C = window.CONVITE || {};
  var $ = function (id) { return document.getElementById(id); };
  var STORE_KEY = "convite-alberto-rsvp";
  var MENU_AT = 9.0;      // segundo do vídeo em que o menu aparece (placa já visível)
  var MUSIC_VOL = 0.7;

  var video = $("video"), intro = $("intro"), menu = $("menu"), finalFrame = $("finalFrame");
  var btnSkip = $("btnSkip"), btnSound = $("btnSound"), music = $("music");
  var menuShown = false, muted = false, opened = false;

  // ---------- Trilha sonora (Web Audio para fade suave, inclusive no iPhone) ----------
  var actx = null, gain = null;
  function initAudio() {
    if (actx || location.protocol === "file:") return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
      gain = actx.createGain();
      gain.gain.value = music.paused ? 0 : music.volume;
      music.volume = 1;
      actx.createMediaElementSource(music).connect(gain);
      gain.connect(actx.destination);
    } catch (e) { actx = null; }
  }
  function fadeMusic(to, secs) {
    if (gain && actx) {
      var t = actx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(to, t + secs);
    } else {
      music.volume = Math.max(0, Math.min(1, to));
    }
  }
  function startMusic() {
    if (muted) return;
    if (actx && actx.state === "suspended") actx.resume();
    var p = music.play();
    if (p && p.catch) p.catch(function () {});
    fadeMusic(MUSIC_VOL, 2.5);
  }
  function stopMusic(secs) {
    fadeMusic(0, secs || 0.8);
    setTimeout(function () { if (!menuShown || muted) music.pause(); }, (secs || 0.8) * 1000 + 50);
  }
  function setSoundIcon() {
    var off = muted || (!opened && music.paused);
    btnSound.innerHTML = '<svg class="ic"><use href="#' + (off ? "i-mute" : "i-sound") + '"/></svg>';
    btnSound.classList.toggle("chama", !opened && !muted && music.paused);
  }

  // ---------- Música já na tela inicial ----------
  // Tenta tocar sozinha; se o navegador bloquear, começa no primeiro toque na tela.
  function introMusic() {
    if (opened || muted) return;
    initAudio();
    startMusic();
  }
  // Continua tentando a cada toque até a música realmente tocar
  // (no iPhone só o "soltar o dedo"/clique libera o som, então ouvimos vários eventos).
  var TOUCH_EVENTS = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
  function onFirstTouch(e) {
    if (btnSound.contains(e.target)) return;
    if (opened || muted || !music.paused) { stopTouchWatch(); return; }
    introMusic();
  }
  function stopTouchWatch() { TOUCH_EVENTS.forEach(function (t) { document.removeEventListener(t, onFirstTouch, true); }); }
  TOUCH_EVENTS.forEach(function (t) { document.addEventListener(t, onFirstTouch, true); });
  music.addEventListener("playing", stopTouchWatch);
  music.addEventListener("play", setSoundIcon);
  music.addEventListener("pause", setSoundIcon);
  music.volume = MUSIC_VOL;
  var auto = music.play();
  if (auto && auto.catch) auto.catch(function () {});
  btnSound.hidden = false;
  setSoundIcon();

  // ---------- Links do menu ----------
  $("btnMaps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.endereco || "");

  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) {
    $("btnCal").href = "assets/evento.ics";
    $("btnCal").removeAttribute("target");
  } else {
    var fmt = function (iso) { return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
    $("btnCal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent("Aniversário do " + C.nome + " 🦖") +
      "&dates=" + fmt(C.inicio) + "/" + fmt(C.fim) +
      "&location=" + encodeURIComponent(C.endereco) +
      "&details=" + encodeURIComponent("Convite: " + location.href.split("#")[0]);
  }

  $("btnShare").addEventListener("click", function () {
    var url = location.href.split("#")[0];
    var text = "🦖 Você está convidado para o aniversário do " + C.nome + "! " + C.dataTexto + ". Abra o convite e confirme:";
    if (navigator.share) {
      navigator.share({ title: "Aniversário do " + C.nome, text: text, url: url }).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener");
    }
  });

  // ---------- Contagem regressiva ----------
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function countdown() {
    var now = Date.now();
    var ini = new Date(C.inicio).getTime(), fim = new Date(C.fim).getTime();
    var html, htmlIntro;
    if (now >= fim) html = htmlIntro = '<span class="today">Obrigado por fazer parte desta história 💚</span>';
    else if (now >= ini) html = htmlIntro = '<span class="today">A festa está acontecendo agora! 🎉</span>';
    else {
      var s = Math.floor((ini - now) / 1000);
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      var box = function (v, lbl) { return "<b>" + v + "<small>" + lbl + "</small></b>"; };
      if (d === 0 && new Date(ini).toDateString() === new Date().toDateString()) {
        html = '<span class="today">É hoje! Faltam ' + h + 'h ' + pad(m) + 'min 🦖</span>';
        htmlIntro = '<span class="today">É hoje! 🦖</span>' + box(pad(h), "horas") + box(pad(m), "min") + box(pad(sec), "seg");
      } else {
        html = "Faltam" + box(d, d === 1 ? "dia" : "dias") + box(h, "horas") + box(m, "min");
        htmlIntro = box(d, d === 1 ? "dia" : "dias") + box(pad(h), "horas") + box(pad(m), "min") + box(pad(sec), "seg");
      }
    }
    // Chamada que muda conforme a data
    var dias = Math.floor((new Date(new Date(ini).toDateString()) - new Date(new Date().toDateString())) / 86400000);
    var t1 = "O grande dia se aproxima!", t2 = "Confirme sua presença 🦖";
    if (now >= fim) { t1 = "Que festa incrível!"; t2 = "Você aceitou nosso convite e fez o dia do Alberto inesquecível 💚"; }
    else if (dias <= 0) { t1 = "É hoje! 🎉"; t2 = "Te esperamos às 15h"; }
    else if (dias === 1) { t1 = "É amanhã!"; t2 = "Confirme sua presença 🦖"; }
    if ($("introCta").getAttribute("data-t") !== t1) {
      $("introCta").innerHTML = t1 + "<span>" + t2 + "</span>";
      $("introCta").setAttribute("data-t", t1);
      $("menuCta").textContent = t1 + (now >= fim || dias <= 0 ? " " + t2 : " 🦖");
    }
    $("countdown").innerHTML = html;
    if (!intro.hidden) $("introCountdown").innerHTML = htmlIntro;

    // mini contagem do presente surpresa 🎁
    var g1 = $("giftMini"), g2 = $("giftMini2");
    if (g1 || g2) {
      var gt;
      if (now >= ini) gt = "toque e deixe sua foto no mural 📸";
      else {
        var gs = Math.floor((ini - now) / 1000);
        var gd = Math.floor(gs / 86400), gh = Math.floor(gs % 86400 / 3600), gmin = Math.floor(gs % 3600 / 60);
        gt = "abre em " + (gd > 0 ? gd + (gd === 1 ? " dia e " : " dias e ") + gh + "h" : gh > 0 ? gh + "h " + pad(gmin) + "min" : gmin + "min " + pad(gs % 60) + "s") + " 🤫";
      }
      if (g1) g1.textContent = gt;
      if (g2) g2.textContent = gt;
    }
  }
  countdown();
  setInterval(countdown, 1000);

  // ---------- Vídeo / transições ----------
  function showMenu() {
    if (menuShown) return;
    menuShown = true;
    btnSkip.hidden = true;
    menu.hidden = false;
    document.querySelector(".stage").classList.add("menu-on");
    refreshRsvpButton();
    startMusic();
  }
  function finishVideo() {
    finalFrame.classList.add("show");
    showMenu();
  }
  function play(fromStart) {
    menuShown = false;
    menu.hidden = true;
    document.querySelector(".stage").classList.remove("menu-on");
    finalFrame.classList.remove("show");
    stopMusic(0.6);
    if (fromStart) video.currentTime = 0;
    video.muted = muted;
    btnSkip.hidden = false;
    btnSound.hidden = false;
    var p = video.play();
    if (p && p.catch) {
      p.catch(function () {
        video.muted = true;
        video.play().catch(finishVideo);
      });
    }
  }

  function openInvite() {
    if (opened) return;
    opened = true;
    initAudio();
    if (actx && actx.state === "suspended") actx.resume();
    // "Desbloqueia" o áudio da trilha dentro do toque (exigência do iPhone)
    if (music.paused) {
      var mp = music.play();
      if (mp && mp.then) mp.then(function () { if (!menuShown) music.pause(); }).catch(function () {});
    }
    intro.classList.add("out");
    setTimeout(function () { intro.hidden = true; }, 1300);
    setSoundIcon();
    play(true);
  }
  if ($("btnOpen")) $("btnOpen").addEventListener("click", openInvite);
  if ($("btnFilme")) $("btnFilme").addEventListener("click", function () { $("extras").hidden = true; openInvite(); });

  btnSkip.addEventListener("click", function () {
    video.pause();
    finishVideo();
  });
  btnSound.addEventListener("click", function () {
    // Na tela inicial, se a música ainda não começou, o primeiro toque liga o som
    if (!opened && music.paused && !muted) { introMusic(); return; }
    muted = !muted;
    video.muted = muted;
    setSoundIcon();
    if (!opened) {
      if (muted) stopMusic(0.4); else introMusic();
    } else if (menuShown) { if (muted) stopMusic(0.4); else startMusic(); }
  });
  $("btnReplay").addEventListener("click", function () { play(true); });

  video.addEventListener("timeupdate", function () {
    if (!menuShown && video.currentTime >= MENU_AT) showMenu();
  });
  video.addEventListener("ended", finishVideo);
  video.addEventListener("error", finishVideo);

  // ---------- RSVP ----------
  var modal = $("modal"), form = $("form"), done = $("done");
  var counts = { adultos: 1, criancas: 0 };
  var limits = { adultos: [1, C.maxAdultos || 10], criancas: [0, C.maxCriancas || 10] };

  function loadSaved() { try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; } }
  function save(d) { try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {} }

  function refreshRsvpButton() {
    var s = loadSaved(), b = $("btnRsvp");
    if (b) {
      $("rsvpLabel").textContent = s ? "Presença registrada · ver" : "Confirmar presença";
      b.classList.toggle("is-done", !!s);
    }
    var bi = $("btnRsvpIntro");
    if (bi) {
      $("rsvpIntroLabel").textContent = s ? "Presença registrada · ver" : "Confirmar presença";
      bi.classList.toggle("is-done", !!s);
    }
  }
  refreshRsvpButton();

  function renderCounts() {
    ["adultos", "criancas"].forEach(function (k) {
      $(k).textContent = counts[k];
      var st = document.querySelector('.stepper[data-target="' + k + '"]');
      st.querySelector('[data-d="-1"]').disabled = counts[k] <= limits[k][0];
      st.querySelector('[data-d="1"]').disabled = counts[k] >= limits[k][1];
    });
    var t = counts.adultos + counts.criancas;
    $("totalTxt").textContent = "Total: " + t + (t === 1 ? " pessoa" : " pessoas");
  }
  document.querySelectorAll(".stepper").forEach(function (st) {
    st.addEventListener("click", function (e) {
      var d = e.target.getAttribute && e.target.getAttribute("data-d");
      if (!d) return;
      var k = st.getAttribute("data-target");
      counts[k] = Math.min(limits[k][1], Math.max(limits[k][0], counts[k] + Number(d)));
      renderCounts();
    });
  });

  function presenca() { return form.presenca.value; }
  function syncPresenca() {
    var vai = presenca() === "Sim";
    $("contagem").hidden = !vai;
    $("totalTxt").hidden = !vai;
  }
  form.addEventListener("change", function (e) { if (e.target.name === "presenca") syncPresenca(); });

  // Máscara de telefone
  function maskFone(v) {
    var d = String(v).replace(/\D/g, "");
    if (d.length === 13 && d.indexOf("55") === 0) d = d.slice(2);
    d = d.slice(0, 11);
    var out = d;
    if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length > 7) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
    return out;
  }
  ["fFone", "vFone"].forEach(function (id) {
    $(id).addEventListener("input", function (e) { e.target.value = maskFone(e.target.value); });
  });

  // ---------- Modos do formulário: nova confirmação x alteração ----------
  var verify = $("verify");
  var editing = null; // { whatsapp } quando está alterando uma confirmação

  function showView(v) {
    form.hidden = v !== "form"; verify.hidden = v !== "verify"; done.hidden = v !== "done";
    $("modal").querySelector(".modal-box").scrollTop = 0;
  }
  function setMode(edit) {
    editing = edit;
    $("modalTitle").textContent = edit ? "Alterar confirmação" : "Confirmar presença";
    $("fFone").readOnly = !!edit;
    $("btnSend").textContent = edit ? "Salvar alteração" : "Enviar confirmação";
    $("btnGoEdit").hidden = !!edit;
    $("btnDupEdit").hidden = true;
    $("formErr").textContent = "";
  }
  function openNewForm() {
    setMode(null);
    showView("form"); renderCounts(); syncPresenca();
  }
  function openVerify(fone) {
    $("vFone").value = fone ? maskFone(fone) : "";
    $("vErr").textContent = "";
    showView("verify");
    if (fone && fone.length >= 10) buscar(fone);
    else setTimeout(function () { $("vFone").focus(); }, 50);
  }
  function fillForm(d) {
    $("fNome").value = d.nome || "";
    $("fFone").value = maskFone(d.whatsapp || "");
    (d.presenca === "Não" ? $("pNao") : $("pSim")).checked = true;
    counts.adultos = Math.max(1, Number(d.adultos) || 1);
    counts.criancas = Number(d.criancas) || 0;
    $("fMsg").value = d.mensagem || "";
    renderCounts(); syncPresenca();
  }

  $("btnGoEdit").addEventListener("click", function () { openVerify(""); });
  $("btnDupEdit").addEventListener("click", function () {
    openVerify($("fFone").value.replace(/\D/g, ""));
  });
  $("btnBackForm").addEventListener("click", function () {
    var s = loadSaved();
    if (s) showDone(s, false); else openNewForm();
  });
  $("btnEdit").addEventListener("click", function () {
    var s = loadSaved() || {};
    openVerify(s.whatsapp || "");
  });

  verify.addEventListener("submit", function (e) {
    e.preventDefault();
    var fone = $("vFone").value.replace(/\D/g, "");
    if (fone.length < 10) { $("vErr").textContent = "Digite o WhatsApp com DDD."; $("vFone").focus(); return; }
    buscar(fone);
  });
  function buscar(fone) {
    var err = $("vErr"); err.textContent = "";
    var btn = $("btnVerify");
    btn.disabled = true; btn.textContent = "Buscando…";
    var reset = function () { btn.disabled = false; btn.textContent = "Continuar"; };
    fetch(C.SCRIPT_URL, { method: "POST", body: JSON.stringify({ acao: "buscar", whatsapp: fone }) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        reset();
        if (!res.ok) {
          err.textContent = (res.error || "Não foi possível verificar.") +
            (res.restantes >= 0 && res.restantes < 3 ? " Restam " + res.restantes + " tentativa(s)." : "");
          return;
        }
        setMode({ whatsapp: res.dados.whatsapp });
        fillForm(res.dados);
        showView("form");
      })
      .catch(function () { reset(); err.textContent = "Sem conexão. Verifique a internet e tente de novo."; });
  }

  function openModal() {
    var s = loadSaved();
    modal.hidden = false;
    if (s) showDone(s, false); else openNewForm();
  }
  function closeModal() { modal.hidden = true; refreshRsvpButton(); }
  if ($("btnRsvp")) $("btnRsvp").addEventListener("click", openModal);
  if ($("btnRsvpIntro")) $("btnRsvpIntro").addEventListener("click", openModal);
  $("btnClose").addEventListener("click", closeModal);
  $("btnDoneOk").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  function showDone(d, fresh, note) {
    showView("done");
    var vai = d.presenca === "Sim";
    $("doneTitle").textContent = vai ? "Presença confirmada!" : "Resposta registrada";
    $("doneText").textContent = vai
      ? d.nome + ", esperamos " + (d.total === 1 ? "você" : "vocês (" + d.total + " pessoas)") + " no dia 19! 🎈"
      : "Obrigado por avisar, " + d.nome + ". Vamos sentir sua falta! 💚";
    $("doneNote").textContent = note || (fresh ? "" : "Este aparelho já enviou uma confirmação.");
    if (fresh && vai) confetti();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("formErr"); err.textContent = "";
    var nome = $("fNome").value.trim();
    var fone = $("fFone").value.replace(/\D/g, "");
    if (nome.length < 2) { err.textContent = "Digite seu nome."; $("fNome").focus(); return; }
    if (fone.length < 10) { err.textContent = "Digite um WhatsApp válido com DDD."; $("fFone").focus(); return; }

    var vai = presenca() === "Sim";
    var data = {
      nome: nome,
      whatsapp: fone,
      presenca: presenca(),
      adultos: vai ? counts.adultos : 0,
      criancas: vai ? counts.criancas : 0,
      mensagem: $("fMsg").value.trim()
    };
    data.total = data.adultos + data.criancas;
    var edit = editing;
    if (edit) { data.acao = "alterar"; data.whatsapp = edit.whatsapp; }

    var btn = $("btnSend");
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = edit ? "Salvando…" : "Enviando…";
    var reset = function () { btn.disabled = false; btn.textContent = label; };
    $("btnDupEdit").hidden = true;

    if (!C.SCRIPT_URL) {
      save(data); reset();
      showDone(data, true, "⚠️ Modo teste: configure a planilha em config.js para receber as respostas.");
      return;
    }

    fetch(C.SCRIPT_URL, { method: "POST", body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        reset();
        if (res.ok) {
          var rec = { nome: data.nome, whatsapp: data.whatsapp, presenca: data.presenca, adultos: data.adultos,
            criancas: data.criancas, mensagem: data.mensagem, total: data.total };
          save(rec); setMode(null);
          showDone(rec, !edit || rec.presenca === "Sim", edit ? "✔ Confirmação alterada com sucesso." : "");
        } else if (res.duplicate) {
          err.textContent = "Este WhatsApp já confirmou presença" + (res.nome ? " (" + res.nome + ")" : "") +
            ".";
          $("btnDupEdit").hidden = false;
        } else err.textContent = res.error || "Não foi possível enviar. Tente novamente.";
      })
      .catch(function () { reset(); err.textContent = "Sem conexão. Verifique a internet e tente de novo."; });
  });

  function confetti() {
    var box = $("confetti"), colors = ["#ff8a1f", "#7cc142", "#e5484d", "#3fa7ff", "#ffd23f", "#c86bff"];
    for (var i = 0; i < 80; i++) {
      var c = document.createElement("i");
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      c.style.animationDelay = Math.random() * 0.5 + "s";
      box.appendChild(c);
    }
    setTimeout(function () { box.innerHTML = ""; }, 4500);
  }

  // ---------- Extras (tela inicial) ----------
  var extras = $("extras");
  $("btnExtras").addEventListener("click", function () { extras.hidden = false; });
  $("btnExtrasClose").addEventListener("click", function () { extras.hidden = true; });
  extras.addEventListener("click", function (e) { if (e.target === extras) extras.hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") extras.hidden = true; });
})();
