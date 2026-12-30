// Voice entry. Works in Chrome or Edge with internet.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceButton = document.getElementById("voiceButton");
const voiceMessage = document.getElementById("voiceMessage");

// Words the browser may write instead of digits
const NUMBER_WORDS = { one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

// Counts how many letters differ between two words
function difference(a, b) {
  let row = Array.from({ length: b.length + 1 }, function (_, i) { return i; });
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + change);
    }
    row = next;
  }
  return row[b.length];
}

// Finds the saved item closest to what was heard, such as "rise" to "rice"
function closestItem(name) {
  let best = null;
  let bestScore = name.length <= 4 ? 2 : 3; // score must be lower than this
  load("stock").forEach(function (item) {
    const score = difference(name, item.name.toLowerCase());
    if (score < bestScore) {
      best = item;
      bestScore = score;
    }
  });
  return best;
}

function toNumber(word) {
  return Number(NUMBER_WORDS[word] || word);
}

// Finds item name, quantity and price in a spoken sentence
function readSentence(sentence) {
  const words = sentence.toLowerCase()
    .replace(/₹|,|\b(rupees?|rs|kg|kilos?|packets?|price)\b\.?/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .trim().split(/\s+/);
  const last = toNumber(words[words.length - 1]);
  const beforeLast = toNumber(words[words.length - 2]);
  let name, quantity, price, saved;

  if (words.length >= 3 && beforeLast > 0 && !isNaN(last)) {
    // item, quantity, price
    name = words.slice(0, -2).join(" ");
    quantity = beforeLast;
    price = last;
    saved = closestItem(name);
  } else if (words.length >= 2 && last > 0) {
    // item and quantity: take the price from stock
    name = words.slice(0, -1).join(" ");
    quantity = last;
    saved = closestItem(name);
    if (!saved || saved.price === undefined) return null;
    price = saved.price;
  } else {
    return null;
  }

  return { name: saved ? saved.name : name, quantity: quantity, price: price, known: !!saved };
}

voiceButton.onclick = function () {
  if (!Recognition) {
    voiceMessage.textContent = "Voice entry does not work in this browser.";
    return;
  }
  const listener = new Recognition();
  listener.lang = "en-IN";

  listener.maxAlternatives = 5; // ask for up to 5 guesses

  listener.onresult = function (event) {
    const guesses = Array.from(event.results[0], function (g) { return g.transcript; });
    // Use the first guess that has a name, quantity and price
    const results = guesses.map(readSentence).filter(Boolean);
    // Prefer a guess that matches an item saved in stock
    const item = results.find(function (r) { return r.known; }) || results[0];
    if (!item) {
      voiceMessage.textContent = 'Heard "' + guesses[0] + '". Say it like: rice 2';
      return;
    }
    document.getElementById("name").value = item.name;
    document.getElementById("quantity").value = item.quantity;
    document.getElementById("price").value = item.price;
    voiceMessage.textContent = 'Heard "' + guesses[0] + '". Check the boxes, then click Add item.';
  };

  listener.onerror = function () {
    voiceMessage.textContent = "Could not hear you. Check the microphone and internet.";
  };

  voiceMessage.textContent = "Listening...";
  listener.start();
};
