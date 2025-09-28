 const GEMINI_API_KEY = "AIzaSyAXPZGRX4KVG_6Yo0PzjKR8Au0HGeBSvXQ";
    const GEMINI_API_URL =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;

    const chat = document.getElementById("chat");
    const composer = document.getElementById("composer");
    const input = document.getElementById("input");

    const history = [];
    let typingDiv = null;

    function renderMessage(role, text) {
      const div = document.createElement("div");
      div.className = "msg " + (role === "user" ? "user" : "bot");
      div.textContent = text;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
      return div;
    }

    function showTyping() {
      typingDiv = document.createElement("div");
      typingDiv.className = "msg bot typing";
      typingDiv.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
      chat.appendChild(typingDiv);
      chat.scrollTop = chat.scrollHeight;
    }

    function hideTyping() {
      if (typingDiv) {
        typingDiv.remove();
        typingDiv = null;
      }
    }

    async function callGemini(messages) {
      const contents = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      const res = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents })
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "No reply";
    }

    async function sendMessage(text) {
      if (!text) return;
      history.push({ role: "user", content: text });
      renderMessage("user", text);
      input.value = "";

      showTyping(); // show dots immediately

      try {
        const reply = await callGemini(history);
        hideTyping();
        history.push({ role: "model", content: reply });
        renderMessage("bot", reply);
      } catch (err) {
        hideTyping();
        renderMessage("bot", "⚠️ Error: " + err.message);
      }
    }

    composer.addEventListener("submit", e => {
      e.preventDefault();
      sendMessage(input.value.trim());
    });
    renderMessage("bot", "Hello! 🚀 I’m ready to chat super fast with you.");
