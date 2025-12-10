
/**** Emoji and sources ****/
const toneEmojis = {
  wave: "1F44B", clap: "1F44F", thumbsup: "1F44D",
  point: "1F449", write: "270D", raisehand: "1F64B",
  facepalm: "1F926", shrug: "1F937"
};
const skinTones = ["1F3FB", "1F3FC", "1F3FD", "1F3FE", "1F3FF"];

const emojiMap = {
  dog: "🐶", cat: "🐱", happy: "😊", sad: "😢", food: "🍎",
  car: "🚗", house: "🏠", school: "🏫", book: "📘", sun: "☀️"
};

const customImages = {};

/**** UI helpers ****/
function createResultsSection(title) {
  const section = document.createElement('div');
  section.className = 'results-section';
  const h = document.createElement('h3');
  h.textContent = title;
  const grid = document.createElement('div');
  grid.className = 'results-grid';
  section.appendChild(h);
  section.appendChild(grid);
  document.getElementById('results-container').appendChild(section);
  return grid;
}

function createResultCard(src, word, labelSuffix = '') {
  const div = document.createElement("div");
  const img = document.createElement("img");
  img.src = src; img.alt = word;
  img.onclick = () => addToSentence(src, word);
  div.appendChild(img);
  const label = document.createElement('div');
  label.textContent = labelSuffix ? `${word} (${labelSuffix})` : word;
  div.appendChild(label);
  return div;
}

/**** Main search ****/
document.getElementById("wordInput").addEventListener("keydown", (e) => {
  if (e.key === " ") { e.preventDefault(); searchImages(); }
});

function searchImages() {
  const word = document.getElementById("wordInput").value.trim().toLowerCase();
  const container = document.getElementById("results-container");
  container.innerHTML = "";
  if (!word) return;

  // Custom uploads
  if (customImages[word]) {
    const grid = createResultsSection('Your Uploads');
    grid.appendChild(createResultCard(customImages[word], word, 'Custom'));
  }

  // OpenMoji skin tones
  if (toneEmojis[word]) {
    const grid = createResultsSection('OpenMoji (skin tones)');
    const base = toneEmojis[word];
    skinTones.forEach(tone => {
      const src = `https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/color/618x618/${base}-${tone}.png`;
      grid.appendChild(createResultCard(src, word, 'OpenMoji'));
    });
  }

  // Emoji characters as text
  if (emojiMap[word]) {
    const grid = createResultsSection('Emoji (text)');
    const div = document.createElement("div");
    const span = document.createElement("span");
    span.textContent = emojiMap[word];
    span.style.fontSize = "80px";
    span.style.cursor = "pointer";
    span.onclick = () => addToSentenceText(span.textContent, word);
    div.appendChild(span);
    const label = document.createElement('div');
    label.textContent = word;
    div.appendChild(label);
    grid.appendChild(div);
  }

  /***** ARASAAC (NC) – disabled for commercial testing *****
  // fetch(`https://api.arasaac.org/api/pictograms/en/search/${encodeURIComponent(word)}`)
  //  .then(res => res.json())
  //  .then(data => {
  //    const grid = createResultsSection('ARASAAC (NC; disabled for commercial)');
  //    data.slice(0, 6).forEach(symbol => {
  //      const src = `https://static.arasaac.org/pictograms/${symbol._id}/${symbol._id}_300.png`;
  //      grid.appendChild(createResultCard(src, word, 'ARASAAC'));
  //    });
  //  });
  ********************************************************************/

  // Pixabay
  const pixabayKey = "49978957-7f3f3c500656460c1f5b4026f";
  fetch(`https://pixabay.com/api/?key=${pixabayKey}&q=${encodeURIComponent(word)}&image_type=photo&per_page=5`)
    .then(res => res.json())
    .then(data => {
      const grid = createResultsSection('Pixabay');
      data.hits.forEach(hit => {
        grid.appendChild(createResultCard(hit.previewURL, word, 'Pixabay'));
      });
    }).catch(err => console.warn('Pixabay failed', err));

  // Mulberry via SymboTalk (no server needed)
  searchSymboTalkMulberry(word);
}

/**** SymboTalk API: strictly Mulberry ****/
/* Public docs show GET /search with params: name, lang, repo, limit. We use repo=mulberry. */
async function searchSymboTalkMulberry(word) {
  const grid = createResultsSection('Mulberry (via SymboTalk)');
  try {
    const params = new URLSearchParams({ name: word, lang: 'en', repo: 'mulberry', limit: '12' });
    const res = await fetch(`https://symbotalkapiv1.azurewebsites.net/search/?${params.toString()}`);
    if (!res.ok) throw new Error('SymboTalk request failed');
    const results = await res.json();
    results.forEach(s => {
      grid.appendChild(createResultCard(s.image_url, (s.name || word), 'Mulberry'));
    });
  } catch (err) {
    const msg = document.createElement('div');
    msg.style.color = '#b00';
    msg.textContent = 'Mulberry (SymboTalk) could not load.';
    grid.appendChild(msg);
    console.warn(err);
  }
}

/**** Sentence actions ****/
function addToSentence(src, word) {
  const sentence = document.getElementById("sentence");
  const box = document.createElement("div");
  box.style.display = "inline-block";
  box.style.margin = "10px";

  const img = document.createElement("img");
  img.src = src;
  img.alt = word;
  img.className = "sentence-img";

  const label = document.createElement("div");
  label.textContent = word;
  label.className = "sentence-label";

  box.appendChild(img);
  box.appendChild(label);
  sentence.appendChild(box);
}

function addToSentenceText(text, word) {
  const sentence = document.getElementById("sentence");
  const box = document.createElement("div");
  box.style.display = "inline-block";
  box.style.margin = "10px";

  const span = document.createElement("span");
  span.textContent = text;
  span.style.fontSize = "80px";

  const label = document.createElement("div");
  label.textContent = word;
  label.className = "sentence-label";

  box.appendChild(span);
  box.appendChild(label);
  sentence.appendChild(box);
}

function clearSentence() { document.getElementById("sentence").innerHTML = ""; }

function speakSentence() {
  const words = Array.from(document.getElementById("sentence").children)
    .map(c => c.querySelector(".sentence-label")?.textContent)
    .filter(Boolean);
  const utterance = new SpeechSynthesisUtterance(words.join(" "));
  speechSynthesis.speak(utterance);
}

async function saveSentenceImage() {
  const original = document.getElementById("sentence");
  const items = Array.from(original.children);

  const container = document.createElement("div");
  container.style.display = "flex";
  container.style.flexWrap = "wrap";
  container.style.justifyContent = "center";
  container.style.padding = "20px";
  container.style.background = "#f9f9f9";
  container.style.border = "2px dashed #999";

  for (let item of items) {
    const word = item.querySelector(".sentence-label")?.textContent;
    const image = item.querySelector("img");
    const emoji = item.querySelector("span");

    const cell = document.createElement("div");
    cell.style.display = "inline-block";
    cell.style.margin = "10px";
    cell.style.textAlign = "center";

    if (image) {
      const dataUrl = await toDataURL(image.src);
      const newImg = document.createElement("img");
      newImg.src = dataUrl;
      newImg.style.maxWidth = "120px";
      newImg.style.border = "2px solid #4CAF50";
      cell.appendChild(newImg);
    }
    if (emoji) {
      const emojiSpan = document.createElement("span");
      emojiSpan.textContent = emoji.textContent;
      emojiSpan.style.fontSize = "80px";
      cell.appendChild(emojiSpan);
    }
    const label = document.createElement("div");
    label.textContent = word;
    label.style.fontSize = "16px";
    label.style.marginTop = "5px";
    cell.appendChild(label);

    container.appendChild(cell);
  }

  const hidden = document.createElement("div");
  hidden.style.position = "absolute";
  hidden.style.left = "-9999px";
  hidden.appendChild(container);
  document.body.appendChild(hidden);

  html2canvas(container).then(canvas => {
    const link = document.createElement("a");
    link.download = "sentence.png";
    link.href = canvas.toDataURL();
    link.click();
    document.body.removeChild(hidden);
  });
}

function toDataURL(url) {
  return fetch(url)
    .then(res => res.blob())
    .then(blob => new Promise(resolve => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    }));
}

function uploadCustomImage() {
  const word = document.getElementById("customWord").value.trim().toLowerCase();
  const file = document.getElementById("imageUpload").files[0];
  if (!word || !file) {
    alert("Enter a word and select an image.");
    return;
  }
  const reader = new FileReader();
  reader.onload = function (e) {
    customImages[word] = e.target.result;
    alert(`Image uploaded for "${word}".`);
    document.getElementById("imageUpload").value = "";
    document.getElementById("customWord").value = "";
  };
  reader.readAsDataURL(file);
}
