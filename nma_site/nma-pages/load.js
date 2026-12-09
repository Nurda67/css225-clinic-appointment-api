(() => {
  "use strict";

  const root = document.documentElement;
  const status = document.getElementById("nma-load-status");

  async function load(url) {
    const response = await fetch(url, { credentials: "same-origin" });
    if (!response.ok || !response.body) throw new Error("Missing page resource");
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).json();
  }

  Promise.all([
    load("/nma-pages/shared.bin"),
    load("/nma-pages/" + root.dataset.nmaChunk + ".bin"),
  ]).then(([dictionary, pages]) => {
    const packed = pages[Number(root.dataset.nmaIndex)];
    if (typeof packed !== "string") throw new Error("Missing page");
    const html = packed.replace(/\uE000([0-9a-z]+)\uE001/g, (_, index) => dictionary[parseInt(index, 36)]);
    document.open();
    document.write(html);
    document.close();
    if (location.hash) {
      requestAnimationFrame(() => {
        const fragment = location.hash.slice(1);
        let id;
        try { id = decodeURIComponent(fragment); } catch { id = fragment; }
        const target = document.getElementById(id) || document.getElementsByName(id)[0];
        target?.scrollIntoView();
      });
    }
  }).catch(() => {
    status.textContent = "This NMA page could not load. ";
    const link = document.createElement("a");
    link.href = "/";
    link.textContent = "NMA Home";
    status.append(link);
  });
})();

