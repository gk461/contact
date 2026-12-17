/* VGD Technologies digital contact card: Save Contact (Android) + Save as Image */
(function () {
  "use strict";

  var body = document.body;
  var data = {
    name: body.getAttribute("data-name") || "",
    title: body.getAttribute("data-title") || "",
    company: body.getAttribute("data-company") || "VGD Technologies",
    phone: body.getAttribute("data-phone") || "",
    phoneDisplay: body.getAttribute("data-phone-display") || "",
    email: body.getAttribute("data-email") || "",
    website: body.getAttribute("data-website") || "www.vgdtechnologies.com",
    address: (body.getAttribute("data-address") || "").split("|"),
    tagline: body.getAttribute("data-tagline") || "Innovation Beyond Limits",
    imageName: body.getAttribute("data-image-name") || "contact-vgd.png",
    logo: body.getAttribute("data-logo") || "vgd-logo-ondark.svg"
  };

  /* ---------- Save Contact ---------- */
  var saveLink = document.getElementById("save-contact");
  if (saveLink && /Android/i.test(navigator.userAgent)) {
    var vcfUrl = saveLink.getAttribute("href");
    var enc = function (v) { return encodeURIComponent(v).replace(/'/g, "%27"); };
    var intentUrl = "intent:#Intent" +
      ";action=android.intent.action.INSERT" +
      ";type=vnd.android.cursor.dir/contact" +
      ";S.name=" + enc(data.name) +
      ";S.phone=" + enc(data.phone) +
      ";i.phone_type=2" +
      ";S.email=" + enc(data.email) +
      ";i.email_type=2" +
      ";S.company=" + enc(data.company) +
      ";S.job_title=" + enc(data.title) +
      ";S.postal=" + enc(data.address.join(", ")) +
      ";i.postal_type=2" +
      ";end";

    saveLink.addEventListener("click", function (e) {
      e.preventDefault();
      var left = false;
      var timer = null;
      var cleanup = function () {
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("pagehide", onHide);
        if (timer) { clearTimeout(timer); timer = null; }
      };
      var onHide = function () { left = true; cleanup(); };
      var onVis = function () { if (document.hidden) onHide(); };
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("pagehide", onHide);
      timer = setTimeout(function () {
        cleanup();
        if (!left && !document.hidden) window.location.href = vcfUrl;
      }, 1800);
      try {
        window.location.href = intentUrl;
      } catch (err) {
        cleanup();
        window.location.href = vcfUrl;
      }
    });
  }

  /* ---------- Save as Image ---------- */
  var logoPromise = null;
  function loadLogo() {
    if (!logoPromise) {
      logoPromise = new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = reject;
        img.src = data.logo;
      });
    }
    return logoPromise;
  }
  loadLogo().catch(function () {});

  function wrapText(ctx, text, maxWidth) {
    var words = text.split(/\s+/), lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

  function renderCard(logo) {
    var W = 1080, S = 1;
    // Measure first on a scratch canvas
    var scratch = document.createElement("canvas").getContext("2d");
    var rows = [
      { label: "PHONE", value: data.phoneDisplay || data.phone },
      { label: "EMAIL", value: data.email },
      { label: "WEBSITE", value: data.website },
      { label: "OFFICE", value: data.address.join(", ") }
    ];
    scratch.font = "600 40px " + FONT;
    rows.forEach(function (r) { r.lines = wrapText(scratch, r.value, W - 2 * 120 - 60); });

    var logoW = 600, logoH = logoW * (logo.naturalHeight || 122) / (logo.naturalWidth || 692);
    var y = 0;
    y += 110;                 // top padding
    y += logoH + 90;          // logo
    y += 84;                  // name
    y += 62;                  // title
    y += 56;                  // company
    y += 80;                  // tagline
    y += 70;                  // rule + gap
    var boxTop = y;
    var boxH = 50;
    rows.forEach(function (r) { boxH += 34 + r.lines.length * 52 + 30; });
    boxH += 10;
    var H = Math.round(boxTop + boxH + 110);

    var canvas = document.createElement("canvas");
    canvas.width = W * S; canvas.height = H * S;
    var ctx = canvas.getContext("2d");
    ctx.scale(S, S);

    // background
    ctx.fillStyle = "#1A1F3B";
    ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W / 2, -60, 40, W / 2, -60, 900);
    g.addColorStop(0, "rgba(0, 51, 102, 0.95)");
    g.addColorStop(1, "rgba(0, 51, 102, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#3ACC83";
    ctx.fillRect(0, 0, W, 10);

    y = 110;
    ctx.drawImage(logo, (W - logoW) / 2, y, logoW, logoH);
    y += logoH + 90;

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 80px " + FONT;
    ctx.fillText(data.name, W / 2, y + 60);
    y += 84;

    ctx.fillStyle = "#3ACC83";
    ctx.font = "600 42px " + FONT;
    ctx.fillText(data.title, W / 2, y + 42);
    y += 62;

    ctx.fillStyle = "#E8EEF6";
    ctx.font = "500 42px " + FONT;
    ctx.fillText(data.company, W / 2, y + 40);
    y += 56;

    ctx.fillStyle = "#C5D0E0";
    ctx.font = "600 28px " + FONT;
    try { ctx.letterSpacing = "5px"; } catch (e) {}
    ctx.fillText(data.tagline.toUpperCase(), W / 2 + 2, y + 44);
    try { ctx.letterSpacing = "0px"; } catch (e) {}
    y += 80;

    ctx.fillStyle = "#3ACC83";
    roundRect(ctx, W / 2 - 55, y, 110, 6, 3);
    ctx.fill();
    y += 70;

    // details box
    var bx = 80, bw = W - 160;
    roundRect(ctx, bx, y, bw, boxH, 36);
    ctx.fillStyle = "rgba(0, 51, 102, 0.45)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    var tx = bx + 60;
    var ty = y + 50;
    rows.forEach(function (r) {
      ctx.fillStyle = "#3ACC83";
      ctx.font = "700 26px " + FONT;
      try { ctx.letterSpacing = "4px"; } catch (e) {}
      ctx.fillText(r.label, tx, ty + 26);
      try { ctx.letterSpacing = "0px"; } catch (e) {}
      ty += 34;
      ctx.fillStyle = "#E8EEF6";
      ctx.font = "600 40px " + FONT;
      r.lines.forEach(function (ln) {
        ctx.fillText(ln, tx, ty + 40);
        ty += 52;
      });
      ty += 30;
    });
    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) canvas.toBlob(function (b) { resolve(b); }, "image/png");
      else {
        var d = canvas.toDataURL("image/png");
        var bin = atob(d.split(",")[1]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        resolve(new Blob([arr], { type: "image/png" }));
      }
    });
  }

  function downloadBlob(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = data.imageName;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000);
  }

  var imgBtn = document.getElementById("save-image");
  var status = document.getElementById("save-image-status");
  function setStatus(t) { if (status) status.textContent = t || ""; }

  function deliver(blob) {
    var file = null;
    try { file = new File([blob], data.imageName, { type: "image/png" }); } catch (e) { file = null; }
    var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (file && mobile && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: data.name + " - " + data.company }).then(function () {
        setStatus("");
      }, function (err) {
        if (err && err.name === "AbortError") { setStatus(""); return; }
        downloadBlob(blob);
        setStatus("");
      });
    }
    downloadBlob(blob);
    setStatus("");
    return Promise.resolve();
  }

  if (imgBtn) {
    imgBtn.addEventListener("click", function () {
      if (imgBtn.disabled) return;
      imgBtn.disabled = true;
      setStatus("Preparing image...");
      var canvas;
      loadLogo().then(function (logo) {
        canvas = renderCard(logo);
        return canvasToBlob(canvas);
      }).then(function (blob) {
        if (!blob) throw new Error("no blob");
        return deliver(blob);
      }).catch(function () {
        setStatus("Could not create the image. Please try again.");
      }).then(function () {
        imgBtn.disabled = false;
      });
    });
  }

  // Expose for testing
  window.VGDCard = { render: function () { return loadLogo().then(renderCard); }, data: data };
})();
