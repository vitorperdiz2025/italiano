const exampleTerm = "il problema";

const form = document.querySelector("#analysis-form");
const termInput = document.querySelector("#term-input");
const exampleButton = document.querySelector("#example-button");
const chips = document.querySelectorAll(".chip");
const playButton = document.querySelector("#play-button");

const resultTitle = document.querySelector("#result-title");
const resultLanguage = document.querySelector("#result-language");
const pronunciaContent = document.querySelector("#pronuncia-content");
const sintesiContent = document.querySelector("#sintesi-content");
const grammaticaContent = document.querySelector("#grammatica-content");
const esempiContent = document.querySelector("#esempi-content");

const vowels = "aeiouaeiouàèéìòóùâêîôûáíú";
const speechSupported =
  "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

let availableVoices = [];
let currentLanguage = "it";
let currentTerm = exampleTerm;

const irregularPairs = {
  problema: "problemi",
  sistema: "sistemi",
  tema: "temi",
  programma: "programmi",
  clima: "climi",
  idioma: "idiomi",
};

const articleMap = {
  it: { singular: "il", plural: "i" },
  pt: { singular: "o", plural: "os" },
};

const curatedEntries = {
  "il problema": {
    language: "it",
    title: "il problema",
    pronuncia: `
      <p class="lead-line">il pro-ble-ma — tonica na 2a silaba: pro-BLE-ma</p>
      <div class="sub-card">
        <h4>Quebra sonora</h4>
        <ul>
          <li><strong>il</strong> — como "il" em portugues, som curto e rapido.</li>
          <li><strong>pro</strong> — como "pro" em "problema", em posicao atona.</li>
          <li><strong>ble</strong> — silaba tonica, aberta e marcada na emissao.</li>
          <li><strong>ma</strong> — final leve, com apoio curto e natural.</li>
        </ul>
      </div>
    `,
    sintesi: `
      <p><strong>il problema</strong> (o problema) e um substantivo masculino singular de origem grega, pertencente ao grupo dos substantivos em <strong>-ma</strong> que, apesar da terminacao em <strong>-a</strong>, sao masculinos em italiano. Segue o mesmo padrao de palavras como <strong>il sistema</strong>, <strong>il tema</strong> e <strong>il programma</strong>. No plural, forma-se em <strong>-i</strong>: <strong>i problemi</strong>. E amplamente usado em contextos gerais, academicos e cotidianos.</p>
    `,
    grammatica: `
      <div class="sub-card">
        <h4>Singolare</h4>
        <ul>
          <li><strong>il</strong> — articolo determinativo, maschile singolare.</li>
          <li><strong>problema</strong> — sostantivo, maschile, singolare, terminazione in <strong>-ma</strong> di origine greca.</li>
        </ul>
      </div>
      <div class="sub-card">
        <h4>Plurale</h4>
        <ul>
          <li><strong>i</strong> — articolo determinativo, maschile plurale.</li>
          <li><strong>problemi</strong> — sostantivo, maschile, plurale, terminazione in <strong>-mi</strong>.</li>
        </ul>
      </div>
      <p class="observation">OBS: substantivos italianos terminados em <strong>-ma</strong> de origem grega sao geralmente masculinos, apesar da aparencia feminina: <strong>il problema</strong>, <strong>il sistema</strong>, <strong>il clima</strong>. No plural, seguem a terminacao em <strong>-i</strong>: <strong>i problemi</strong>, <strong>i sistemi</strong>, <strong>i climi</strong>.</p>
    `,
    esempi: `
      <div class="sub-card">
        <h4>Forma culta</h4>
        <ul>
          <li>Il problema e stato analizzato da diversi esperti nel campo. (O problema foi analisado por diversos especialistas na area.)</li>
          <li>I problemi sociali richiedono soluzioni strutturali e durature. (Os problemas sociais exigem solucoes estruturais e duradouras.)</li>
        </ul>
      </div>
      <div class="sub-card">
        <h4>Forma colloquiale</h4>
        <ul>
          <li>Non e un problema, tranquillo! (Nao e um problema, relaxa.)</li>
          <li>Abbiamo avuto alcuni problemi con la connessione ieri. (Tivemos alguns problemas com a conexao ontem.)</li>
        </ul>
      </div>
    `,
  },
};

function normalizeWhitespace(text) {
  return text.replace(/\s+/g, " ").trim();
}

function loadVoices() {
  if (!speechSupported) {
    return;
  }

  availableVoices = window.speechSynthesis.getVoices();
}

function getPreferredVoice(language) {
  const locale = language === "it" ? "it" : "pt";
  return (
    availableVoices.find((voice) => voice.lang.toLowerCase().startsWith(locale)) ||
    availableVoices.find((voice) => voice.lang.toLowerCase().includes(locale)) ||
    null
  );
}

function getSpeechText(term, language) {
  if (language === "it") {
    return term;
  }

  return `Traduzione em italiano de ${term}`;
}

function setPlayButtonState({ disabled = false, speaking = false, label = "PLAY" } = {}) {
  playButton.disabled = disabled;
  playButton.textContent = label;
  playButton.classList.toggle("is-speaking", speaking);
}

function speakCurrentTerm() {
  if (!speechSupported) {
    setPlayButtonState({ disabled: true, label: "SEM AUDIO" });
    return;
  }

  const preferredVoice = getPreferredVoice("it");
  const speechText = getSpeechText(currentTerm, currentLanguage);
  const slowUtterance = new SpeechSynthesisUtterance(speechText);
  const fastUtterance = new SpeechSynthesisUtterance(speechText);

  [slowUtterance, fastUtterance].forEach((utterance) => {
    utterance.lang = "it-IT";
    utterance.pitch = 1;

    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    }
  });

  slowUtterance.rate = 0.82;
  fastUtterance.rate = 1.18;

  slowUtterance.onstart = () => {
    setPlayButtonState({ speaking: true, label: "LENTO + RAPIDO" });
  };

  slowUtterance.onend = () => {
    window.speechSynthesis.speak(fastUtterance);
  };

  fastUtterance.onend = () => {
    setPlayButtonState({ speaking: false, label: "PLAY" });
  };

  slowUtterance.onerror = fastUtterance.onerror = () => {
    setPlayButtonState({ speaking: false, label: "PLAY" });
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(slowUtterance);
}

function detectLanguage(term) {
  const normalized = term.toLowerCase();
  const italianHints = [
    /\b(il|lo|la|gli|le|un|una|non|tranquillo|problema|sistema|connessione)\b/,
    /[àèéìòù]/,
  ];
  const portugueseHints = [
    /\b(o|a|os|as|um|uma|não|problema|conexão|ontem|bom dia)\b/,
    /[ãõç]/,
  ];

  if (italianHints.some((pattern) => pattern.test(normalized))) {
    return "it";
  }

  if (portugueseHints.some((pattern) => pattern.test(normalized))) {
    return "pt";
  }

  return normalized.endsWith("are") || normalized.endsWith("zione") ? "it" : "pt";
}

function getCoreWord(term) {
  const clean = term
    .toLowerCase()
    .replace(/[.,!?;:()[\]"]/g, "")
    .trim();
  const parts = clean.split(" ").filter(Boolean);
  return parts.at(-1) || clean;
}

function syllabify(word) {
  const sanitized = word.toLowerCase().replace(/[^a-zàèéìòóùâêîôûáíú]/g, "");

  if (!sanitized) {
    return [];
  }

  const syllables = [];
  let current = "";

  for (let index = 0; index < sanitized.length; index += 1) {
    const char = sanitized[index];
    const next = sanitized[index + 1] || "";
    const afterNext = sanitized[index + 2] || "";

    current += char;

    if (vowels.includes(char)) {
      const nextIsConsonant = next && !vowels.includes(next);
      const afterNextIsVowel = afterNext && vowels.includes(afterNext);

      if (!next) {
        syllables.push(current);
        current = "";
      } else if (!nextIsConsonant || afterNextIsVowel) {
        syllables.push(current);
        current = "";
      }
    }
  }

  if (current) {
    if (syllables.length) {
      syllables[syllables.length - 1] += current;
    } else {
      syllables.push(current);
    }
  }

  return syllables.filter(Boolean);
}

function guessStressIndex(syllables) {
  if (syllables.length <= 1) {
    return 0;
  }

  return syllables.length - 2;
}

function emphasizeStress(syllables, stressIndex) {
  return syllables
    .map((syllable, index) => (index === stressIndex ? syllable.toUpperCase() : syllable))
    .join("-");
}

function getPlural(word, language) {
  if (irregularPairs[word]) {
    return irregularPairs[word];
  }

  if (language === "it") {
    if (word.endsWith("a")) return `${word.slice(0, -1)}e`;
    if (word.endsWith("o")) return `${word.slice(0, -1)}i`;
    if (word.endsWith("e")) return `${word.slice(0, -1)}i`;
    return word;
  }

  if (word.endsWith("m")) return `${word.slice(0, -1)}ns`;
  if (word.endsWith("l")) return `${word.slice(0, -1)}is`;
  if (word.endsWith("ão")) return `${word.slice(0, -2)}ões`;
  if (/[aeiou]$/.test(word)) return `${word}s`;
  return `${word}es`;
}

function classifyInput(term) {
  const words = term.split(" ").filter(Boolean);
  if (words.length >= 4) return "expressao";
  if (words.length >= 2) return "frase";
  return "palavra";
}

function renderPronuncia(term, language) {
  const word = getCoreWord(term);
  const syllables = syllabify(word);
  const stressIndex = guessStressIndex(syllables);
  const stressLine =
    syllables.length > 0
      ? `${syllables.join("-")} — tonica na ${stressIndex + 1}a silaba: ${emphasizeStress(
          syllables,
          stressIndex
        )}`
      : `${term} — pronuncia sugerida`;

  const descriptions = syllables.length
    ? syllables
        .map((syllable, index) => {
          const tone = index === stressIndex ? "silaba tonica" : "silaba atona";
          return `<li><strong>${syllable}</strong> — ${tone}, com articulacao leve e natural.</li>`;
        })
        .join("")
    : `<li><strong>${term}</strong> — leia com ritmo fluido e pausas suaves.</li>`;

  const intro =
    language === "it"
      ? `Leitura italiana sugerida para <strong>${term}</strong>, com foco em cadencia clara e tonicidade natural.`
      : `Leitura em portugues sugerida para <strong>${term}</strong>, com acentuacao clara e fluxo natural.`;

  pronunciaContent.innerHTML = `
    <p class="lead-line">${stressLine}</p>
    <p>${intro}</p>
    <div class="sub-card">
      <h4>Quebra sonora</h4>
      <ul>${descriptions}</ul>
    </div>
  `;
}

function renderSintesi(term, language) {
  const word = getCoreWord(term);
  const plural = getPlural(word, language);
  const kind = classifyInput(term);

  const text =
    language === "it"
      ? `<strong>${term}</strong> e tratado aqui como ${kind} do italiano. A forma principal observada e <strong>${word}</strong>, usada em contexto cotidiano, academico ou explicativo conforme o enunciado. Quando aplicavel, o plural regular sugerido e <strong>${plural}</strong>. A resposta foi organizada para destacar sentido, comportamento morfologico e uso pratico.`
      : `<strong>${term}</strong> e tratado aqui como ${kind} do portugues. A forma central observada e <strong>${word}</strong>, com uso natural em registros cotidianos e explicativos. Quando faz sentido falar em flexao nominal, o plural sugerido e <strong>${plural}</strong>. A organizacao abaixo resume pronuncia, estrutura e exemplos de uso em linguagem clara.`;

  sintesiContent.innerHTML = `<p>${text}</p>`;
}

function renderGrammar(term, language) {
  const word = getCoreWord(term);
  const plural = getPlural(word, language);
  const articles = articleMap[language];
  const singularArticle = articles.singular;
  const pluralArticle = articles.plural;
  const endsWithMa = word.endsWith("ma");

  const singularList =
    language === "it"
      ? `
        <li><strong>${singularArticle}</strong> — articolo determinativo, maschile singolare.</li>
        <li><strong>${word}</strong> — sostantivo o nucleo lessicale em uso singular.</li>
        <li>Terminazione observada: <strong>-${word.slice(-2)}</strong>.</li>
      `
      : `
        <li><strong>${singularArticle}</strong> — artigo definido, masculino singular, quando aplicavel ao termo.</li>
        <li><strong>${word}</strong> — substantivo ou base lexical em uso singular.</li>
        <li>Terminacao observada: <strong>-${word.slice(-2)}</strong>.</li>
      `;

  const pluralList =
    language === "it"
      ? `
        <li><strong>${pluralArticle}</strong> — articolo determinativo, maschile plurale.</li>
        <li><strong>${plural}</strong> — forma plurale sugerida para uso contextual.</li>
        <li>Passagem morfologica: <strong>${word}</strong> → <strong>${plural}</strong>.</li>
      `
      : `
        <li><strong>${pluralArticle}</strong> — artigo definido, masculino plural, quando aplicavel.</li>
        <li><strong>${plural}</strong> — forma plural sugerida para uso contextual.</li>
        <li>Passagem morfologica: <strong>${word}</strong> → <strong>${plural}</strong>.</li>
      `;

  const observation =
    language === "it" && endsWithMa
      ? `OBS: substantivos italianos terminados em <strong>-ma</strong> de origem grega costumam ser masculinos, mesmo com aparencia feminina. Exemplos recorrentes: <strong>il problema</strong>, <strong>il sistema</strong> e <strong>il clima</strong>.`
      : `OBS: a analise acima e automatica e funciona melhor como guia didatico inicial. Para frases maiores, o sistema privilegia a palavra central para resumir genero, numero e flexao.`;

  grammaticaContent.innerHTML = `
    <div class="sub-card">
      <h4>Singolare</h4>
      <ul>${singularList}</ul>
    </div>
    <div class="sub-card">
      <h4>Plurale</h4>
      <ul>${pluralList}</ul>
    </div>
    <p class="observation">${observation}</p>
  `;
}

function sentenceCase(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function renderExamples(term, language) {
  const core = getCoreWord(term);
  const plural = getPlural(core, language);

  const cultured =
    language === "it"
      ? [
          `— ${sentenceCase(term)} e stato inserito in un contesto di analisi accurata. (A expressao foi inserida em um contexto de analise cuidadosa.)`,
          `— ${sentenceCase(plural)} richiedono attenzione terminologica e uso preciso. (As formas no plural exigem atencao terminologica e uso preciso.)`,
        ]
      : [
          `— ${sentenceCase(term)} aparece em um contexto de uso mais formal e explicativo. (Uso formal e explicativo.)`,
          `— ${sentenceCase(plural)} podem assumir nuances diferentes conforme o contexto. (O plural pode variar em nuance conforme o contexto.)`,
        ];

  const colloquial =
    language === "it"
      ? [
          `— Non e un problema, tranquillo! (Nao e um problema, relaxa.)`,
          `— Abbiamo incontrato alcuni ${plural} lungo il percorso. (Encontramos alguns problemas ao longo do caminho.)`,
        ]
      : [
          `— Isso nao e problema, fica tranquilo. (Forma coloquial de alivio.)`,
          `— Tivemos alguns ${plural} ontem, mas agora esta tudo certo. (Exemplo cotidiano e simples.)`,
        ];

  esempiContent.innerHTML = `
    <div class="sub-card">
      <h4>Forma culta</h4>
      <ul>${cultured.map((item) => `<li>${item}</li>`).join("")}</ul>
    </div>
    <div class="sub-card">
      <h4>Forma colloquiale</h4>
      <ul>${colloquial.map((item) => `<li>${item}</li>`).join("")}</ul>
    </div>
  `;
}

function updateLanguageBadge(language) {
  resultLanguage.textContent =
    language === "it" ? "Italiano detectado" : "Portugues detectado";
}

function renderAnalysis(rawTerm) {
  const term = normalizeWhitespace(rawTerm || exampleTerm);
  const curated = curatedEntries[term.toLowerCase()];
  const language = curated?.language || detectLanguage(term);
  currentLanguage = language;
  currentTerm = term;

  resultTitle.textContent = term;
  updateLanguageBadge(language);

  if (curated) {
    pronunciaContent.innerHTML = curated.pronuncia;
    sintesiContent.innerHTML = curated.sintesi;
    grammaticaContent.innerHTML = curated.grammatica;
    esempiContent.innerHTML = curated.esempi;
    return;
  }

  renderPronuncia(term, language);
  renderSintesi(term, language);
  renderGrammar(term, language);
  renderExamples(term, language);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  renderAnalysis(termInput.value);
});

exampleButton.addEventListener("click", () => {
  termInput.value = exampleTerm;
  renderAnalysis(exampleTerm);
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    termInput.value = chip.dataset.term || exampleTerm;
    renderAnalysis(termInput.value);
  });
});

if (speechSupported) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
  playButton.addEventListener("click", speakCurrentTerm);
} else {
  setPlayButtonState({ disabled: true, label: "SEM AUDIO" });
}

renderAnalysis(exampleTerm);
