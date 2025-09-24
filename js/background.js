const backgroundSketch = ( p ) => {
  let GRADIENT_PRESETS = [];
  let activePresetIndex = 0;
  let previousPresetIndex = 0;
  let transitionProgress = 1.0;
  const transitionSpeed = 0.009;

  let ellipseAlpha = 255; 
  const ellipseFadeSpeed = 5; 

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight).parent('main-sketch-container');
    GRADIENT_PRESETS = [
      { c1: p.color(19, 50, 255), c2: p.color(156, 194, 255), c3: p.color(156, 194, 255), c4: p.color(255, 255, 255) }, // Devas
      { c1: p.color(19, 50, 255), c2: p.color(19, 50, 255), c3: p.color(156, 194, 255), c4: p.color(255, 255, 255) }, // Manusya
      { c1: p.color(0, 7, 63), c2: p.color(19, 50, 255), c3: p.color(156, 194, 255), c4: p.color(255, 255, 255) }, // Asura
      { c1: p.color(0, 0, 0), c2: p.color(45, 57, 219), c3: p.color(45, 57, 219), c4: p.color(45, 57, 219) }, // Naraka
      { c1: p.color(0,0,0), c2: p.color(0, 0, 0), c3: p.color(45, 57, 219), c4: p.color(45, 57, 219) }, // Preta
      { c1: p.color(0, 0, 0), c2: p.color(0, 0, 0), c3: p.color(0, 0, 0), c4: p.color(45, 57, 219) }  // Tiryagyoni
    ];
    setTimeout(listenToSwiper, 100);
  };
  p.draw = function() {
    updateAndDrawGradient();
  };
  
  function listenToSwiper() {
    if (window.mySwiper) {
      activePresetIndex = previousPresetIndex = window.mySwiper.realIndex;
      window.mySwiper.on('slideChange', () => changeBackgroundToIndex(window.mySwiper.realIndex));
    } else {
      setTimeout(listenToSwiper, 100);
    }
  }

  function changeBackgroundToIndex(targetIndex) {
    if (targetIndex !== activePresetIndex) {
      previousPresetIndex = activePresetIndex;
      activePresetIndex = targetIndex;
      transitionProgress = 0.0;
    }
  }
  
  function updateAndDrawGradient() {
    if (GRADIENT_PRESETS.length === 0) return;
    if (transitionProgress < 1.0) {
      transitionProgress = p.min(transitionProgress + transitionSpeed, 1.0);
    }

    const prev = GRADIENT_PRESETS[previousPresetIndex];
    const active = GRADIENT_PRESETS[activePresetIndex];
    const currentColors = {
      c1: p.lerpColor(prev.c1, active.c1, transitionProgress),
      c2: p.lerpColor(prev.c2, active.c2, transitionProgress),
      c3: p.lerpColor(prev.c3, active.c3, transitionProgress),
      c4: p.lerpColor(prev.c4, active.c4, transitionProgress)
    };
    gradientCanvas(currentColors);
  }

  function gradientCanvas(preset) {
    p.noFill();
    for (let y = 0; y < p.height; y++) {
      let inter = p.map(y, 0, p.height, 0, 1);
      let c;
      if (inter < 0.33) c = p.lerpColor(preset.c1, preset.c2, p.map(inter, 0, 0.33, 0, 1));
      else if (inter < 0.66) c = p.lerpColor(preset.c2, preset.c3, p.map(inter, 0.33, 0.66, 0, 1));
      else c = p.lerpColor(preset.c3, preset.c4, p.map(inter, 0.66, 1, 0, 1));
      p.stroke(c);
      p.line(0, y, p.width, y);
    }
  }

  function updateEllipseFade() {
    let targetAlpha = window.showAnimation ? 0 : 255;
    if (ellipseAlpha < targetAlpha) {
      ellipseAlpha = p.min(ellipseAlpha + ellipseFadeSpeed, targetAlpha);
    } else if (ellipseAlpha > targetAlpha) {
      ellipseAlpha = p.max(ellipseAlpha - ellipseFadeSpeed, targetAlpha);
    }
  }

  function drawBlurredEllipse() {
    if (ellipseAlpha <= 0) return;

    p.noStroke();
    p.fill(52, 52, 254, ellipseAlpha);
    p.drawingContext.filter = 'blur(30px)';
    p.ellipse(p.width / 2, p.height / 12, 100, 50);
    p.drawingContext.filter = 'none';
  }
  
  p.windowResized = function() {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };

};

new p5(backgroundSketch);