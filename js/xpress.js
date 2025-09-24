// File: xpress.js (BỘ NÃO ĐIỀU KHIỂN CHÍNH - PHIÊN BẢN ĐÃ SỬA LỖI)

const zoomControllerSketch = ( p ) => {

  // Biến để lưu "kết nối" tới các instance
  let linesInstance;
  let ellipseInstance;
  
  // Biến này để theo dõi trạng thái BẬT/TẮT của các hiệu ứng chính
  let isMainAnimationActive = false;

  p.setup = function() {
    p.noCanvas();
    
    // --- KHỞI TẠO CÁC MODULE ANIMATION ---
    // << LỖI ĐÃ ĐƯỢC XÓA TẠI ĐÂY >> 
    // Dòng "MandalaApp.create" đã bị xóa khỏi đây để tránh khởi tạo trùng lặp.
    // slider.js sẽ là nơi duy nhất khởi tạo Mandala.
    
    if (typeof linesSketch === 'function') { linesInstance = new p5(linesSketch, 'overlay-sketch-container'); }
    if (typeof ellipseSketch === 'function') { ellipseInstance = new p5(ellipseSketch); }

    // Lắng nghe Swiper để đồng bộ màu cho ellipse
    listenToSwiperForColor();
  };

  // Hàm lắng nghe Swiper để cập nhật màu cho Ellipse
  function listenToSwiperForColor() {
    if (window.mySwiper) {
      if (ellipseInstance) { ellipseInstance.setColor(window.mySwiper.realIndex); }
      window.mySwiper.on('slideChange', () => {
        if (ellipseInstance) { ellipseInstance.setColor(window.mySwiper.realIndex); }
      });
    } else {
      setTimeout(listenToSwiperForColor, 100);
    }
  }

  /**
   * Hàm này sẽ điều khiển các hiệu ứng chính (zoom, mandala, ellipse).
   */
  p.keyPressed = function() {
    // Chỉ phản hồi với phím 'x'
    if (p.key === 'x' || p.key === 'X') {
      
      // Lật trạng thái BẬT/TẮT của animation chính
      isMainAnimationActive = !isMainAnimationActive;

      // --- RA LỆNH CHO CÁC HIỆU ỨNG CHÍNH ---
      const shouldShow = isMainAnimationActive;
      document.getElementById('mandala-container')?.classList.toggle('visible', shouldShow);
      document.querySelector('.swiper-slide-active')?.classList.toggle('zoomed', shouldShow);
      document.body.classList.toggle('animation-active', shouldShow);
      if (ellipseInstance) {
        ellipseInstance.toggle(shouldShow);
      }
      document.querySelector('.poem-description')?.classList.toggle('visible', shouldShow);
    }
  };

  /**
   * Hàm này CHỈ điều khiển hiệu ứng đường kẻ (lines).
   */
  p.mousePressed = function() {
    // Ra lệnh cho lines.js tự lật trạng thái của nó
    if (linesInstance) {
      linesInstance.triggerCycle();
    }
  };
};

document.addEventListener('DOMContentLoaded', function() {
    new p5(zoomControllerSketch);
});