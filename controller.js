function hsv2rgb(h, s, v) {
  // sとvは 0~1 の範囲に正規化されている前提
  let c = v * s; // 彩度と明度から最大の差（chroma）
  let x = c * (1 - Math.abs(((h / 60) % 2) - 1)); // 補助値
  let m = v - c; // 最小値を補正するオフセット

  let r1, g1, b1;

  if (0 <= h && h < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (60 <= h && h < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (120 <= h && h < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (180 <= h && h < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (240 <= h && h < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  // 0~1の範囲で求まった値を0~255にスケーリング
  let r = Math.round((r1 + m) * 255);
  let g = Math.round((g1 + m) * 255);
  let b = Math.round((b1 + m) * 255);

  return [r, g, b];
}

function rgb2hex(r, g, b) {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function calcSV(x, y, width, height) {
  let s = x / width;
  let v = y / height;
  return [s, v];
}

function drawGradientWithHue(hue) {
  let canvas = document.getElementById("colorpicker");
  let ctx;
  if (canvas.getContext) {
    ctx = canvas.getContext("2d");
  }
  let w = canvas.width;
  let h = canvas.height;

  let imageData = ctx.createImageData(w, h);
  let data = imageData.data;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let [s, v] = calcSV(x, h - y, w, h);
      let rgb = hsv2rgb(hue, s, v);

      let i = (y * w + x) * 4;
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = 255; // Alpha値
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

window.onload = function () {
  let hsv = { h: 0, s: 0.0, v: 1.0 };

  let canvas = document.getElementById("colorpicker");
  let knob = document.getElementById("picker-knob");
  let hueSlider = document.getElementById("hue-slider");
  let hexTextInput = document.getElementById("hex-text-input");
  let hexCopyBtn = document.getElementById("hex-text-copy-btn");
  if (!canvas) {
    console.error("Canvas not found");
    return;
  }
  canvas.addEventListener("pointerdown", canvasInputHandlar);
  canvas.addEventListener("pointermove", canvasInputHandlar);
  hexCopyBtn.addEventListener("click", hexCopy2Clipboard);
  hueSlider.addEventListener("input", onInputHueSlider);

  let width = canvas.width;
  let height = canvas.height;

  hueSlider.style.width = width + "px";

  updateColor();

  function updateColor() {
    let rgb = hsv2rgb(hsv.h, hsv.s, hsv.v);
    hexTextInput.value = rgb2hex(rgb[0], rgb[1], rgb[2]);
    setKnobColor(hsv.h, hsv.s, hsv.v);
    setSliderKnobColor(hsv.h);
  }

  function setKnobColor(hue, s, v) {
    let rgb = hsv2rgb(hue, s, v);
    knob.style.setProperty("--knob-color", rgb2hex(rgb[0], rgb[1], rgb[2]));
  }

  function setSliderKnobColor(hue) {
    document.documentElement.style.setProperty(
      "--slider-knob-background--hue",
      hue
    );
  }

  function onInputHueSlider(e) {
    // console.log(`hue: ${e.target.value}`);
    hsv.h = e.target.value;
    drawGradientWithHue(hsv.h);
    updateColor();
  }

  function canvasInputHandlar(e) {
    canvas.setPointerCapture(e.pointerId);
    let x = Math.round(e.offsetX);
    let y = Math.round(e.offsetY);

    x = Math.min(width - 1, Math.max(0, x));
    y = Math.min(height - 1, Math.max(0, y));

    if (e.buttons === 1) {
      // 左ボタンが押されている場合のみ
      // console.log(`x ${x}, y ${y}`);
      let [s, v] = calcSV(x, height - y, width, height);
      hsv.s = s;
      hsv.v = v;
      updateColor();

      // ノブの位置を更新
      knob.style.left = x + "px";
      knob.style.top = y + "px";
    }
  }

  function hexCopy2Clipboard() {
    navigator.clipboard
      .writeText(hexTextInput.value)
      .then(() => {
        console.log("コピー：", hexTextInput.value);
      })
      .catch((error) => {
        console.error("コピーに失敗しました: ", error);
      });
  }

  drawGradientWithHue(0);
};
