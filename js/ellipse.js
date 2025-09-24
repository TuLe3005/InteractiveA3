const ellipseSketch = (p) => {
  let CENTER_ELLIPSE_COLORS = [];
  let LEFT_ELLIPSE_COLORS = [];
  let RIGHT_ELLIPSE_COLORS = [];

  let activeColorIndex = 0;

  let ellipseAlpha = 0;
  const fadeSpeed = 8;
  let shouldShow = false;
  const FADE_IN_DELAY_FRAMES = 150; 
  let delayTimer = 0;
  

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight).parent('ellipse-sketch-container');

    CENTER_ELLIPSE_COLORS = [
      p.color(169, 193, 255), // Devas
      p.color(71, 99, 254),   // Manusya
      p.color(71, 99, 254),   // Asura
      p.color(37, 35, 135),   // Naraka
      p.color(26, 26, 98),    // Preta
      p.color(0, 0, 0)        // Tiryagyoni
    ];

    LEFT_ELLIPSE_COLORS = [
      p.color(0, 150, 255), // Devas 
      p.color(0, 150, 255),   // Manusya 
      p.color(0, 150, 255), // Asura 
      p.color(50, 0, 50),    // Naraka 
      p.color(50, 0, 50),     // Preta
      p.color(50, 0, 50)     // Tiryagyoni 
    ];
    RIGHT_ELLIPSE_COLORS = [
      p.color(255, 230, 150), // Devas 
      p.color(255, 180, 50),  // Manusya
      p.color(255, 100, 100), // Asura 
      p.color(200, 0, 0),     // Naraka 
      p.color(130, 0, 0),     // Preta 
      p.color(50, 0, 50)      // Tiryagyoni 
    ];
  };

  p.draw = function() {
    p.clear();
    updateFade();
    drawAllEllipses(); 
  };
  
  p.toggle = function(show) {
    if (show && !shouldShow) {
      delayTimer = FADE_IN_DELAY_FRAMES;
    }
    else if (!show) {
      delayTimer = 0;
    }
    shouldShow = show;
  };

  p.setColor = function(index) {
    if (index >= 0 && index < CENTER_ELLIPSE_COLORS.length) {
      activeColorIndex = index;
    }
  };

  function updateFade() {
    if (delayTimer > 0) {
      delayTimer--;
    }

    let targetAlpha = 0;

    if (shouldShow && delayTimer <= 0) {
      targetAlpha = 255;
    }

    if (ellipseAlpha < targetAlpha) {
      ellipseAlpha = p.min(ellipseAlpha + fadeSpeed, targetAlpha);
    } else if (ellipseAlpha > targetAlpha) {
      ellipseAlpha = p.max(ellipseAlpha - fadeSpeed, targetAlpha);
    }
  }
  
  function drawAllEllipses() {
    if (ellipseAlpha <= 0) return;

    const centerColor = CENTER_ELLIPSE_COLORS[activeColorIndex];
    const leftColor = LEFT_ELLIPSE_COLORS[activeColorIndex];
    const rightColor = RIGHT_ELLIPSE_COLORS[activeColorIndex];

    _drawSingleEllipse(p.width / 2, p.height / 2, p.width * 0.3, p.height * 0.3, centerColor);
    
    _drawSingleEllipse(p.width * 0.15, p.height / 2, p.width * 0.25, p.height * 0.25, leftColor);

    _drawSingleEllipse(p.width * 0.85, p.height / 2, p.width * 0.25, p.height * 0.25, rightColor);

    p.drawingContext.filter = 'none';
  }
  
  function _drawSingleEllipse(x, y, w, h, baseColor) {
    const finalColor = p.color(p.red(baseColor), p.green(baseColor), p.blue(baseColor), ellipseAlpha);
    p.noStroke();
    p.fill(finalColor);
    p.drawingContext.filter = 'blur(200px)';
    p.ellipse(x, y, w, h);
  }

  p.windowResized = function() {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };
};