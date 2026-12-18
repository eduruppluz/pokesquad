/* ===========================================================
   PokéSquad — Montador de times Pokémon
   Dados: PokéAPI | Treinadores: sprites do Pokémon Showdown
   =========================================================== */

const API = "https://pokeapi.co/api/v2";
// CDN principal (jsDelivr) + reserva (GitHub raw)
const SPR = "https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon";
const SPR_ALT = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
// "local:nome" = sprite guardado no próprio site (assets/trainers-local.js)
const TRAINER_URL = (n) => n.startsWith("local:")
  ? (typeof LOCAL_TRAINERS !== "undefined" && LOCAL_TRAINERS[n.slice(6)]) || ""
  : `https://play.pokemonshowdown.com/sprites/trainers/${n}.png`;
const STORAGE = "pokesquad.v1";

const img = {
  art: (id, shiny, base = SPR) => `${base}/other/official-artwork/${shiny ? "shiny/" : ""}${id}.png`,
  mini: (id, shiny, base = SPR) => `${base}/${shiny ? "shiny/" : ""}${id}.png`,
};
// se uma imagem falhar, tenta a próxima da lista
function imgFallback(el) {
  const list = (el.dataset.fb || "").split("|").filter(Boolean);
  if (!list.length) { el.onerror = null; el.style.opacity = ".15"; return; }
  el.src = list.shift();
  el.dataset.fb = list.join("|");
}

const GENS = [
  { g: 1, region: "Kanto", from: 1, to: 151 },
  { g: 2, region: "Johto", from: 152, to: 251 },
  { g: 3, region: "Hoenn", from: 252, to: 386 },
  { g: 4, region: "Sinnoh", from: 387, to: 493 },
  { g: 5, region: "Unova", from: 494, to: 649 },
  { g: 6, region: "Kalos", from: 650, to: 721 },
  { g: 7, region: "Alola", from: 722, to: 809 },
  { g: 8, region: "Galar", from: 810, to: 905 },
  { g: 9, region: "Paldea", from: 906, to: 1025 },
];

const TYPE_COLORS = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C", grass: "#7AC74C",
  ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1", ground: "#E2BF65", flying: "#A98FF3",
  psychic: "#F95587", bug: "#A6B91A", rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC",
  dark: "#705746", steel: "#B7B7CE", fairy: "#D685AD",
};
const TYPE_PT = {
  normal: "Normal", fire: "Fogo", water: "Água", electric: "Elétrico", grass: "Planta", ice: "Gelo",
  fighting: "Lutador", poison: "Veneno", ground: "Terra", flying: "Voador", psychic: "Psíquico",
  bug: "Inseto", rock: "Pedra", ghost: "Fantasma", dragon: "Dragão", dark: "Sombrio", steel: "Aço", fairy: "Fada",
};

/* ---------- Treinadores (nome do arquivo no Showdown : nome exibido) ----------
   Pra adicionar: inclua "arquivo:Nome" na categoria. Lista de sprites:
   https://play.pokemonshowdown.com/sprites/trainers/ */
const TRAINER_GROUPS = [
  ["Anime", "@ash-hd-0:Ash HD — Kanto,@ash-hd-1:Ash HD — Ilhas Laranja / Johto,@ash-hd-2:Ash HD — Hoenn,@ash-hd-3:Ash HD — Sinnoh,@ash-hd-4:Ash HD — Unova,@ash-hd-5:Ash HD — Kalos,@ash-hd-6:Ash HD — Alola,@ash-hd-7:Ash HD — Jornadas,@serena-a:Serena (anime),@red-origins:Red (Origins),@brendan-a:Brendan (anime),@serena-a2:Serena (Showcase),@barry-a:Barry (anime),@unk-6:Treinador ? (jaqueta vermelha),@bianca-a:Bianca (anime),@korrina-a:Korrina (anime),@shauna-a:Shauna (anime),@tierno-a:Tierno (anime),@trevor-a:Trevor (anime),@cilan-a:Cilan (anime),@lana-a:Lana (anime),@kiawe-a:Kiawe (anime),@lillie-a:Lillie (anime),@hau-a:Hau (anime),@mallow-a:Mallow (anime),@sophocles-a:Sophocles (anime),@silver-a:Silver (anime),@wally-a:Wally (anime),@trip-a:Trip (anime),@gladion-a:Gladion (anime),@sawyer-a:Sawyer (anime),@unk-26:Treinadora ? (luvas),ash:Ash (Kanto),ash-johto:Ash (Johto),ash-hoenn:Ash (Hoenn),ash-sinnoh:Ash (Sinnoh),ash-unova:Ash (Unova),ash-kalos:Ash (Kalos),ash-alola:Ash (Alola),ash-capbreaker:Ash (Jornadas),ash-capbackward:Ash (boné pra trás),ash-orange:Ash (Ilhas Laranja),ash-battlefrontier:Ash (Batalha da Fronteira),ash-masters:Ash (Masters),ash-journeys:Ash (Jornadas 2),ash-paldea:Ash (Paldea),ash-champion:Ash (Campeão Mundial),ash-kid:Ash (criança),misty:Misty,brock:Brock,@ritchie:Ritchie,@paul:Paul,@alain:Alain,@mondo:Mondo,tobias:Tobias,tracey:Tracey,max:Max,trip:Trip,sawyer:Sawyer,jessie:Jessie,james:James,serena-anime:Serena (anime),clemont:Clemont,bonnie:Bonnie,iris-anime:Iris (anime),cilan:Cilan,goh:Goh,chloe:Chloe,liko:Liko,roy:Roy,friede:Friede,nurse:Enfermeira Joy,officerjenny:Oficial Jenny"],
  ["Protagonistas", "red:Red,leaf:Leaf,@leaf-frlg:Leaf (FireRed/LeafGreen),ethan:Ethan,lyra:Lyra,kris:Kris,brendan:Brendan,may:May,lucas:Lucas,dawn:Dawn,hilbert:Hilbert,hilda:Hilda,nate:Nate,rosa:Rosa,calem:Calem,serena:Serena,elio:Elio,selene:Selene,victor:Victor,gloria:Gloria,florian:Florian,juliana:Juliana,rei:Rei,akari:Akari"],
  ["Rivais", "blue:Blue / Gary,silver:Silver,wally:Wally,barry:Barry,cheren:Cheren,bianca:Bianca,hugh:Hugh,shauna:Shauna,tierno:Tierno,trevor:Trevor,hau:Hau,gladion:Gladion,lillie:Lillie,hop:Hop,bede:Bede,marnie:Marnie,nemona:Nemona,arven:Arven,penny:Penny,kieran:Kieran,carmine:Carmine"],
  ["Líderes", "brock:Brock,misty:Misty,ltsurge:Lt. Surge,erika:Erika,koga:Koga,janine:Janine,sabrina:Sabrina,blaine:Blaine,giovanni:Giovanni,falkner:Falkner,bugsy:Bugsy,whitney:Whitney,morty:Morty,chuck:Chuck,jasmine:Jasmine,pryce:Pryce,clair:Clair,roxanne:Roxanne,brawly:Brawly,wattson:Wattson,flannery:Flannery,norman:Norman,winona:Winona,tate:Tate,liza:Liza,juan:Juan,roark:Roark,gardenia:Gardenia,maylene:Maylene,crasherwake:Crasher Wake,fantina:Fantina,byron:Byron,candice:Candice,volkner:Volkner,cilan:Cilan,chili:Chili,cress:Cress,lenora:Lenora,burgh:Burgh,elesa:Elesa,clay:Clay,skyla:Skyla,brycen:Brycen,drayden:Drayden,roxie:Roxie,marlon:Marlon,viola:Viola,grant:Grant,korrina:Korrina,ramos:Ramos,clemont:Clemont,valerie:Valerie,olympia:Olympia,wulfric:Wulfric,hala:Hala (Kahuna),olivia:Olivia (Kahuna),nanu:Nanu (Kahuna),hapu:Hapu (Kahuna),milo:Milo,nessa:Nessa,kabu:Kabu,bea:Bea,allister:Allister,opal:Opal,gordie:Gordie,melony:Melony,piers:Piers,raihan:Raihan,katy:Katy,brassius:Brassius,iono:Iono,kofu:Kofu,larry:Larry,ryme:Ryme,tulip:Tulip,grusha:Grusha"],
  ["Elite 4", "lorelei:Lorelei,bruno:Bruno,agatha:Agatha,lance:Lance,will:Will,koga:Koga,karen:Karen,sidney:Sidney,phoebe:Phoebe,glacia:Glacia,drake:Drake,aaron:Aaron,bertha:Bertha,flint:Flint,lucian:Lucian,shauntal:Shauntal,marshal:Marshal,grimsley:Grimsley,caitlin:Caitlin,malva:Malva,siebold:Siebold,wikstrom:Wikstrom,drasna:Drasna,molayne:Molayne,acerola:Acerola,kahili:Kahili,rika:Rika,poppy:Poppy,hassel:Hassel,crispin:Crispin,amarys:Amarys,lacey:Lacey,drayton:Drayton"],
  ["Campeões", "blue:Blue (Campeão),lance:Lance,red:Red,steven:Steven,wallace:Wallace,cynthia:Cynthia,alder:Alder,iris:Iris,diantha:Diantha,kukui:Kukui,leon:Leon,geeta:Geeta,nemona:Nemona,kieran:Kieran"],
  ["Vilões", "giovanni:Giovanni,archer:Archer,ariana:Ariana,proton:Proton,petrel:Petrel,rocketgrunt:Recruta Rocket,rocketgruntf:Recruta Rocket (F),maxie:Maxie,tabitha:Tabitha,courtney:Courtney,magmagrunt:Recruta Magma,magmagruntf:Recruta Magma (F),archie:Archie,matt:Matt,shelly:Shelly,aquagrunt:Recruta Aqua,aquagruntf:Recruta Aqua (F),cyrus:Cyrus,mars:Mars,jupiter:Jupiter,saturn:Saturn,charon:Charon,galacticgrunt:Recruta Galáctico,galacticgruntf:Recruta Galáctico (F),ghetsis:Ghetsis,n:N,colress:Colress,zinzolin:Zinzolin,plasmagrunt:Recruta Plasma,plasmagruntf:Recruta Plasma (F),lysandre:Lysandre,aliana:Aliana,celosia:Celosia,xerosic:Xerosic,flaregrunt:Recruta Flare,flaregruntf:Recruta Flare (F),lusamine:Lusamine,guzma:Guzma,plumeria:Plumeria,faba:Faba,skullgrunt:Recruta Skull,skullgruntf:Recruta Skull (F),rose:Rose,oleana:Oleana,yellgrunt:Recruta Yell,yellgruntf:Recruta Yell (F),volo:Volo,starmobile:Equipe Star"],
  ["Outros", "oak:Prof. Carvalho,elm:Prof. Elm,birch:Prof. Birch,rowan:Prof. Rowan,juniper:Prof. Juniper,sycamore:Prof. Sycamore,kukui:Prof. Kukui,magnolia:Prof. Magnolia,sada:Prof. Sada,turo:Prof. Turo,mom:Mãe,bill:Bill,mrfuji:Sr. Fuji,looker:Looker,anabel:Anabel,palmer:Palmer,cyrus:Cyrus,emmet:Emmet,ingo:Ingo,sophocles:Sophocles,mallow:Mallow,lana:Lana,kiawe:Kiawe,mina:Mina,ilima:Ilima,sonia:Sonia,mustard:Mustard,peony:Peony,clavell:Clavell,jacq:Jacq,dendra:Dendra,dexio:Dexio,sina:Sina,zinnia:Zinnia,lusamine:Lusamine,cynthia:Cynthia"],
];
const TRAINERS = TRAINER_GROUPS.flatMap(([src, list]) =>
  list.split(",").map((x) => {
    const [file, label] = x.split(":");
    return { file: file.startsWith("@") ? "local:" + file.slice(1) : file, label, src };
  })
);

/* ---------- Times famosos (pokémon por nº da Pokédex) ---------- */
const PRESETS = [
  { name: "Ash — Kanto", trainer: "ash", label: "Ash (Kanto)", src: "Anime", mons: [25, 12, 18, 1, 6, 7] },
  { name: "Ash — Kalos", trainer: "ash-kalos", label: "Ash (Kalos)", src: "Anime", mons: [25, 658, 663, 701, 706, 715], alts: { 658: 10117 } },
  { name: "Ash — Alola", trainer: "ash-alola", label: "Ash (Alola)", src: "Anime", mons: [25, 722, 745, 726, 809, 804] },
  { name: "Misty", trainer: "misty", label: "Misty", src: "Anime", mons: [120, 121, 54, 118, 116, 175] },
  { name: "Brock", trainer: "brock", label: "Brock", src: "Anime", mons: [74, 95, 37, 41, 208, 453] },
  { name: "Gary Carvalho", trainer: "blue", label: "Blue / Gary", src: "Anime", mons: [9, 34, 59, 212, 197, 466] },
  { name: "Red — Monte Prateado", trainer: "red", label: "Red", src: "Campeões", mons: [25, 196, 143, 3, 6, 9] },
  { name: "Blue — Campeão de Kanto", trainer: "blue", label: "Blue / Gary", src: "Campeões", mons: [18, 65, 112, 130, 59, 3] },
  { name: "Lance — Campeão de Johto", trainer: "lance", label: "Lance", src: "Campeões", mons: [130, 149, 149, 149, 142, 6] },
  { name: "Steven — Campeão de Hoenn", trainer: "steven", label: "Steven", src: "Campeões", mons: [227, 344, 306, 346, 348, 376] },
  { name: "Cynthia — Campeã de Sinnoh", trainer: "cynthia", label: "Cynthia", src: "Campeões", mons: [442, 407, 423, 448, 350, 445] },
  { name: "N — Castelo", trainer: "n", label: "N", src: "Vilões", mons: [571, 643, 584, 567, 565, 601] },
  { name: "Leon — Campeão de Galar", trainer: "leon", label: "Leon", src: "Campeões", mons: [681, 887, 612, 537, 464, 6] },
  { name: "Giovanni — Equipe Rocket", trainer: "giovanni", label: "Giovanni", src: "Vilões", mons: [111, 51, 31, 34, 112, 53] },
];

/* ---------- Formas ---------- */
const FORM_KIND = { mega: "MEGA", gmax: "GIGANTAMAX", primal: "PRIMAL", special: "FORMA ESPECIAL", form: "FORMA" };
const TERA_TYPES = [...Object.keys(TYPE_COLORS), "stellar"];
const teraColor = (t) => t === "stellar" ? "#9ee7ff" : TYPE_COLORS[t];
const teraName = (t) => t === "stellar" ? "Estelar" : TYPE_PT[t];
let FORMS = [];               // [{id, name, kind, base}]
const formsOf = (baseId) => FORMS.filter((f) => f.base === baseId);
const formById = (id) => FORMS.find((f) => f.id === id);
const shownId = (s) => (s.on && s.alt ? s.alt : s.id);
function prettyForm(name) {
  return name.split("-").map((p) => p === "gmax" ? "Gigantamax" : p === "mega" ? "Mega" : cap(p)).join(" ");
}

/* ---------- Ataques ---------- */
const CAT_PT = ["Físico", "Especial", "Status"];
const CAT_ICON = ["💥", "🌀", "✨"];
const MOVES = {};             // id -> {id, name, type, cat, pow, acc, pp, eff}
const learnCache = {};        // pokemonId -> [{id, method, level}]
const METHOD_PT = { "level-up": "Nível", machine: "TM/TR", egg: "Ovo", tutor: "Tutor" };
const prettyMove = (n = "") => n.split("-").map(cap).join(" ");

async function getLearnset(id) {
  if (learnCache[id]) return learnCache[id];
  const r = await fetch(`${API}/pokemon/${id}`);
  if (!r.ok) throw new Error();
  const d = await r.json();
  learnCache[id] = d.moves.map((m) => {
    const det = m.version_group_details[m.version_group_details.length - 1] || {};
    return {
      id: +m.move.url.split("/").filter(Boolean).pop(),
      method: det.move_learn_method?.name || "",
      level: det.level_learned_at || 0,
    };
  }).filter((m) => MOVES[m.id]);
  return learnCache[id];
}

function moveChip(id, extra = "") {
  const m = MOVES[id];
  if (!m) return "";
  return `<span class="move-pill" style="--mc:${TYPE_COLORS[m.type]}" title="${esc(m.eff)}" ${extra}>
    <i>${CAT_ICON[m.cat]}</i>${esc(prettyMove(m.name))}</span>`;
}

/* ---------- Estado ---------- */
let dex = [];                 // [{id, name}]
const typeCache = {};         // id -> ["fire", ...]
let state = load() || { teams: [], activeId: null };
state.folders ||= [];         // [{id, name, open}]
state.customTrainers ||= [];  // treinadores personalizados salvos
state.closedNoFolder ??= false;
let view = "builder";         // "builder" | "library"
let libSearch = "";
const expanded = new Set();   // times abertos na página Meus Times
const folderName = (id) => state.folders.find((f) => f.id === id)?.name || "Sem pasta";
let selectedSlot = 0;
let genFilter = 0;            // 0 = todas
let searchTerm = "";

const $ = (s) => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
const nameOf = (id) => dex.find((p) => p.id === id)?.name || `#${id}`;

function save() { localStorage.setItem(STORAGE, JSON.stringify(state)); }
function load() { try { return JSON.parse(localStorage.getItem(STORAGE)); } catch { return null; } }
function activeTeam() { return state.teams.find((t) => t.id === state.activeId); }

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Helpers de imagem ---------- */
function trainerSrc(tr) { return tr?.img || (tr?.file ? TRAINER_URL(tr.file) : ""); }
function trainerImgHTML(tr, cls = "") {
  if (!tr) return `<div class="avatar-fallback">?</div>`;
  const initials = (tr.label || "?").replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "?";
  return `<img class="${cls}" src="${esc(trainerSrc(tr))}" alt="${esc(tr.label)}"
    onerror="this.outerHTML='<div class=&quot;avatar-fallback&quot;>${initials}</div>'">`;
}
function miniImg(id, shiny) {
  const fb = [img.mini(id, shiny, SPR_ALT), img.art(id, shiny), img.art(id, shiny, SPR_ALT)].join("|");
  return `<img src="${img.mini(id, shiny)}" loading="lazy" alt="" data-fb="${fb}" onerror="imgFallback(this)">`;
}
function artImg(id, shiny, alt) {
  const fb = [img.art(id, shiny, SPR_ALT), img.mini(id, shiny)].join("|");
  return `<img class="art" src="${img.art(id, shiny)}" alt="${esc(alt)}" data-fb="${fb}" onerror="imgFallback(this)">`;
}

/* ---------- Times ---------- */
function newTeam(data = {}) {
  const team = {
    id: uid(),
    name: data.name || `Time ${state.teams.length + 1}`,
    trainer: data.trainer || null,
    slots: data.slots || Array(6).fill(null),
    folderId: data.folderId || null,
  };
  state.teams.push(team);
  state.activeId = team.id;
  selectedSlot = 0;
  save();
  renderAll();
  return team;
}

function makeSlot(id, extra = {}) {
  return { id, nick: "", shiny: false, alt: null, on: false, z: null, tera: null, teraOn: false, moves: [], ...extra };
}

async function ensureTypes(id) {
  if (typeCache[id]) return typeCache[id];
  try {
    const r = await fetch(`${API}/pokemon/${id}`);
    const d = await r.json();
    typeCache[id] = d.types.map((t) => t.type.name);
  } catch { typeCache[id] = []; }
  return typeCache[id];
}

function addPokemon(id) {
  const team = activeTeam();
  if (!team) return;
  let idx = selectedSlot;
  if (idx == null || idx < 0) idx = team.slots.findIndex((s) => !s);
  if (idx < 0) { toast("Time cheio! Selecione um slot para trocar."); return; }
  team.slots[idx] = makeSlot(id);
  // avança para o próximo slot vazio
  const next = team.slots.findIndex((s) => !s);
  selectedSlot = next >= 0 ? next : idx;
  save();
  renderEditor();
  renderTeamList();
}

/* ---------- Render: lista de times ---------- */
function teamItemHTML(t) {
  return `
    <li class="team-item ${t.id === state.activeId ? "active" : ""}" data-id="${t.id}">
      ${t.trainer ? trainerImgHTML(t.trainer, "tr") : `<div class="avatar-fallback">?</div>`}
      <div class="info">
        <div class="name">${esc(t.name)}</div>
        <div class="minis">${t.slots.filter(Boolean).map((s) => miniImg(shownId(s), s.shiny)).join("")}</div>
      </div>
    </li>`;
}

function renderTeamList() {
  const ul = $("#teamList");
  if (!state.teams.length) { ul.innerHTML = `<li class="muted">Nenhum time ainda.</li>`; return; }
  const groups = [...state.folders.map((f) => ({ id: f.id, name: f.name, open: f.open !== false })),
    { id: null, name: "Sem pasta", open: !state.closedNoFolder }];
  ul.innerHTML = groups.map((g) => {
    const teams = state.teams.filter((t) => (t.folderId || null) === g.id);
    if (!teams.length && g.id === null) return "";
    return `<li class="side-folder">
      <div class="side-folder-head" data-fid="${g.id ?? ""}">${g.open ? "▾" : "▸"} 📁 ${esc(g.name)} <span class="muted">${teams.length}</span></div>
      ${g.open ? `<ul class="side-folder-list">${teams.map(teamItemHTML).join("")}</ul>` : ""}
    </li>`;
  }).join("");
  ul.querySelectorAll(".side-folder-head").forEach((h) => h.onclick = () => toggleFolder(h.dataset.fid || null));
  ul.querySelectorAll(".team-item").forEach((li) =>
    li.addEventListener("click", () => { state.activeId = li.dataset.id; selectedSlot = 0; save(); renderAll(); })
  );
}

function toggleFolder(fid) {
  if (fid === null) state.closedNoFolder = !state.closedNoFolder;
  else { const f = state.folders.find((x) => x.id === fid); if (f) f.open = f.open === false; }
  save(); renderTeamList(); if (view === "library") renderLibrary();
}

function folderSelectHTML(team, cls = "") {
  return `<select class="input folder-select ${cls}" data-team="${team.id}">
    <option value="">📁 Sem pasta</option>
    ${state.folders.map((f) => `<option value="${f.id}" ${team.folderId === f.id ? "selected" : ""}>📁 ${esc(f.name)}</option>`).join("")}
    <option value="__new">＋ Nova pasta...</option>
  </select>`;
}
function bindFolderSelects(root) {
  root.querySelectorAll(".folder-select").forEach((sel) => {
    sel.onclick = (e) => e.stopPropagation();
    sel.onchange = () => {
      const team = state.teams.find((t) => t.id === sel.dataset.team);
      let fid = sel.value || null;
      if (fid === "__new") { fid = createFolder(); if (!fid) { renderAll(); return; } }
      team.folderId = fid;
      save(); renderAll(); if (view === "library") renderLibrary();
      toast(`Movido para "${folderName(fid)}"`);
    };
  });
}
function createFolder(name) {
  name = name ?? prompt("Nome da pasta:", "Times de Kanto");
  if (!name || !name.trim()) return null;
  const f = { id: uid(), name: name.trim(), open: true };
  state.folders.push(f); save();
  return f.id;
}

/* ---------- Render: editor ---------- */
function renderEditor() {
  const ed = $("#editor");
  const team = activeTeam();
  if (!team) {
    ed.innerHTML = `<div style="text-align:center;padding:60px 10px">
      <h2 style="font-size:1.6rem;margin-bottom:8px">Monte seu primeiro time</h2>
      <p class="muted" style="margin-bottom:18px">Crie do zero ou comece por um time famoso e personalize.</p>
      <div class="head-btns" style="justify-content:center">
        <button class="btn" id="emptyNew">+ Novo time</button>
        <button class="btn ghost" id="emptyPreset">⭐ Times famosos</button>
      </div></div>`;
    $("#emptyNew").onclick = () => newTeam();
    $("#emptyPreset").onclick = openPresets;
    return;
  }

  const slotsHTML = team.slots.map((s, i) => {
    if (!s) return `
      <div class="slot empty ${i === selectedSlot ? "selected" : ""}" data-i="${i}">
        <span class="num">0${i + 1}</span>
        <div class="plus">＋</div><small>Escolha na Pokédex</small>
      </div>`;
    const sid = shownId(s);
    const form = s.alt ? formById(s.alt) : null;
    const baseTypes = typeCache[sid] || [];
    const teraActive = s.tera && s.teraOn;
    const types = teraActive && s.tera !== "stellar" ? [s.tera] : baseTypes;
    const c1 = TYPE_COLORS[types[0]] || "transparent";
    const c2 = TYPE_COLORS[types[1] || types[0]] || "transparent";
    return `
      <div class="slot ${i === selectedSlot ? "selected" : ""} ${teraActive ? "tera" : ""}" data-i="${i}" style="--c1:${teraActive ? teraColor(s.tera) : c1};--c2:${teraActive ? teraColor(s.tera) : c2};--tc:${s.tera ? teraColor(s.tera) : "transparent"}">
        <span class="num">0${i + 1}</span>
        <div class="tools">
          <button class="icon-btn ${s.alt || s.z ? "on-form" : ""}" title="Mega / Gigantamax / Cristal Z" data-act="forms">⚡</button>
          <button class="icon-btn" title="Ataques" data-act="moves">⚔</button>
          <button class="icon-btn shiny ${s.shiny ? "on" : ""}" title="Shiny on/off" data-act="shiny">✦</button>
          <button class="icon-btn" title="Remover" data-act="remove">✕</button>
        </div>
        ${s.shiny ? `<span class="shiny-badge">✨</span>` : ""}
        ${form ? `<span class="form-badge ${s.on ? "active" : ""} k-${form.kind}">${s.on ? FORM_KIND[form.kind] : "2× clique · " + FORM_KIND[form.kind]}</span>` : ""}
        ${artImg(sid, s.shiny, nameOf(s.id))}
        <input class="nick" data-act="nick" maxlength="20" placeholder="${esc(cap(nameOf(s.id)))}" value="${esc(s.nick)}">
        <div class="species">#${String(s.id).padStart(4, "0")} · ${esc(s.on && form ? prettyForm(form.name) : nameOf(s.id))}</div>
        <div class="types">${types.map((t) => `<span class="type" style="background:${TYPE_COLORS[t]}">${TYPE_PT[t]}</span>`).join("")}</div>
        <div class="slot-moves" data-act="moves" title="Ver / editar ataques">
          ${(s.moves || []).length ? s.moves.map((m) => moveChip(m, 'data-act="moves"')).join("") : `<span class="move-add" data-act="moves">⚔ Adicionar ataques</span>`}
        </div>
        ${s.tera ? `<div class="tera-badge ${teraActive ? "active" : ""}" data-act="tera" title="Clique para ativar/desativar a Terastalização">💎 Tera ${teraName(s.tera)} ${teraActive ? "· ATIVO" : "· clique p/ ativar"}</div>` : ""}
        ${s.z ? `<div class="z-badge" style="--zc:${TYPE_COLORS[s.z]}">◆ Cristal Z · ${TYPE_PT[s.z]}</div>` : ""}
      </div>`;
  }).join("");

  ed.innerHTML = `
    <div class="editor-head">
      <div class="trainer-card" id="trainerCard" title="Trocar treinador">
        ${team.trainer ? trainerImgHTML(team.trainer) : `<div class="avatar-fallback">+</div>`}
        <small>${team.trainer ? esc(team.trainer.label) : "Escolher treinador"}</small>
      </div>
      <div class="head-fields">
        <input class="team-name-input" id="teamName" maxlength="40" value="${esc(team.name)}" />
        <div class="head-btns">
          ${folderSelectHTML(team, "small")}
          <button class="btn small ghost" id="btnDup">⧉ Duplicar</button>
          <button class="btn small ghost" id="btnExportOne">⬇ Exportar este time</button>
          <button class="btn small danger" id="btnDel">🗑 Excluir</button>
        </div>
      </div>
    </div>
    <div class="slots">${slotsHTML}</div>`;

  // eventos
  bindFolderSelects(ed);
  $("#teamName").addEventListener("input", (e) => { team.name = e.target.value; save(); renderTeamList(); });
  $("#trainerCard").onclick = openTrainerPicker;
  $("#btnDup").onclick = () => {
    newTeam({ name: team.name + " (cópia)", trainer: structuredClone(team.trainer), slots: structuredClone(team.slots), folderId: team.folderId });
    toast("Time duplicado!");
  };
  $("#btnExportOne").onclick = () => download(`${slug(team.name)}.json`, { app: "pokesquad", teams: [team] });
  $("#btnDel").onclick = () => {
    if (!confirm(`Excluir "${team.name}"?`)) return;
    state.teams = state.teams.filter((t) => t.id !== team.id);
    state.activeId = state.teams[0]?.id || null;
    save(); renderAll(); toast("Time excluído.");
  };

  ed.querySelectorAll(".slot").forEach((el) => {
    const i = +el.dataset.i;
    el.addEventListener("click", (e) => {
      const act = e.target.dataset.act;
      const s = team.slots[i];
      if (act === "shiny") { s.shiny = !s.shiny; save(); renderEditor(); renderTeamList(); return; }
      if (act === "remove") { team.slots[i] = null; selectedSlot = i; save(); renderEditor(); renderTeamList(); return; }
      if (act === "forms") { selectedSlot = i; openFormPicker(i); return; }
      if (act === "tera") { s.teraOn = !s.teraOn; save(); renderEditor(); document.querySelector(`.slot[data-i="${i}"]`)?.classList.add("tera-burst"); return; }
      if (act === "moves" || e.target.closest("[data-act=moves]")) { selectedSlot = i; openMovePicker(i); return; }
      if (act === "nick") return;
      selectedSlot = i;
      ed.querySelectorAll(".slot").forEach((x) => x.classList.toggle("selected", +x.dataset.i === i));
    });
    el.addEventListener("dblclick", (e) => {
      const s = team.slots[i];
      if (!s || e.target.dataset.act || e.target.closest("[data-act]")) return;
      if (!s.alt) { toast("Use o ⚡ para escolher uma Mega/Gigantamax primeiro."); return; }
      s.on = !s.on; save(); renderEditor(); renderTeamList();
      const art = document.querySelector(`.slot[data-i="${i}"]`);
      art?.classList.add("evolving");
    });
    const nick = el.querySelector(".nick");
    if (nick) nick.addEventListener("input", (e) => { team.slots[i].nick = e.target.value; save(); });
  });

  // carrega tipos que faltam
  const missing = team.slots.filter((s) => s && !typeCache[s.id]);
  if (missing.length) Promise.all(missing.map((s) => ensureTypes(s.id))).then(() => {
    if (activeTeam() === team) renderEditor();
  });
}

/* ---------- Render: Pokédex ---------- */
function renderGenFilters() {
  const wrap = $("#genFilters");
  const all = [{ g: 0, region: "Todas" }, ...GENS];
  wrap.innerHTML = all.map((x) =>
    `<button class="chip ${x.g === genFilter ? "active" : ""}" data-g="${x.g}">${x.g ? `Gen ${x.g} · ${x.region}` : x.region}</button>`
  ).join("");
  wrap.querySelectorAll(".chip").forEach((b) => b.onclick = () => { genFilter = +b.dataset.g; renderGenFilters(); renderDex(); });
}

function renderDex() {
  const grid = $("#dexGrid");
  if (!dex.length) return;
  const gen = GENS.find((x) => x.g === genFilter);
  const term = searchTerm.trim().toLowerCase();
  const list = dex.filter((p) =>
    (!gen || (p.id >= gen.from && p.id <= gen.to)) &&
    (!term || p.name.includes(term) || String(p.id) === term.replace("#", ""))
  );
  $("#dexCount").textContent = `${list.length} Pokémon`;
  grid.innerHTML = list.length
    ? list.map((p) => `<div class="dex-card" data-id="${p.id}" title="#${p.id} ${p.name}">${miniImg(p.id)}<span>${p.name}</span></div>`).join("")
    : `<p class="muted">Nada encontrado.</p>`;
  grid.querySelectorAll(".dex-card").forEach((c) => c.onclick = () => addPokemon(+c.dataset.id));
}

function loadDex() {
  // dados embutidos (assets/dex-data.js) — não depende de internet
  dex = DEX_DATA.dex.map((row, i) => {
    typeCache[i + 1] = row.slice(1).map((t) => DEX_DATA.types[t]);
    return { id: i + 1, name: row[0] };
  });
  DEX_DATA.moves.forEach(([id, name, type, cat, pow, acc, pp, eff]) => {
    MOVES[id] = { id, name, type: DEX_DATA.types[type], cat, pow, acc, pp, eff };
  });
  FORMS = DEX_DATA.forms.map(([id, name, kind, base, ...t]) => {
    typeCache[id] = t.map((x) => DEX_DATA.types[x]);
    return { id, name, kind, base };
  });
  renderDex();
  renderEditor();
}

/* ---------- Modal ---------- */
function openModal(html) { $("#modalBody").innerHTML = html; $("#modal").hidden = false; }
function closeModal() { $("#modal").hidden = true; }

function openTrainerPicker() {
  const team = activeTeam();
  const render = (filter = "", src = "Todos") => {
    const mine = state.customTrainers.map((t, k) => ({ ...t, k }));
    const list = [...mine, ...TRAINERS].filter((t) =>
      (src === "Todos" || t.src === src) && t.label.toLowerCase().includes(filter.toLowerCase()));
    const seen = new Set();
    $("#trGrid").innerHTML = list.filter((t) => { const key = t.file || t.img; return src !== "Todos" || !seen.has(key) && seen.add(key); }).map((t) => `
      <div class="trainer-opt" data-file="${esc(t.file || "")}" data-src="${t.src}" ${t.k != null ? `data-k="${t.k}"` : ""}>
        ${t.k != null ? `<button class="opt-del" data-del="${t.k}" title="Remover dos meus treinadores">✕</button>` : ""}
        <img src="${esc(trainerSrc(t))}" alt="" loading="lazy" onerror="this.closest('.trainer-opt').remove()">
        <span>${esc(t.label)}</span><span class="tag">${t.src}</span>
      </div>`).join("");
    $("#trGrid").querySelectorAll("[data-del]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation(); state.customTrainers.splice(+b.dataset.del, 1); save();
      render($("#trSearch").value, src);
    });
    $("#trGrid").querySelectorAll(".trainer-opt").forEach((el) => el.onclick = () => {
      if (el.dataset.k != null) { const c = state.customTrainers[+el.dataset.k]; team.trainer = { ...c }; save(); closeModal(); renderAll(); return; }
      const t = TRAINERS.find((x) => x.file === el.dataset.file && x.src === el.dataset.src);
      setTrainer({ ...t });
    });
  };
  const setTrainer = (tr) => {
    if (tr.src === "Custom" && !state.customTrainers.some((c) => c.label === tr.label && (c.img || c.file) === (tr.img || tr.file)))
      state.customTrainers.unshift({ ...tr, src: "Meus" });
    team.trainer = tr; save(); closeModal(); renderAll(); toast(`Treinador: ${tr.label}`);
  };

  openModal(`
    <h3>Escolha o treinador</h3>
    <p class="muted">Jogos e anime. Não achou? Use o campo personalizado ou envie uma foto.</p>
    <div class="custom-row">
      <input class="input" id="trSearch" placeholder="Buscar treinador...">
      <button class="chip active" data-src="Todos">Todos</button>
      ${state.customTrainers.length ? `<button class="chip" data-src="Meus">⭐ Meus</button>` : ""}
      ${TRAINER_GROUPS.map(([g]) => `<button class="chip" data-src="${g}">${g}</button>`).join("")}
    </div>
    <div class="trainer-grid" id="trGrid"></div>
    <h3 style="margin-top:22px;font-size:1rem">Personalizado <span class="muted" style="font-weight:400">(fica salvo em "⭐ Meus" para usar em outros times)</span></h3>
    <div class="custom-row">
      <input class="input" id="trName" placeholder="Nome exibido (ex.: Eduardo)">
      <input class="input" id="trUrl" placeholder="URL de imagem ou nome do sprite Showdown (ex.: ash-paldea)">
      <button class="btn small" id="trUse">Usar</button>
      <label class="btn small ghost">📷 Foto<input type="file" id="trFile" accept="image/*" hidden></label>
    </div>
    ${team.trainer ? `<div class="custom-row"><button class="btn small danger" id="trRemove">Remover treinador</button></div>` : ""}
  `);

  let src = "Todos";
  render();
  $("#trSearch").oninput = (e) => render(e.target.value, src);
  document.querySelectorAll("#modalBody .chip").forEach((c) => c.onclick = () => {
    src = c.dataset.src;
    document.querySelectorAll("#modalBody .chip").forEach((x) => x.classList.toggle("active", x === c));
    render($("#trSearch").value, src);
  });
  $("#trUse").onclick = () => {
    const v = $("#trUrl").value.trim();
    const label = $("#trName").value.trim() || v || "Treinador";
    if (!v) return toast("Informe uma URL ou nome de sprite.");
    setTrainer(/^(https?:|data:)/.test(v) ? { label, img: v, src: "Custom" } : { label, file: v.toLowerCase(), src: "Custom" });
  };
  $("#trFile").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    resizeImage(f, 240).then((data) => setTrainer({ label: $("#trName").value.trim() || "Eu", img: data, src: "Custom" }));
  };
  const rm = $("#trRemove");
  if (rm) rm.onclick = () => { team.trainer = null; save(); closeModal(); renderAll(); };
}

function openFormPicker(i) {
  const team = activeTeam();
  const s = team.slots[i];
  const forms = formsOf(s.id);
  const opt = (id, label, kind, selected) => `
    <div class="trainer-opt form-opt ${selected ? "sel" : ""}" data-alt="${id || ""}">
      ${artImg(id || s.id, s.shiny, label).replace('class="art"', 'class="fimg"')}
      <span>${esc(label)}</span>${kind ? `<span class="tag">${FORM_KIND[kind]}</span>` : ""}
    </div>`;
  openModal(`
    <h3>⚡ Transformações — ${esc(cap(nameOf(s.id)))}</h3>
    <p class="muted">Escolha a forma ou versão (regionais, Lycanroc Dusk/Night, Rotom etc.). No time, dê <b>2 cliques</b> no Pokémon para alternar entre normal e a forma escolhida.</p>
    ${forms.length
      ? `<div class="trainer-grid">${opt(null, "Forma padrão", null, !s.alt)}${forms.map((f) => opt(f.id, prettyForm(f.name), f.kind, s.alt === f.id)).join("")}</div>`
      : `<p class="muted" style="margin-top:12px">Esse Pokémon não tem outras formas ou transformações.</p>`}
    <h3 style="margin-top:22px;font-size:1rem">💎 Tipo Tera</h3>
    <p class="muted">A Terastalização muda o tipo do Pokémon para o Tipo Tera. No card, clique no selo 💎 para ativar/desativar.</p>
    <div class="chips">
      <button class="chip ${!s.tera ? "active" : ""}" data-tera="">Nenhum</button>
      ${TERA_TYPES.map((t) => `<button class="chip ${s.tera === t ? "active" : ""}" data-tera="${t}" style="${s.tera === t ? `background:${teraColor(t)}` : `border-color:${teraColor(t)}`}">${teraName(t)}</button>`).join("")}
    </div>
    <h3 style="margin-top:22px;font-size:1rem">◆ Cristal Z</h3>
    <p class="muted">Qualquer Pokémon pode segurar um Cristal Z do tipo do golpe.</p>
    <div class="chips">
      <button class="chip ${!s.z ? "active" : ""}" data-z="">Nenhum</button>
      ${Object.keys(TYPE_COLORS).map((t) => `<button class="chip ${s.z === t ? "active" : ""}" data-z="${t}" style="${s.z === t ? `background:${TYPE_COLORS[t]}` : `border-color:${TYPE_COLORS[t]}`}">${TYPE_PT[t]}</button>`).join("")}
    </div>`);
  document.querySelectorAll(".form-opt").forEach((el) => el.onclick = () => {
    s.alt = el.dataset.alt ? +el.dataset.alt : null;
    s.on = !!s.alt;
    save(); closeModal(); renderAll();
    if (s.alt) toast(`${prettyForm(formById(s.alt).name)} definido! 2 cliques para alternar.`);
  });
  document.querySelectorAll("#modalBody [data-tera]").forEach((b) => b.onclick = () => {
    s.tera = b.dataset.tera || null; s.teraOn = !!s.tera; save(); closeModal(); renderAll();
  });
  document.querySelectorAll("#modalBody [data-z]").forEach((b) => b.onclick = () => {
    s.z = b.dataset.z || null; save(); closeModal(); renderAll();
  });
}

function openMovePicker(i) {
  const team = activeTeam();
  const s = team.slots[i];
  if (!s.moves) s.moves = [];
  let all = false, term = "", typeF = "", catF = "", learn = null, failed = false;

  openModal(`
    <h3>⚔ Ataques — ${esc(s.nick || cap(nameOf(s.id)))}</h3>
    <p class="muted">Até 4 ataques. Clique num ataque da lista para adicionar, no selecionado para remover.</p>
    <div class="cur-moves" id="curMoves"></div>
    <div class="custom-row">
      <input class="input" id="mvSearch" placeholder="Buscar ataque...">
      <select class="input" id="mvType" style="flex:0 0 140px"><option value="">Todos os tipos</option>
        ${Object.keys(TYPE_COLORS).map((t) => `<option value="${t}">${TYPE_PT[t]}</option>`).join("")}</select>
      <select class="input" id="mvCat" style="flex:0 0 130px"><option value="">Categoria</option>
        ${CAT_PT.map((c, k) => `<option value="${k}">${c}</option>`).join("")}</select>
    </div>
    <label class="muted toggle-all"><input type="checkbox" id="mvAll"> Mostrar todos os ataques (não só os que ele aprende)</label>
    <div class="move-table" id="mvList"><p class="muted">Carregando ataques do ${esc(cap(nameOf(s.id)))}...</p></div>
  `);

  const renderCur = () => {
    $("#curMoves").innerHTML = [0, 1, 2, 3].map((k) => {
      const id = s.moves[k];
      const m = MOVES[id];
      return m ? `<div class="cur-move" data-rm="${k}" style="--mc:${TYPE_COLORS[m.type]}">
          <b>${esc(prettyMove(m.name))}</b>
          <small>${TYPE_PT[m.type]} · ${CAT_PT[m.cat]} · ${m.pow || "—"} pod · ${m.acc || "—"}% · ${m.pp} PP</small>
          <span class="x">✕</span></div>`
        : `<div class="cur-move empty">Slot ${k + 1}</div>`;
    }).join("");
    $("#curMoves").querySelectorAll("[data-rm]").forEach((el) => el.onclick = () => {
      s.moves.splice(+el.dataset.rm, 1); commit();
    });
  };
  const commit = () => { save(); renderCur(); renderList(); renderEditor(); };

  const renderList = () => {
    const box = $("#mvList");
    if (!all && !learn && !failed) return;
    let rows = (all || failed)
      ? Object.values(MOVES).map((m) => ({ id: m.id, method: "", level: 0 }))
      : learn;
    rows = rows.filter(({ id }) => {
      const m = MOVES[id];
      return (!term || m.name.includes(term) || prettyMove(m.name).toLowerCase().includes(term)) &&
        (!typeF || m.type === typeF) && (catF === "" || m.cat === +catF);
    }).sort((a, b) => (a.method === "level-up" ? 0 : 1) - (b.method === "level-up" ? 0 : 1) || a.level - b.level || MOVES[a.id].name.localeCompare(MOVES[b.id].name));
    box.innerHTML = (failed && !all ? `<p class="muted">Não consegui carregar a lista do que ele aprende (sem conexão com a PokéAPI). Mostrando todos.</p>` : "") +
      (rows.length ? `<div class="mv-row head"><span>Ataque</span><span>Tipo</span><span>Cat.</span><span>Pod</span><span>Prec</span><span>PP</span><span>Como</span></div>` +
      rows.map(({ id, method, level }) => {
        const m = MOVES[id];
        const has = s.moves.includes(id);
        return `<div class="mv-row ${has ? "has" : ""}" data-id="${id}" title="${esc(m.eff)}">
          <span><b>${esc(prettyMove(m.name))}</b><small>${esc(m.eff)}</small></span>
          <span><em class="type" style="background:${TYPE_COLORS[m.type]}">${TYPE_PT[m.type]}</em></span>
          <span title="${CAT_PT[m.cat]}">${CAT_ICON[m.cat]}</span>
          <span>${m.pow || "—"}</span><span>${m.acc ? m.acc + "%" : "—"}</span><span>${m.pp}</span>
          <span class="muted">${method === "level-up" ? (level ? "Nv. " + level : "Início") : METHOD_PT[method] || method || ""}</span>
        </div>`;
      }).join("") : `<p class="muted">Nenhum ataque encontrado.</p>`);
    box.querySelectorAll(".mv-row[data-id]").forEach((el) => el.onclick = () => {
      const id = +el.dataset.id;
      if (s.moves.includes(id)) s.moves = s.moves.filter((x) => x !== id);
      else if (s.moves.length >= 4) return toast("Máximo de 4 ataques. Remova um primeiro.");
      else s.moves.push(id);
      commit();
    });
  };

  renderCur();
  $("#mvSearch").oninput = (e) => { term = e.target.value.trim().toLowerCase(); renderList(); };
  $("#mvType").onchange = (e) => { typeF = e.target.value; renderList(); };
  $("#mvCat").onchange = (e) => { catF = e.target.value; renderList(); };
  $("#mvAll").onchange = (e) => { all = e.target.checked; renderList(); };
  getLearnset(s.id).then((l) => { learn = l; }).catch(() => { failed = true; }).finally(renderList);
}

// reduz a foto pra não estourar o localStorage
function resizeImage(file, max) {
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = im.width * k; c.height = im.height * k;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL("image/png"));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

function openPresets() {
  openModal(`
    <h3>⭐ Times famosos</h3>
    <p class="muted">Ao usar, uma cópia editável é criada — troque Pokémon, apelidos, shiny e treinador à vontade.</p>
    <div class="preset-grid">
      ${PRESETS.map((p, i) => `
        <div class="preset">
          <div class="top">
            ${trainerImgHTML({ file: p.trainer, label: p.label })}
            <div><b>${esc(p.name)}</b><br><span class="tag">${p.src}</span></div>
          </div>
          <div class="minis">${p.mons.map((id) => miniImg(id)).join("")}</div>
          <button class="btn small" data-i="${i}">Usar este time</button>
        </div>`).join("")}
    </div>`);
  document.querySelectorAll(".preset .btn").forEach((b) => b.onclick = () => {
    const p = PRESETS[+b.dataset.i];
    newTeam({
      name: p.name,
      trainer: { file: p.trainer, label: p.label, src: p.src },
      slots: p.mons.map((id) => makeSlot(id, p.alts?.[id] ? { alt: p.alts[id] } : {})),
    });
    closeModal();
    toast(`"${p.name}" adicionado aos seus times!`);
  });
}

/* ---------- Exportar / Importar ---------- */
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "time";

function download(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

$("#btnExport").onclick = () => {
  if (!state.teams.length) return toast("Nenhum time para exportar.");
  download(`pokesquad-times-${new Date().toISOString().slice(0, 10)}.json`, { app: "pokesquad", folders: state.folders, teams: state.teams, customTrainers: state.customTrainers });
  toast(`${state.teams.length} time(s) exportado(s)!`);
};

$("#importFile").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const teams = Array.isArray(data) ? data : data.teams;
    if (!Array.isArray(teams)) throw new Error();
    let n = 0;
    const fmap = {};
    (Array.isArray(data.folders) ? data.folders : []).forEach((f) => {
      const name = String(f.name || "Pasta");
      let ex = state.folders.find((x) => x.name === name);
      if (!ex) { ex = { id: uid(), name, open: true }; state.folders.push(ex); }
      fmap[f.id] = ex.id;
    });
    (Array.isArray(data.customTrainers) ? data.customTrainers : []).forEach((c) => {
      if (c && c.label && !state.customTrainers.some((x) => x.label === c.label)) state.customTrainers.push({ label: String(c.label), img: c.img, file: c.file, src: "Meus" });
    });
    teams.forEach((t) => {
      if (!Array.isArray(t.slots)) return;
      const slots = Array.from({ length: 6 }, (_, i) => {
        const s = t.slots[i];
        return s && Number.isInteger(+s.id) ? makeSlot(+s.id, {
          nick: String(s.nick || ""), shiny: !!s.shiny,
          alt: Number.isInteger(+s.alt) && s.alt ? +s.alt : null, on: !!s.on,
          z: TYPE_COLORS[s.z] ? s.z : null,
          tera: TERA_TYPES.includes(s.tera) ? s.tera : null, teraOn: !!s.teraOn,
          moves: Array.isArray(s.moves) ? s.moves.map(Number).filter((m) => MOVES[m]).slice(0, 4) : [],
        }) : null;
      });
      state.teams.push({ id: uid(), name: String(t.name || "Time importado"), trainer: t.trainer || null, slots, folderId: fmap[t.folderId] || null });
      n++;
    });
    state.activeId = state.teams[state.teams.length - 1]?.id || null;
    save(); renderAll();
    toast(`${n} time(s) importado(s)!`);
  } catch {
    toast("Arquivo inválido.");
  }
  e.target.value = "";
};

/* ---------- Página Meus Times ---------- */
function setView(v) {
  view = v;
  $("#builderView").hidden = v !== "builder";
  $("#library").hidden = v !== "library";
  document.querySelectorAll(".view-tab").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  if (v === "library") renderLibrary(); else renderAll();
  window.scrollTo({ top: 0 });
}

function teamDetailHTML(t) {
  return `<div class="lib-detail">${t.slots.map((s) => {
    if (!s) return `<div class="lib-mon empty">—</div>`;
    const sid = shownId(s);
    const form = s.on && s.alt ? formById(s.alt) : null;
    const teraActive = s.tera && s.teraOn;
    const types = teraActive && s.tera !== "stellar" ? [s.tera] : typeCache[sid] || [];
    return `<div class="lib-mon ${teraActive ? "tera" : ""}" style="--tc:${s.tera ? teraColor(s.tera) : "transparent"};--c1:${TYPE_COLORS[types[0]] || "transparent"}">
      ${s.shiny ? `<span class="lib-shiny">✨</span>` : ""}
      ${artImg(sid, s.shiny, nameOf(s.id)).replace('class="art"', 'class="lib-art"')}
      <b>${esc(s.nick || cap(nameOf(s.id)))}</b>
      <small>${esc(form ? prettyForm(form.name) : cap(nameOf(s.id)))}</small>
      <div class="types">${types.map((ty) => `<span class="type" style="background:${TYPE_COLORS[ty]}">${TYPE_PT[ty]}</span>`).join("")}</div>
      ${form ? `<span class="tag">${FORM_KIND[form.kind]}</span>` : ""}
      ${s.tera ? `<span class="tag">💎 Tera ${teraName(s.tera)}</span>` : ""}
      ${s.z ? `<span class="tag">◆ Z ${TYPE_PT[s.z]}</span>` : ""}
      ${(s.moves || []).length ? `<div class="lib-moves">${s.moves.map((m) => moveChip(m)).join("")}</div>` : ""}
    </div>`;
  }).join("")}</div>`;
}

function libTeamHTML(t) {
  const open = expanded.has(t.id);
  return `<div class="lib-team ${open ? "open" : ""}" draggable="true" data-id="${t.id}">
    <div class="lib-team-head" data-toggle="${t.id}">
      <span class="drag" title="Arraste para outra pasta">⠿</span>
      ${t.trainer ? trainerImgHTML(t.trainer, "tr") : `<div class="avatar-fallback">?</div>`}
      <div class="info">
        <div class="name">${esc(t.name)}</div>
        <div class="minis">${t.slots.filter(Boolean).map((s) => miniImg(shownId(s), s.shiny)).join("")}</div>
      </div>
      <span class="chev">${open ? "▾" : "▸"}</span>
    </div>
    ${open ? `${teamDetailHTML(t)}
      <div class="lib-actions">
        ${folderSelectHTML(t, "small")}
        <button class="btn small" data-edit="${t.id}">✏ Editar no montador</button>
      </div>` : ""}
  </div>`;
}

function renderLibrary() {
  const lib = $("#libBody");
  const term = libSearch.trim().toLowerCase();
  const match = (t) => !term || t.name.toLowerCase().includes(term) || (t.trainer?.label || "").toLowerCase().includes(term);
  const groups = [...state.folders.map((f) => ({ id: f.id, name: f.name, open: f.open !== false })),
    { id: null, name: "Sem pasta", open: !state.closedNoFolder }];
  $("#libCount").textContent = `${state.folders.length} pasta(s) · ${state.teams.length} time(s)`;
  lib.innerHTML = groups.map((g) => {
    const teams = state.teams.filter((t) => (t.folderId || null) === g.id && match(t));
    if (g.id === null && !teams.length && term) return "";
    const isOpen = g.open || !!term;
    return `<section class="lib-folder ${isOpen ? "open" : ""}" data-fid="${g.id ?? ""}">
      <header class="lib-folder-head">
        <button class="lib-fold" data-fold="${g.id ?? ""}">${isOpen ? "▾" : "▸"}</button>
        <h3 data-fold="${g.id ?? ""}">📁 ${esc(g.name)} <span class="muted">${teams.length} time(s)</span></h3>
        <div class="lib-folder-btns">
          <button class="btn small ghost" data-newin="${g.id ?? ""}">＋ Time</button>
          ${g.id ? `<button class="icon-btn" data-rename="${g.id}" title="Renomear">✏</button>
          <button class="icon-btn" data-delfolder="${g.id}" title="Excluir pasta">🗑</button>` : ""}
        </div>
      </header>
      ${isOpen ? `<div class="lib-grid">${teams.length ? teams.map(libTeamHTML).join("") : `<p class="muted drop-hint">Pasta vazia — arraste times para cá ou clique em ＋ Time.</p>`}</div>` : ""}
    </section>`;
  }).join("") || `<p class="muted">Nada encontrado.</p>`;

  lib.querySelectorAll("[data-fold]").forEach((b) => b.onclick = () => toggleFolder(b.dataset.fold || null));
  lib.querySelectorAll("[data-toggle]").forEach((h) => h.onclick = () => {
    const id = h.dataset.toggle; expanded.has(id) ? expanded.delete(id) : expanded.add(id); renderLibrary();
  });
  lib.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => { state.activeId = b.dataset.edit; selectedSlot = 0; save(); setView("builder"); });
  lib.querySelectorAll("[data-newin]").forEach((b) => b.onclick = () => {
    newTeam({ folderId: b.dataset.newin || null }); setView("builder");
  });
  lib.querySelectorAll("[data-rename]").forEach((b) => b.onclick = () => {
    const f = state.folders.find((x) => x.id === b.dataset.rename);
    const n = prompt("Novo nome da pasta:", f.name);
    if (n && n.trim()) { f.name = n.trim(); save(); renderLibrary(); renderTeamList(); }
  });
  lib.querySelectorAll("[data-delfolder]").forEach((b) => b.onclick = () => {
    const f = state.folders.find((x) => x.id === b.dataset.delfolder);
    if (!confirm(`Excluir a pasta "${f.name}"? Os times dela vão para "Sem pasta" (nenhum time é apagado).`)) return;
    state.teams.forEach((t) => { if (t.folderId === f.id) t.folderId = null; });
    state.folders = state.folders.filter((x) => x !== f);
    save(); renderLibrary(); renderTeamList();
  });
  bindFolderSelects(lib);

  // arrastar e soltar
  lib.querySelectorAll(".lib-team").forEach((el) => el.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", el.dataset.id); el.classList.add("dragging");
  }));
  lib.querySelectorAll(".lib-folder").forEach((sec) => {
    sec.addEventListener("dragover", (e) => { e.preventDefault(); sec.classList.add("drop"); });
    sec.addEventListener("dragleave", () => sec.classList.remove("drop"));
    sec.addEventListener("drop", (e) => {
      e.preventDefault(); sec.classList.remove("drop");
      const t = state.teams.find((x) => x.id === e.dataTransfer.getData("text/plain"));
      if (!t) return;
      t.folderId = sec.dataset.fid || null; save(); renderLibrary(); renderTeamList();
      toast(`"${t.name}" → ${folderName(t.folderId)}`);
    });
  });
}

/* ---------- Init ---------- */
function renderAll() { renderTeamList(); renderEditor(); }

$("#btnNewTeam").onclick = () => newTeam();
document.querySelectorAll(".view-tab").forEach((b) => b.onclick = () => setView(b.dataset.view));
$("#btnNewFolder").onclick = () => { if (createFolder()) renderLibrary(); renderTeamList(); };
$("#btnLibNewTeam").onclick = () => { newTeam(); setView("builder"); };
$("#libSearch").addEventListener("input", (e) => { libSearch = e.target.value; renderLibrary(); });
$("#btnExpandAll").onclick = () => {
  const all = state.teams.every((t) => expanded.has(t.id));
  state.teams.forEach((t) => all ? expanded.delete(t.id) : expanded.add(t.id));
  renderLibrary();
};
$("#btnPresets").onclick = openPresets;
$("#modalClose").onclick = closeModal;
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
$("#search").addEventListener("input", (e) => { searchTerm = e.target.value; renderDex(); });

renderGenFilters();
renderAll();
loadDex();
