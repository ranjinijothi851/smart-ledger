// Voice entry. Works in Chrome or Edge with internet.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceButton = document.getElementById("voiceButton");
const voiceMessage = document.getElementById("voiceMessage");

// Words the browser may write instead of digits
const NUMBER_WORDS = { one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

// Finds item name, quantity and price in a spoken sentence
function readSentence(sentence) {
  const words = sentence.toLowerCase()
    .replace(/₹|,|\b(rupees?|rs|kg|kilos?|packets?|price)\b\.?/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .trim().split(/\s+/);
  if (words.length < 3) return null;

  const price = Number(words.pop());
  const word = words.pop();
  const quantity = Number(NUMBER_WORDS[word] || word);
  if (!(quantity > 0) || isNaN(price)) return null;

  return { name: words.join(" "), quantity: quantity, price: price };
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
    const item = guesses.map(readSentence).find(Boolean);
    if (!item) {
      voiceMessage.textContent = 'Heard "' + guesses[0] + '". Say it like: rice 2 50';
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
