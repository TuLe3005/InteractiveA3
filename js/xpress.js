const zoomControllerSketch = ( p ) => {
  let linesInstance;
  let ellipseInstance;
  let isMainAnimationActive = false;

  p.setup = function() {
    p.noCanvas();
    if (typeof linesSketch === 'function') { linesInstance = new p5(linesSketch, 'overlay-sketch-container'); }
    if (typeof ellipseSketch === 'function') { ellipseInstance = new p5(ellipseSketch); }
    listenToSwiperForColor();
  };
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
  p.keyPressed = function() {
    if (p.key === 'x' || p.key === 'X') {
      isMainAnimationActive = !isMainAnimationActive;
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
  p.mousePressed = function() {
    if (linesInstance) {
      linesInstance.triggerCycle();
    }
  };
};

document.addEventListener('DOMContentLoaded', function() {
    new p5(zoomControllerSketch);
});