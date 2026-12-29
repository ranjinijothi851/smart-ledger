// Voice entry. Works in Chrome or Edge with internet.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceButton = document.getElementById("voiceButton");
const voiceMessage = document.getElementById("voiceMessage");

voiceButton.onclick = function () {
  if (!Recognition) {
    voiceMessage.textContent = "Voice entry does not work in this browser.";
    return;
  }
  const listener = new Recognition();
  listener.lang = "en-IN";

  listener.onresult = function (event) {
    const spoken = event.results[0][0].transcript.trim().replace(/[.]$/, "");
    // Pattern: item name, then quantity, then price
    const parts = spoken.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)$/);
    if (!parts) {
      voiceMessage.textContent = 'Heard "' + spoken + '". Say it like: rice 2 50';
      return;
    }
    document.getElementById("name").value = parts[1];
    document.getElementById("quantity").value = parts[2];
    document.getElementById("price").value = parts[3];
    voiceMessage.textContent = "Check the boxes, then click Add item.";
  };

  listener.onerror = function () {
    voiceMessage.textContent = "Could not hear you. Check the microphone and internet.";
  };

  voiceMessage.textContent = "Listening...";
  listener.start();
};
