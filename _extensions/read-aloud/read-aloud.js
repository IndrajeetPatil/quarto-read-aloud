/* SPDX-License-Identifier: MIT */
window.RevealReadAloud = () => {
  /** @type {(() => void) | undefined} */
  let cleanup;
  return {
    id: "RevealReadAloud",
    /** @param {Reveal.Api} deck */
    init(deck) {
      const config =
        /** @type {Reveal.Options & { readAloud?: ReadAloudOptions }} */ (
          deck.getConfig()
        );
      const options = config.readAloud || {};
      /** @type {ReadAloudLabels} */
      const labels = {
        read: "Read aloud",
        stop: "Stop reading",
        empty: "No speaker notes on this slide",
        unsupported: "Read aloud is not supported in this browser",
        error: "Unable to read notes. Try again.",
        ...options.labels,
      };
      const synth = window.speechSynthesis;
      const supported =
        !!synth && typeof window.SpeechSynthesisUtterance === "function";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "read-aloud-button";
      const icon = document.createElement("span");
      icon.className = "read-aloud-icon";
      icon.setAttribute("aria-hidden", "true");
      button.append(icon);
      button.setAttribute("aria-pressed", "false");
      const status = document.createElement("span");
      status.className = "read-aloud-status";
      status.setAttribute("role", "status");
      deck.getRevealElement()?.append(button, status);
      /** @type {SpeechSynthesisUtterance | null} */
      let utterance = null;
      const notes = () => {
        const slide = deck.getCurrentSlide();
        if (!slide) return "";
        const aside = [...slide.querySelectorAll("aside.notes")].find(
          (node) => node.closest("section") === slide,
        );
        if (!aside) return (slide.getAttribute("data-notes") || "").trim();
        const copy = aside.cloneNode(true);
        if (!(copy instanceof Element)) return "";
        for (const node of copy.querySelectorAll(
          'script, style, [aria-hidden="true"]',
        ))
          node.remove();
        // textContent does not preserve block boundaries; keep inline words intact.
        copy
          .querySelectorAll(
            "p, li, br, h1, h2, h3, h4, h5, h6, div, blockquote, pre, dt, dd, tr, th, td",
          )
          .forEach((node) => {
            node.prepend(" ");
            node.append(" ");
          });
        return copy.textContent.replace(/\s+/g, " ").trim();
      };
      const update = () => {
        const hasNotes = supported && !!notes();
        // aria-disabled keeps the button hoverable and focusable so its tooltip explains why.
        button.setAttribute("aria-disabled", String(!hasNotes));
        const label = !supported
          ? labels.unsupported
          : !hasNotes
            ? labels.empty
            : utterance
              ? labels.stop
              : labels.read;
        button.setAttribute("aria-label", label);
        button.title = label;
        icon.classList.toggle("read-aloud-icon-stop", !!utterance);
        button.setAttribute("aria-pressed", String(!!utterance));
      };
      const stop = () => {
        if (utterance) {
          // Its end and error listeners ignore an utterance that is no longer current.
          utterance = null;
          synth.cancel();
        }
        update();
      };
      /** @param {MouseEvent} event */
      const click = (event) => {
        event.stopPropagation();
        if (utterance) {
          stop();
          return;
        }
        const text = notes();
        if (!supported || !text) {
          status.textContent = button.title;
          return;
        }
        status.textContent = "";
        utterance = new SpeechSynthesisUtterance(text);
        utterance.lang =
          options.lang ||
          deck.getCurrentSlide().closest("[lang]")?.getAttribute("lang") ||
          document.documentElement.lang ||
          "en";
        const rate = options.rate ?? 1;
        utterance.rate =
          typeof rate === "number" && Number.isFinite(rate)
            ? Math.min(10, Math.max(0.1, rate))
            : 1;
        // Query at click time: voices may load asynchronously after initialisation.
        const voice = synth
          .getVoices()
          .find((item) => item.name === options.voice);
        if (voice) utterance.voice = voice;
        const current = utterance;
        current.addEventListener("end", () => {
          if (utterance !== current) return;
          utterance = null;
          update();
        });
        const fail = () => {
          if (utterance !== current) return;
          utterance = null;
          status.textContent = labels.error;
          update();
        };
        current.addEventListener("error", fail);
        update();
        try {
          synth.speak(current);
        } catch {
          fail();
        }
      };
      button.addEventListener("click", click);
      // Keep native button activation without triggering Reveal's navigation keys.
      button.addEventListener("keydown", (event) => {
        if (event.key === " " || event.key === "Enter") event.stopPropagation();
      });
      const events = ["slidechanged", "overviewshown", "paused"];
      for (const event of events) deck.on(event, stop);
      deck.on("ready", update);
      window.addEventListener("pagehide", stop);
      update();
      cleanup = () => {
        stop();
        for (const event of events) deck.off(event, stop);
        deck.off("ready", update);
        window.removeEventListener("pagehide", stop);
        button.remove();
        status.remove();
      };
    },
    destroy() {
      cleanup?.();
    },
  };
};
