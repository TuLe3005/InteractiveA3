const backgroundSketch = ( p ) => {

  let color1, color2, color3, color4;

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight).parent('main-sketch-container');
    color1 = p.color(46, 1, 77);
    color2 = p.color(13, 17, 164);
    color3 = p.color(13, 17, 164);
    color4 = p.color(124, 138, 221);
    p.noLoop();
  };
  
  p.draw = function() {
    p.noFill();
    for (let y = 0; y < p.height; y++) {
      let inter = p.map(y, 0, p.height, 0, 1);
      let c;

      // === KHU VỰC THAY ĐỔI ===
      // Tăng các giá trị này để "đẩy" vùng chuyển màu tương ứng xuống dưới
      const stop1 = 0.33; // Ranh giới giữa c1->c2 và c2->c3
      const stop2 = 0.5;  // Ranh giới giữa c2->c3 và c3->c4 (ĐÃ TĂNG TỪ 0.66 LÊN 0.8)

      if (inter < stop1) {
        let step = p.map(inter, 0, stop1, 0, 1);
        c = p.lerpColor(color1, color2, step);
      } else if (inter < stop2) {
        let step = p.map(inter, stop1, stop2, 0, 1);
        c = p.lerpColor(color2, color3, step);
      } else {
        let step = p.map(inter, stop2, 1, 0, 1);
        c = p.lerpColor(color3, color4, step);
      }
      
      p.stroke(c);
      p.line(0, y, p.width, y);
    }
  };

  p.windowResized = function() {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    p.redraw(); 
  };

};

new p5(backgroundSketch);