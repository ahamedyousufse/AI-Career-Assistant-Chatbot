async function sendMessage() {

    const input = document.getElementById("input");
    const chat = document.getElementById("chat");

    const message = input.value.trim();
    if (!message) return;

    // USER MESSAGE
    chat.innerHTML += `
      <div class="chat chat-end">
        <div class="chat-bubble">${message}</div>
      </div>
    `;

    input.value = "";

    // THINKING STATE
    const thinkingId = Date.now();

    chat.innerHTML += `
      <div id="${thinkingId}" class="chat chat-start">
        <div class="chat-bubble chat-bubble-info">
          Thinking...
        </div>
      </div>
    `;

    try {

        const res = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await res.json();

        // replace thinking bubble
        document.getElementById(thinkingId).innerHTML = `
          <div class="chat-bubble chat-bubble-primary">
            ${data.reply}
          </div>
        `;

    } catch (err) {

        document.getElementById(thinkingId).innerHTML = `
          <div class="chat-bubble chat-bubble-error">
            Error occurred
          </div>
        `;
    }

    chat.scrollTop = chat.scrollHeight;
}