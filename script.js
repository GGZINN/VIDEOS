/* ==========================================================================
   script.js — Site da Feira de Ciências
   --------------------------------------------------------------------------
   COMO EDITAR: mude apenas o objeto CONFIG logo abaixo.
   Tudo o que aparece na tela (textos, nomes e vídeos) sai dele.
   O restante do arquivo é o "motor" do site e não precisa ser alterado.
   ========================================================================== */

window.__siteOk = true; // avisa o index.html que o script carregou


/* ==========================================================================
   1. CONFIG — ÚNICO PONTO DE EDIÇÃO
   Tudo entre [colchetes] é PROVISÓRIO e deve ser trocado.
   ========================================================================== */
const CONFIG = {
  // Nome curto que aparece na barra superior e na aba do navegador
  marca: "Heróis da Energia",

  // Selo acima do título
  selo: "Feira de Ciências · 8º ano",

  // Título principal. Coloque *asteriscos* em volta das palavras que
  // devem ganhar o degradê animado. Ex.: "Energia que vem do *Sol*"
  // (frase tirada do vídeo 1: "nós somos os heróis da economia de energia elétrica")
  titulo: "Heróis da *economia de energia*",

  subtitulo: "Você já parou pra pensar como a energia elétrica faz parte da nossa vida? Assista aos vídeos e venha fazer parte dessa missão com a gente!",

  // Integrantes do grupo (pode ter 1, 2, 3 ou mais nomes)
  autores: ["[Integrante 1]", "[Integrante 2]", "[Integrante 3]"],
  escola: "Escola Municipal Afonso Pena · 8º ano",

  botaoHero: "Assistir aos vídeos",

  secaoVideos: {
    titulo: "A missão em 3 vídeos",
    descricao: "Toque no vídeo para assistir com som. Quando um termina, o próximo aparece logo abaixo.",
  },

  // ---------------------------------------------------------------------
  // VÍDEOS — cada vídeo pode vir de UM destes dois jeitos:
  //
  //  A) HOSPEDADO NO GITHUB (padrão): coloque os arquivos na pasta "videos"
  //     com os nomes abaixo. Enquanto o arquivo não existir, o cartão mostra
  //     "Vídeo X em breve".
  //       arquivo: caminho do .mp4   (ex.: "videos/video1.mp4")
  //       capa:    imagem de capa     (ex.: "videos/video1.jpg") — opcional
  //
  //  B) YOUTUBE: apague "arquivo" (ou deixe "") e cole o link em "youtube".
  //     Aceita youtube.com/watch?v=...  ·  youtu.be/...  ·  youtube.com/shorts/...
  //
  // Se os dois estiverem preenchidos, o "arquivo" tem prioridade.
  // "rotulo"  = nome curto que aparece na barra superior.
  // "formato" = "vertical" (gravado em pé no celular, 9:16)
  //             ou "horizontal" (gravado deitado, 16:9).
  // ---------------------------------------------------------------------
  videos: [
    {
      rotulo: "Vídeo 1",
      titulo: "Nós somos os heróis da energia",
      descricao: "Os alunos do 8º ano mostram como a energia elétrica faz parte da nossa vida, perguntam se estamos usando essa energia de forma correta e apresentam o projeto, que faz parte do programa PMA.",
      duracao: "0:38",
      formato: "vertical",
      arquivo: "videos/video1.mp4",
      capa: "videos/video1.jpg",
      youtube: "",
    },
    {
      rotulo: "Vídeo 2",
      titulo: "Energia no dia a dia",
      descricao: "Os alunos falam sobre o horário de pico, mostram aparelhos que usamos todos os dias e explicam o objetivo do projeto: ajudar você a economizar energia e usá-la com consciência.",
      duracao: "1:01",
      formato: "vertical",
      arquivo: "videos/video2.mp4",
      capa: "videos/video2.jpg",
      youtube: "",
    },
    {
      rotulo: "Vídeo 3",
      titulo: "Escolhas que economizam",
      descricao: "Dicas práticas para gastar menos energia em casa, como a escolha da lâmpada certa, e a apresentação dos autores do projeto.",
      duracao: "0:29",
      formato: "vertical",
      arquivo: "videos/video3.mp4",
      capa: "videos/video3.jpg",
      youtube: "",
    },
  ],

  sobre: {
    titulo: "Sobre o trabalho",
    texto: "[Parágrafo curto explicando o problema, a hipótese, o método e o principal resultado do trabalho.]",
  },

  rodape: "Escola Municipal Afonso Pena · Feira de Ciências",
};


/* ==========================================================================
   2. MOTOR DO SITE — não precisa editar daqui para baixo
   ========================================================================== */
(() => {
  "use strict";

  /* ---------- Utilitários ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibrar = (ms = 8) => { if (navigator.vibrate) navigator.vibrate(ms); }; // só Android
  const ehVertical = (video) => video.formato === "vertical";
  // true só quando o site é aberto no próprio computador (localhost ou arquivo):
  // mostra dicas técnicas nos espaços reservados, que o público não vê.
  const modoEdicao = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const semAsteriscos = (t) => String(t || "").replace(/\*/g, "");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONES = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" fill="currentColor"/></svg>',
    anterior: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    proximo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    topo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  /* ---------- Lê o ID do YouTube a partir de um link ou ID ---------- */
  const idValido = (id) => (/^[\w-]{11}$/.test(id || "") ? id : null);

  function extrairIdYoutube(valor) {
    const texto = String(valor || "").trim();
    if (idValido(texto)) return texto;
    try {
      const url = new URL(/^https?:\/\//.test(texto) ? texto : "https://" + texto);
      const host = url.hostname.replace(/^(www|m)\./, "");
      if (host === "youtu.be") return idValido(url.pathname.slice(1, 12));
      if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
        const v = url.searchParams.get("v");
        if (v) return idValido(v);
        const m = url.pathname.match(/\/(shorts|embed|live|v)\/([\w-]{11})/);
        if (m) return m[2];
      }
    } catch (_) { /* texto não é um link: segue como placeholder */ }
    return null;
  }

  /* ---------- Vídeos já assistidos (salvo no próprio celular) ---------- */
  const CHAVE = "feira-ciencias-assistidos";
  const assistidos = new Set((() => {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (_) { return []; }
  })());
  const salvarAssistidos = () => {
    try { localStorage.setItem(CHAVE, JSON.stringify([...assistidos])); } catch (_) {}
  };

  /* ---------- Aviso flutuante ---------- */
  let timerToast;
  function toast(msg, ms = 2800) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-shown");
    clearTimeout(timerToast);
    timerToast = setTimeout(() => el.classList.remove("is-shown"), ms);
  }


  /* ==========================================================================
     3. MONTAGEM DA PÁGINA A PARTIR DO CONFIG
     ========================================================================== */

  // Preenche todo elemento com data-text="caminho.no.config"
  function preencherTextos() {
    document.title = `${semAsteriscos(CONFIG.marca)} · ${CONFIG.selo}`;
    $$("[data-text]").forEach((el) => {
      const valor = el.dataset.text.split(".").reduce((o, k) => (o ? o[k] : undefined), CONFIG);
      if (typeof valor === "string") el.textContent = semAsteriscos(valor);
    });
    const n = CONFIG.videos.length;
    $("#heroCount").textContent = `${n} ${n === 1 ? "vídeo" : "vídeos"} · toque para assistir`;
  }

  // Título: cada palavra vira um <span> animado; *palavras* ganham degradê
  function montarTitulo() {
    const h1 = $("#heroTitle");
    h1.textContent = "";
    h1.setAttribute("aria-label", semAsteriscos(CONFIG.titulo));
    let i = 0;
    CONFIG.titulo.split("*").forEach((trecho, idx) => {
      const destaque = idx % 2 === 1;
      trecho.split(/\s+/).filter(Boolean).forEach((palavra) => {
        const span = document.createElement("span");
        span.className = destaque ? "word gradient-text" : "word";
        span.style.setProperty("--i", i++);
        span.setAttribute("aria-hidden", "true");
        span.textContent = palavra;
        h1.append(span, " ");
      });
    });
  }

  // Autores: "bolinhas" com iniciais + nomes
  const iniciais = (nome) => {
    const p = nome.replace(/[^\p{L}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
    if (!p.length) return "?";
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
  };
  const juntarNomes = (l) => (l.length <= 1 ? l.join("") : `${l.slice(0, -1).join(", ")} e ${l[l.length - 1]}`);

  function montarAutores() {
    const autores = (CONFIG.autores || []).filter(Boolean);
    const box = $("#heroAuthors");
    if (autores.length) {
      const avatares = document.createElement("div");
      avatares.className = "avatars";
      avatares.setAttribute("aria-hidden", "true");
      autores.slice(0, 4).forEach((nome) => {
        const s = document.createElement("span");
        s.className = "avatar";
        s.textContent = iniciais(nome);
        avatares.append(s);
      });
      const texto = document.createElement("p");
      texto.className = "hero__names";
      const forte = document.createElement("strong");
      forte.textContent = juntarNomes(autores);
      texto.append(forte);
      if (CONFIG.escola) {
        // Cada parte separada por "·" fica inteira na mesma linha (evita "8º ano" sozinho)
        const linha = document.createElement("span");
        CONFIG.escola.split("·").map((t) => t.trim()).filter(Boolean).forEach((parte, k) => {
          if (k) linha.append(" · ");
          const s = document.createElement("span");
          s.className = "nowrap";
          s.textContent = parte;
          linha.append(s);
        });
        texto.append(document.createElement("br"), linha);
      }
      box.replaceChildren(avatares, texto);
    }
    $("#aboutPeople").replaceChildren(...autores.map((nome) => {
      const s = document.createElement("span");
      s.className = "chip chip--soft";
      s.textContent = nome;
      return s;
    }));
  }

  // Cartões de vídeo + itens do controle segmentado
  function montarVideos() {
    const lista = $("#videoList");
    const nav = $("#segmented");
    const total = CONFIG.videos.length;
    const dois = (n) => String(n).padStart(2, "0");

    lista.replaceChildren();
    nav.style.setProperty("--n", total);
    nav.innerHTML = '<span class="segmented__thumb" aria-hidden="true"></span>';

    CONFIG.videos.forEach((video, i) => {
      const n = i + 1;
      definirFonte(video);

      const anterior = i > 0
        ? `<a class="btn btn--ghost btn--small" href="#video-${n - 1}">${ICONES.anterior}Anterior</a>`
        : `<a class="btn btn--ghost btn--small" href="#inicio">${ICONES.topo}Início</a>`;
      const proximo = i < total - 1
        ? `<a class="btn btn--ghost btn--small" href="#video-${n + 1}">Próximo${ICONES.proximo}</a>`
        : `<a class="btn btn--ghost btn--small" href="#sobre">Sobre${ICONES.proximo}</a>`;

      const card = document.createElement("article");
      card.className = "video-card glass reveal" + (ehVertical(video) ? " video-card--vertical" : "");
      card.id = `video-${n}`;
      card.setAttribute("aria-labelledby", `video-${n}-titulo`);
      card.innerHTML = `
        <div class="video-card__top">
          <span class="badge">${dois(n)}<span class="badge__total">/${dois(total)}</span></span>
          <span class="video-card__meta">
            <span class="seen">${ICONES.check}Visto</span>
            <span class="chip chip--soft">${esc(video.duracao)}</span>
          </span>
        </div>
        <div class="player"></div>
        <h3 class="video-card__title" id="video-${n}-titulo">${esc(semAsteriscos(video.titulo))}</h3>
        <p class="video-card__desc">${esc(video.descricao)}</p>
        <div class="video-card__nav">${anterior}${proximo}</div>`;
      lista.append(card);
      montarPlayer(i);

      const item = document.createElement("a");
      item.className = "segmented__item";
      item.href = `#video-${n}`;
      item.textContent = video.rotulo || `Vídeo ${n}`;
      item.addEventListener("click", () => vibrar());
      nav.append(item);
    });
  }


  /* ==========================================================================
     4. PLAYER COM CARREGAMENTO SOB DEMANDA
     Antes do toque aparece só a capa (leve). O vídeo — arquivo .mp4 do
     GitHub ou iframe do YouTube — só começa a baixar quando a pessoa toca.
     Ideal para internet fraca e para não gastar o plano de dados do visitante.
     ========================================================================== */
  let tocandoAgora = null;

  // Decide de onde vem cada vídeo: "arquivo" (GitHub) tem prioridade sobre "youtube"
  function definirFonte(video) {
    const arquivo = String(video.arquivo || "").trim();
    const idYoutube = extrairIdYoutube(video.youtube);
    if (arquivo) {
      video._tipo = "arquivo";
      video._chave = arquivo;
    } else if (idYoutube) {
      video._tipo = "youtube";
      video._chave = idYoutube;
    } else {
      video._tipo = null;
      video._chave = null;
    }
  }

  // Confere se os .mp4 já foram enviados. Se o arquivo ainda não existe (erro 404),
  // o cartão volta a mostrar "Vídeo X em breve". Sem internet, não esconde nada.
  function conferirArquivos() {
    CONFIG.videos.forEach((video, i) => {
      if (video._tipo !== "arquivo" || location.protocol === "file:") return;
      fetch(video.arquivo, { method: "HEAD", cache: "no-store" })
        .then((r) => {
          if (r.status === 404) {
            // Arquivo ausente: usa o YouTube como reserva, se houver link
            const reserva = extrairIdYoutube(video.youtube);
            video._tipo = reserva ? "youtube" : null;
            video._chave = reserva;
            if (tocandoAgora !== i) montarPlayer(i);
            atualizarProgresso();
          }
        })
        .catch(() => { /* sem conexão: mantém o player como está */ });
    });
  }

  function montarPlayer(i) {
    const video = CONFIG.videos[i];
    const player = $(`#video-${i + 1} .player`);
    player.className = ehVertical(video) ? "player player--vertical" : "player";

    if (!video._tipo) {
      // Vídeo ainda não enviado / link não colado → espaço reservado
      player.classList.add("player--placeholder");
      player.innerHTML = `
        <div class="placeholder">
          <span class="placeholder__icon">${ICONES.play}</span>
          <strong>Vídeo ${i + 1} em breve</strong>
          <small>${modoEdicao
            ? `Envie <code>videos/video${i + 1}.mp4</code> ou cole um link em <code>CONFIG.videos[${i}]</code>`
            : "Estamos finalizando este vídeo. Volte daqui a pouco!"}</small>
        </div>`;
      return;
    }

    const capa = video._tipo === "youtube"
      ? `https://i.ytimg.com/vi/${video._chave}/hqdefault.jpg`
      : String(video.capa || "").trim();

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "player__facade";
    botao.setAttribute("aria-label", `Reproduzir vídeo ${i + 1}: ${semAsteriscos(video.titulo)}`);
    botao.innerHTML = `
      ${capa ? `<img src="${esc(capa)}" alt="" loading="lazy" decoding="async" width="1280" height="720">` : ""}
      <span class="player__shade"></span>
      <span class="play-btn">${ICONES.play}</span>
      <span class="player__hint">Toque para assistir com som</span>`;
    // Sem capa (ou capa não enviada): fica o fundo em degradê
    const img = $("img", botao);
    if (img) img.addEventListener("error", () => img.remove(), { once: true });
    botao.addEventListener("click", () => tocar(i));
    player.replaceChildren(botao);
  }

  function tocar(i) {
    const video = CONFIG.videos[i];
    // Para o vídeo anterior (volta a mostrar a capa)
    if (tocandoAgora !== null && tocandoAgora !== i) montarPlayer(tocandoAgora);
    tocandoAgora = i;

    if (!navigator.onLine) toast("Sem internet no momento: o vídeo pode demorar a carregar.", 4000);

    const player = $(`#video-${i + 1} .player`);
    player.classList.add("is-loading");
    player.innerHTML = '<span class="spinner" aria-hidden="true"></span>';

    const midia = video._tipo === "arquivo" ? criarVideoHospedado(i, player) : criarIframeYoutube(i, player);
    player.append(midia);
    midia.focus({ preventScroll: true });

    vibrar(12);
    marcarAssistido(i);
  }

  // Vídeo .mp4 hospedado no GitHub, com o player nativo do celular
  function criarVideoHospedado(i, player) {
    const video = CONFIG.videos[i];
    const el = document.createElement("video");
    el.src = video.arquivo;
    if (video.capa) el.poster = video.capa;
    el.controls = true;
    el.playsInline = true;           // no iPhone, toca dentro da página
    el.preload = "auto";
    el.setAttribute("playsinline", "");
    el.setAttribute("aria-label", `Vídeo ${i + 1}: ${semAsteriscos(video.titulo)}`);

    const pronto = () => player.classList.remove("is-loading");
    el.addEventListener("loadeddata", pronto, { once: true });
    el.addEventListener("playing", pronto, { once: true });

    el.addEventListener("error", () => {
      player.classList.remove("is-loading");
      toast("Não foi possível carregar o vídeo. Verifique a internet e tente de novo.", 4000);
      tocandoAgora = null;
      montarPlayer(i);
    }, { once: true });

    // Ao terminar, rola suavemente até o próximo vídeo
    el.addEventListener("ended", () => {
      const proximo = document.getElementById(`video-${i + 2}`);
      if (proximo) {
        toast("Próximo vídeo ↓");
        proximo.scrollIntoView({ behavior: movimentoReduzido ? "auto" : "smooth", block: "start" });
      }
    });

    // Autoplay após o toque (permitido pois foi ação do usuário)
    const tentativa = el.play();
    if (tentativa && tentativa.catch) tentativa.catch(() => pronto());
    return el;
  }

  // Vídeo do YouTube via iframe (modo de privacidade aprimorada)
  function criarIframeYoutube(i, player) {
    const video = CONFIG.videos[i];
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${video._chave}?autoplay=1&playsinline=1&rel=0`;
    iframe.title = `Vídeo ${i + 1}: ${semAsteriscos(video.titulo)}`;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.addEventListener("load", () => player.classList.remove("is-loading"), { once: true });
    return iframe;
  }

  function marcarAssistido(i) {
    const chave = CONFIG.videos[i]._chave;
    if (!chave || assistidos.has(chave)) return;
    assistidos.add(chave);
    salvarAssistidos();
    atualizarProgresso(true);
  }

  function atualizarProgresso(acabouDeVer = false) {
    const itens = $$(".segmented__item");
    let vistos = 0;
    CONFIG.videos.forEach((v, i) => {
      const visto = !!v._chave && assistidos.has(v._chave);
      if (visto) vistos++;
      $(`#video-${i + 1}`).classList.toggle("is-watched", visto);
      if (itens[i]) itens[i].classList.toggle("is-watched", visto);
    });
    const total = CONFIG.videos.length;
    const pct = total ? Math.round((vistos / total) * 100) : 0;
    $("#progressText").textContent = `${vistos} de ${total}`;
    $("#progressBar").style.width = `${pct}%`;
    $("#progress").setAttribute("aria-valuenow", pct);
    if (acabouDeVer && total && vistos === total) {
      setTimeout(() => toast("Você viu todos os vídeos! Obrigado pela visita 🎉", 4000), 600);
    }
  }


  /* ==========================================================================
     5. EFEITOS DE ROLAGEM
     ========================================================================== */

  // Elementos .reveal aparecem suavemente ao entrar na tela
  function observarRevelacao() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-visible")); return; }
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }

  // Destaca no controle segmentado o vídeo que está no meio da tela
  function observarVideoAtivo() {
    if (!("IntersectionObserver" in window)) return;
    const nav = $("#segmented");
    const itens = $$(".segmented__item", nav);
    const marcar = (idx) => {
      nav.classList.toggle("has-active", idx >= 0);
      if (idx >= 0) nav.style.setProperty("--i", idx);
      itens.forEach((it, k) => {
        it.classList.toggle("is-active", k === idx);
        if (k === idx) it.setAttribute("aria-current", "true"); else it.removeAttribute("aria-current");
      });
    };
    // Observa a faixa do meio da tela: o vídeo que estiver ali fica marcado.
    // Ao chegar no "Sobre" ou voltar ao topo, nenhum fica marcado.
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        marcar(e.target.classList.contains("video-card") ? Number(e.target.id.split("-")[1]) - 1 : -1);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$(".video-card").forEach((c) => io.observe(c));
    [$("#inicio"), $("#sobre")].forEach((el) => el && io.observe(el));
  }

  // Barra superior aparece quando o título grande sai da tela (como no iOS)
  // e a animação de partículas pausa quando o hero não está visível.
  function observarHero(particulas) {
    const topbar = $("#topbar");
    topbar.inert = true;
    if (!("IntersectionObserver" in window)) return;

    new IntersectionObserver(([e]) => {
      const mostrar = !e.isIntersecting && e.boundingClientRect.top < 0;
      topbar.classList.toggle("is-shown", mostrar);
      topbar.inert = !mostrar;
    }).observe($("#heroTitle"));

    let heroVisivel = true;
    new IntersectionObserver(([e]) => {
      heroVisivel = e.isIntersecting;
      heroVisivel ? particulas.iniciar() : particulas.parar();
    }).observe($(".hero"));

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) particulas.parar();
      else if (heroVisivel) particulas.iniciar();
    });
  }

  // Parallax: orbs do fundo e conteúdo do hero se movem em velocidades diferentes
  function iniciarParallax() {
    if (movimentoReduzido) return;
    const orbs = $$("[data-depth]");
    const hero = $(".hero__inner");
    const canvas = $("#particles");
    let agendado = false;

    const atualizar = () => {
      agendado = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      orbs.forEach((o) => {
        o.style.transform = `translate3d(0, ${(-y * parseFloat(o.dataset.depth)).toFixed(1)}px, 0)`;
      });
      if (y <= vh * 1.2) {
        const p = Math.min(y / vh, 1);
        hero.style.transform = `translate3d(0, ${(y * 0.35).toFixed(1)}px, 0) scale(${(1 - p * 0.06).toFixed(3)})`;
        hero.style.opacity = Math.max(0, 1 - p * 1.25).toFixed(3);
        canvas.style.opacity = Math.max(0.15, 1 - p).toFixed(3);
      }
    };
    window.addEventListener("scroll", () => {
      if (!agendado) { agendado = true; requestAnimationFrame(atualizar); }
    }, { passive: true });
    atualizar();
  }

  // Brilho que acompanha o dedo/mouse nos cartões
  function iniciarBrilho() {
    $$(".video-card, .about").forEach((card) => {
      const posicionar = (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      };
      card.addEventListener("pointermove", posicionar, { passive: true });
      card.addEventListener("pointerdown", (e) => { posicionar(e); card.classList.add("is-touched"); }, { passive: true });
      const soltar = () => setTimeout(() => card.classList.remove("is-touched"), 450);
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => card.addEventListener(ev, soltar, { passive: true }));
    });
  }


  /* ==========================================================================
     6. PARTÍCULAS ("moléculas" conectadas) — leve e pausável
     ========================================================================== */
  function criarParticulas() {
    const canvas = $("#particles");
    const ctx = canvas.getContext && canvas.getContext("2d");
    const nada = { iniciar() {}, parar() {} };
    if (!ctx) return nada;

    const cor = getComputedStyle(document.documentElement).getPropertyValue("--particle").trim() || "#6fa2ff";
    let w = 0, h = 0, pts = [], raf = null;

    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const novaLargura = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = novaLargura * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Só recria os pontos se a largura mudar (evita "pulos" quando a barra do navegador some)
      if (novaLargura !== w) {
        w = novaLargura;
        const qtd = Math.round(Math.min(60, Math.max(22, (w * h) / 16000)));
        pts = Array.from({ length: qtd }, () => ({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
          r: Math.random() * 1.6 + 0.7,
        }));
      }
    }

    function desenhar(mover) {
      ctx.clearRect(0, 0, w, h);
      const distMax = 115;
      ctx.strokeStyle = cor;
      ctx.fillStyle = cor;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        if (mover) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
        }
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < distMax) {
            ctx.globalAlpha = (1 - d / distMax) * 0.3;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.globalAlpha = 0.75;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const loop = () => { desenhar(true); raf = requestAnimationFrame(loop); };

    redimensionar();
    let timerResize;
    window.addEventListener("resize", () => {
      clearTimeout(timerResize);
      timerResize = setTimeout(() => { redimensionar(); if (!raf) desenhar(false); }, 150);
    });

    if (movimentoReduzido) { desenhar(false); return nada; } // imagem estática

    return {
      iniciar() { if (!raf) raf = requestAnimationFrame(loop); },
      parar() { if (raf) { cancelAnimationFrame(raf); raf = null; } },
    };
  }


  /* ==========================================================================
     7. COMPARTILHAR E CONEXÃO
     ========================================================================== */
  function configurarCompartilhar() {
    $("#shareBtn").addEventListener("click", async () => {
      vibrar();
      const dados = { title: document.title, text: semAsteriscos(CONFIG.subtitulo), url: location.href.split("#")[0] };
      try {
        if (navigator.share) { await navigator.share(dados); return; }
        await navigator.clipboard.writeText(dados.url);
        toast("Link copiado!");
      } catch (e) {
        if (e && e.name !== "AbortError") toast("Não foi possível compartilhar agora.");
      }
    });
  }

  function monitorarConexao() {
    window.addEventListener("offline", () => toast("Você está sem internet. Os vídeos voltam quando a conexão voltar.", 4000));
    window.addEventListener("online", () => toast("Conexão restabelecida ✓"));
    if (!navigator.onLine) toast("Sem internet no momento.", 4000);
  }


  /* ==========================================================================
     8. INICIALIZAÇÃO
     ========================================================================== */
  function iniciar() {
    preencherTextos();
    montarTitulo();
    montarAutores();
    montarVideos();
    atualizarProgresso();

    const particulas = criarParticulas();
    observarRevelacao();
    observarVideoAtivo();
    observarHero(particulas);
    iniciarParallax();
    iniciarBrilho();
    configurarCompartilhar();
    monitorarConexao();
    conferirArquivos();

    // Libera as animações de entrada do hero
    document.documentElement.classList.add("is-ready");

    // Links diretos (ex.: site/#video-2) funcionam mesmo com cartões criados via JS
    const alvo = location.hash && document.getElementById(location.hash.slice(1));
    if (alvo) alvo.scrollIntoView({ block: "start" });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
