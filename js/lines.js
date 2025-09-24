// File: lines.js (PHIÊN BẢN ĐƯỢC ĐIỀU KHIỂN)

const linesSketch = ( p ) => {

  const SIDES = 16;
  const SIDES2 = 16;
  
  let animationState = 'IDLE'; 
  let animationProgress = 0;
  let isExpanding = false;
  const animationSpeed = 0.015;
  
  let testLinesOffset = 0;
  let testLinesAlpha = 255; // Bắt đầu hiển thị
  const FADE_SPEED = 15;
  let testLines2Alpha = 0;

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.angleMode(p.DEGREES);
  };

  p.draw = function() {
    p.clear();
    updateBasedOnState();
  };

  // ==========================================================
  // << PHẦN THAY ĐỔI QUAN TRỌNG >>
  // ==========================================================

  /**
   * "Công tắc" công khai. File bên ngoài sẽ gọi hàm này.
   * Nó sẽ tự động xử lý việc bắt đầu hoặc reset chu trình.
   */
  p.triggerCycle = function() {
    if (animationState === 'IDLE') {
      animationState = 'ANIMATING';
      isExpanding = true;
    } 
    else if (animationState === 'FINISHED') {
      animationState = 'IDLE';
    }
  };

  /**
   * Hàm công khai để file bên ngoài có thể hỏi trạng thái hiện tại.
   * @returns {'IDLE'|'ANIMATING'|'FINISHED'} Trạng thái hiện tại.
   */
  p.getState = function() {
    return animationState;
  }

  // Hàm keyPressed đã được XÓA khỏi đây.

  // ==========================================================
  // CÁC HÀM CÒN LẠI GIỮ NGUYÊN
  // ==========================================================

  function updateBasedOnState() {
    if (animationState === 'IDLE') {
      testLinesAlpha = p.min(testLinesAlpha + FADE_SPEED, 255);
      testLines2Alpha = p.max(testLines2Alpha - FADE_SPEED, 0);
      testLinesOffset += 0.5;
    } 
    else if (animationState === 'ANIMATING') {
      testLinesAlpha = p.max(testLinesAlpha - FADE_SPEED, 0);
      testLines2Alpha = p.min(testLines2Alpha + FADE_SPEED, 255);

      if (isExpanding) {
        animationProgress = p.min(animationProgress + animationSpeed, 1.0);
        if (animationProgress >= 1.0) { isExpanding = false; }
      } else {
        animationProgress = p.max(animationProgress - animationSpeed, 0.0);
        if (animationProgress <= 0.0) { animationState = 'FINISHED'; }
      }
    }
    else if (animationState === 'FINISHED') {
      testLinesAlpha = p.max(testLinesAlpha - FADE_SPEED, 0);
      testLines2Alpha = p.max(testLines2Alpha - FADE_SPEED, 0);
    }
    
    testLines(testLinesOffset, testLinesAlpha);

    const maxLineLength = p.sqrt(p.pow(p.width / 2, 2) + p.pow(p.height / 2, 2));
    const currentLineLength = p.lerp(0, maxLineLength, animationProgress);
    testLines2(currentLineLength, testLines2Alpha);
  }

  function gradientLine(p, x1, y1, x2, y2, color1, color2) {
    const grad = p.drawingContext.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, color1);
    grad.addColorStop(1, color2);
    p.drawingContext.strokeStyle = grad;
    p.line(x1, y1, x2, y2);
  }

  function testLines(offset, alpha) {
    if (alpha <= 0) return;
    const lineLength = p.sqrt(p.pow(p.width / 2, 2) + p.pow(p.height / 2, 2));
    let colorStart = p.color(255, 255, 255);
    let colorEnd = p.color(255, 255, 255);
    const alphaCSS = alpha / 255.0;
    const colorStartString = `rgba(${p.red(colorStart)}, ${p.green(colorStart)}, ${p.blue(colorStart)}, ${alphaCSS})`;
    const colorEndString = `rgba(${p.red(colorEnd)}, ${p.green(colorEnd)}, ${p.blue(colorEnd)}, ${alphaCSS})`;
    p.noFill(); p.push();
    p.translate(p.width / 2, p.height / 2);
    p.strokeWeight(1);
    p.drawingContext.setLineDash([100, 5, 10, 5, 10, 5, 10, 5, 90, 0]);
    p.drawingContext.lineDashOffset = -offset;
    const angle = 360 / SIDES;
    for (let i = 0; i < SIDES; i++) {
      p.push(); p.rotate(angle * i);
      gradientLine(p, 0, 0, lineLength, 0, colorStartString, colorEndString);
      p.pop();
    }
    p.drawingContext.setLineDash([]);
    p.pop();
  }

  function testLines2(currentLength, alpha) {
    if (alpha <= 0 || currentLength <= 0) return;
    const colorStart = p.color(255, 255, 255);
    const colorEnd = p.color(156, 194, 255);
    const alphaCSS = alpha / 255.0;
    const colorStartString = `rgba(${p.red(colorStart)}, ${p.green(colorStart)}, ${p.blue(colorStart)}, ${alphaCSS})`;
    const colorEndString = `rgba(${p.red(colorEnd)}, ${p.green(colorEnd)}, ${p.blue(colorEnd)}, ${alphaCSS})`;
    const angle = 360 / SIDES2;
    p.noFill(); p.push();
    p.translate(p.width / 2, p.height / 2);
    p.rotate(angle / 2);
    p.strokeWeight(2);
    p.drawingContext.setLineDash([100, 5, 15, 20, 15, 20, 15, 20, 90, 0]);
    p.drawingContext.lineDashOffset = -p.frameCount * 5;
    for (let i = 0; i < SIDES2; i++) {
      p.push(); p.rotate(angle * i);
      gradientLine(p, 0, 0, currentLength, 0, colorStartString, colorEndString);
      p.pop();
    }
    p.drawingContext.setLineDash([]);
    p.pop();
  }
  
   p.windowResized = function() {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
  }
};