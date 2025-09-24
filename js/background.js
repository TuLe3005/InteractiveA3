// File: js/background.js (Hoàn chỉnh)

const backgroundSketch = ( p ) => {

  // =============================================================
  // BIẾN QUẢN LÝ NỀN GRADIENT
  // =============================================================
  let GRADIENT_PRESETS = [];
  let activePresetIndex = 0;
  let previousPresetIndex = 0;
  let transitionProgress = 1.0;
  const transitionSpeed = 0.009;

  // =============================================================
  // BIẾN QUẢN LÝ HIỆU ỨNG FADE CỦA ELLIPSE
  // =============================================================
  let ellipseAlpha = 255; // Độ mờ hiện tại, bắt đầu là 255 (hoàn toàn rõ nét)
  const ellipseFadeSpeed = 5; // Tốc độ fade, bạn có thể tăng/giảm để nhanh/chậm hơn


  // =============================================================
  // HÀM SETUP (Chạy một lần khi bắt đầu)
  // =============================================================
  p.setup = function() {
    // Tạo canvas và đặt nó vào đúng div container
    p.createCanvas(p.windowWidth, p.windowHeight).parent('main-sketch-container');

    // Khởi tạo các bộ màu cho nền gradient
    GRADIENT_PRESETS = [
      { c1: p.color(19, 50, 255), c2: p.color(156, 194, 255), c3: p.color(156, 194, 255), c4: p.color(255, 255, 255) }, // Devas
      { c1: p.color(19, 50, 255), c2: p.color(19, 50, 255), c3: p.color(156, 194, 255), c4: p.color(255, 255, 255) }, // Manusya
      { c1: p.color(0, 7, 63), c2: p.color(19, 50, 255), c3: p.color(156, 194, 255), c4: p.color(255, 255, 255) }, // Asura
      { c1: p.color(0, 0, 0), c2: p.color(45, 57, 219), c3: p.color(45, 57, 219), c4: p.color(45, 57, 219) }, // Naraka
      { c1: p.color(0,0,0), c2: p.color(0, 0, 0), c3: p.color(45, 57, 219), c4: p.color(45, 57, 219) }, // Preta
      { c1: p.color(0, 0, 0), c2: p.color(0, 0, 0), c3: p.color(0, 0, 0), c4: p.color(45, 57, 219) }  // Tiryagyoni
    ];

    // Đợi một chút để Swiper khởi tạo xong rồi mới lắng nghe sự kiện
    setTimeout(listenToSwiper, 100);
  };
  
  // =============================================================
  // HÀM DRAW (Chạy liên tục 60 lần/giây)
  // =============================================================
  p.draw = function() {
    // Cập nhật và vẽ nền gradient
    updateAndDrawGradient();

    // Cập nhật trạng thái và vẽ ellipse mờ
    // updateEllipseFade();
    // drawBlurredEllipse();
  };

  // =============================================================
  // CÁC HÀM HỖ TRỢ
  // =============================================================

  // --- Các hàm cho NỀN GRADIENT ---
  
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
      transitionProgress = 0.0; // Reset để bắt đầu chuyển màu
    }
  }
  
  function updateAndDrawGradient() {
    if (GRADIENT_PRESETS.length === 0) return;

    // Chuyển đổi mượt mà giữa preset màu cũ và mới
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

  // --- Các hàm cho VẦNG SÁNG ELLIPSE ---

  function updateEllipseFade() {
    // Đọc trạng thái từ biến toàn cục `window.showAnimation`
    // Nếu animation đang BẬT -> mục tiêu là mờ đi (0)
    // Nếu animation đang TẮT -> mục tiêu là hiện ra (255)
    let targetAlpha = window.showAnimation ? 0 : 255;

    // Di chuyển độ mờ hiện tại về phía mục tiêu một cách mượt mà
    if (ellipseAlpha < targetAlpha) {
      ellipseAlpha = p.min(ellipseAlpha + ellipseFadeSpeed, targetAlpha);
    } else if (ellipseAlpha > targetAlpha) {
      ellipseAlpha = p.max(ellipseAlpha - ellipseFadeSpeed, targetAlpha);
    }
  }

  function drawBlurredEllipse() {
    // Tối ưu: Nếu đã hoàn toàn mờ, không cần vẽ gì cả
    if (ellipseAlpha <= 0) return;

    p.noStroke();
    // Dùng biến `ellipseAlpha` để điều khiển độ trong suốt
    p.fill(52, 52, 254, ellipseAlpha);

    // Áp dụng bộ lọc Gaussian Blur
    p.drawingContext.filter = 'blur(30px)';

    // Vẽ hình ellipse
    p.ellipse(p.width / 2, p.height / 12, 100, 50);

    // QUAN TRỌNG: Gỡ bỏ bộ lọc ngay lập tức
    p.drawingContext.filter = 'none';
  }

  // --- Hàm tiện ích ---
  
  p.windowResized = function() {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };

};

// Khởi tạo sketch
new p5(backgroundSketch);