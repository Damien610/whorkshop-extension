chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("📥 Message reçu dans content.js:", request);

    if (request.action === "GET_TEXT") {
        const fullText = document.body.innerText.replace(/\s+/g, ' ').trim();
        const wordsArray = fullText.split(' ');

        const limitedText = wordsArray.slice(0, 1000).join(' ');

        console.log("📄 Texte envoyé à la popup (limité à 1000 mots)");
        sendResponse({ text: limitedText });
    }
    return true;
});