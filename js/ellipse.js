// File: js/ellipse.js (MODULE NÂNG CẤP VỚI 3 VẦNG SÁNG)

const ellipseSketch = (p) => {

  // --- BIẾN QUẢN LÝ VẦNG SÁNG ELLIPSE ---
  
  // << THAY ĐỔI: Thêm 2 bảng màu cho 2 vầng sáng mới >>
  let CENTER_ELLIPSE_COLORS = [];
  let LEFT_ELLIPSE_COLORS = [];
  let RIGHT_ELLIPSE_COLORS = [];

  let activeColorIndex = 0;
  
  // Các biến điều khiển animation này sẽ được DÙNG CHUNG cho cả 3 vầng sáng
  let ellipseAlpha = 0;
  const fadeSpeed = 8;
  let shouldShow = false;
  const FADE_IN_DELAY_FRAMES = 150; 
  let delayTimer = 0;
  

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight).parent('ellipse-sketch-container');

    // Bảng màu cho vầng sáng TRUNG TÂM (giữ nguyên)
    CENTER_ELLIPSE_COLORS = [
      p.color(169, 193, 255), // Devas
      p.color(71, 99, 254),   // Manusya
      p.color(71, 99, 254),   // Asura
      p.color(37, 35, 135),   // Naraka
      p.color(26, 26, 98),    // Preta
      p.color(0, 0, 0)        // Tiryagyoni
    ];

    // << BỔ SUNG: Bảng màu cho vầng sáng BÊN TRÁI >>
    // (Gam màu lạnh hơn, tượng trưng cho lý trí, quy tắc)
    LEFT_ELLIPSE_COLORS = [
      p.color(0, 150, 255), // Devas - Xanh bạc hà sáng
      p.color(0, 150, 255),   // Manusya - Xanh da trời
      p.color(0, 150, 255), // Asura - Tím Lavender
      p.color(50, 0, 50),    // Naraka - Tím đậm
      p.color(50, 0, 50),     // Preta - Tím than
      p.color(50, 0, 50)     // Tiryagyoni - Xám đen
    ];

    // << BỔ SUNG: Bảng màu cho vầng sáng BÊN PHẢI >>
    // (Gam màu nóng hơn, tượng trưng cho cảm xúc, nghiệp báo)
    RIGHT_ELLIPSE_COLORS = [
      p.color(255, 230, 150), // Devas - Vàng kim
      p.color(255, 180, 50),  // Manusya - Cam
      p.color(255, 100, 100), // Asura - Đỏ cam
      p.color(200, 0, 0),     // Naraka - Đỏ máu
      p.color(130, 0, 0),     // Preta - Đỏ bầm
      p.color(50, 0, 50)      // Tiryagyoni - Nâu đen
    ];
  };

  p.draw = function() {
    p.clear();
    updateFade();
    drawAllEllipses(); // Đổi tên hàm để rõ nghĩa hơn
  };

  // --- HÀM CÔNG KHAI ĐỂ XPRESS.JS ĐIỀU KHIỂN (Không thay đổi) ---
  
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

  // --- CÁC HÀM HỖ TRỢ ---

  // Hàm này không đổi, nó điều khiển độ mờ chung của cả 3 vầng sáng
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
  
  // << THAY ĐỔI: Hàm draw() cũ được nâng cấp thành drawAllEllipses() >>
  function drawAllEllipses() {
    if (ellipseAlpha <= 0) return;

    // Lấy màu hiện tại từ cả 3 bảng màu
    const centerColor = CENTER_ELLIPSE_COLORS[activeColorIndex];
    const leftColor = LEFT_ELLIPSE_COLORS[activeColorIndex];
    const rightColor = RIGHT_ELLIPSE_COLORS[activeColorIndex];

    // Vẽ vầng sáng TRUNG TÂM
    _drawSingleEllipse(p.width / 2, p.height / 2, p.width * 0.3, p.height * 0.3, centerColor);
    
    // Vẽ vầng sáng BÊN TRÁI
    _drawSingleEllipse(p.width * 0.15, p.height / 2, p.width * 0.25, p.height * 0.25, leftColor);
    
    // Vẽ vầng sáng BÊN PHẢI
    _drawSingleEllipse(p.width * 0.85, p.height / 2, p.width * 0.25, p.height * 0.25, rightColor);

    p.drawingContext.filter = 'none'; // Reset filter một lần cuối cùng
  }
  
  // << BỔ SUNG: Hàm trợ giúp để tránh lặp code >>
  // Hàm này sẽ vẽ một vầng sáng tại vị trí và màu sắc được chỉ định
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