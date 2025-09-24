// ===================================================================
// FILE: slider.js (Phiên bản cuối cùng đã tích hợp điều khiển Poem)
// Khởi tạo Swiper, điều khiển Mandala và đồng bộ hóa Poem.
// File này PHẢI được nạp sau file mandala.js
// ===================================================================

document.addEventListener('DOMContentLoaded', function() {

    // --- HÀM MỚI: Dùng để đồng bộ bài thơ với slide hiện tại ---
    /**
     * @param {number} index Chỉ số của slide đang hoạt động.
     */
    function syncPoemWithSlide(index) {
        // Lấy tất cả các "cổng" thơ bên trong khung chứa
        const allGates = document.querySelectorAll('.poem-description > div');
        
        // Bước 1: Ẩn tất cả các cổng trước để reset trạng thái
        allGates.forEach(gate => {
            gate.classList.remove('active');
        });

        // Bước 2: Chỉ hiển thị cổng tương ứng với chỉ số slide
        // Ví dụ: index = 0 -> allGates[0] (tức là .gate1) sẽ được active
        if (allGates[index]) {
            allGates[index].classList.add('active');
        }
    }

    // --- 1. Khởi tạo các Swiper ---
    const imageSwiper = new Swiper('.swiper', {
        effect: 'creative',
        grabCursor: true,
        speed: 3000,
        creativeEffect: {
            progressMultiplier: 1.5,
            shadowPerProgress: true,
            prev: { origin: 'bottom center', translate: [0, 0, -200], rotate: [0, 0, -120], opacity: 0, },
            next: { origin: 'bottom center', translate: [0, 0, -200], rotate: [0, 0, 120], opacity: 0, },
        },
        loop: true,
        keyboard: { enabled: true },
    });

    const textSwiper = new Swiper('.textswiper', {
        effect: 'creative',
        speed: 3000,
        creativeEffect: {
            progressMultiplier: 1.5,
            shadowPerProgress: true,
            prev: { origin: 'bottom center', translate: [0, 0, -200], rotate: [0, 0, -120], opacity: 0, },
            next: { origin: 'bottom center', translate: [0, 0, -200], rotate: [0, 0, 120], opacity: 0, },
        },
        loop: true,
    });

    // --- 2. Liên kết hai Swiper với nhau ---
    imageSwiper.controller.control = textSwiper;
    textSwiper.controller.control = imageSwiper;
    
    window.mySwiper = imageSwiper;

    // --- 3. Khởi tạo và Điều khiển Mandala ---
    if (!window.MandalaApp || typeof window.MandalaApp.create !== 'function') {
        console.error('MandalaApp is not loaded. Make sure mandala.js is included before slider.js');
        return;
    }

    const initialMandalaType = imageSwiper.realIndex; 
    window.showAnimation = true; 
    const mandalaInstance = window.MandalaApp.create('mandala-container', initialMandalaType);

    // --- 4. Đồng bộ hóa Poem và Mandala khi slide thay đổi ---
    imageSwiper.on('slideChange', function () {
      // Dùng `realIndex` để lấy chỉ số đúng kể cả khi bật `loop`
      const newMandalaType = this.realIndex;
      
      // Ra lệnh cho Mandala thay đổi hình dạng
      if (mandalaInstance) {
        mandalaInstance.changeMandalaType(newMandalaType);
      }

      // << PHẦN BỔ SUNG >>
      // Ra lệnh cho Poem thay đổi nội dung
      syncPoemWithSlide(newMandalaType);
    });

    // --- 5. << PHẦN BỔ SUNG >> Đồng bộ Poem lần đầu tiên khi tải trang ---
    // Đảm bảo bài thơ đầu tiên (.gate1) được hiển thị ngay từ đầu
    syncPoemWithSlide(imageSwiper.realIndex);

});