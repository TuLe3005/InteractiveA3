document.addEventListener('DOMContentLoaded', function() {

    // 
    /**
     * @param {number} index 
     */
    function syncPoemWithSlide(index) {
        const allGates = document.querySelectorAll('.poem-description > div');
        allGates.forEach(gate => {
            gate.classList.remove('active');
        });
        if (allGates[index]) {
            allGates[index].classList.add('active');
        }
    }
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
    imageSwiper.controller.control = textSwiper;
    textSwiper.controller.control = imageSwiper;
    
    window.mySwiper = imageSwiper;
    if (!window.MandalaApp || typeof window.MandalaApp.create !== 'function') {
        console.error('MandalaApp is not loaded. Make sure mandala.js is included before slider.js');
        return;
    }

    const initialMandalaType = imageSwiper.realIndex; 
    window.showAnimation = true; 
    const mandalaInstance = window.MandalaApp.create('mandala-container', initialMandalaType);
    imageSwiper.on('slideChange', function () {
      const newMandalaType = this.realIndex;
      if (mandalaInstance) {
        mandalaInstance.changeMandalaType(newMandalaType);
      }
      syncPoemWithSlide(newMandalaType);
    });
    syncPoemWithSlide(imageSwiper.realIndex);

});