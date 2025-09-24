// ===================================================================
// FILE: mandala.js (Phiên bản đã sửa lỗi)
// Chứa toàn bộ logic, các lớp vẽ, và bộ điều khiển cho Mandala Animation.
// Nó sẽ tạo ra một đối tượng toàn cục là `MandalaApp` với một phương thức
// là `create()` để file bên ngoài có thể khởi tạo và điều khiển animation.
// ===================================================================

(function(window) {
    'use strict';

    // ===================================================================
    // PHẦN 1: CÁC LỚP DRAWER (Họa sĩ) - KHÔNG THAY ĐỔI
    // ===================================================================

    class BaseDrawer {
        constructor(buffer) {
            if (this.constructor === BaseDrawer) {
                throw new Error("Không thể khởi tạo lớp BaseDrawer trừu tượng.");
            }
            this.buffer = buffer;
        }
        draw(ring) {
            throw new Error("Phương thức 'draw()' phải được triển khai bởi lớp con.");
        }
    }

    class FlowerStarDrawer extends BaseDrawer {
      draw(ring) {
        this.buffer.noFill();
        this.buffer.stroke(ring.currentColor);
        this.buffer.strokeWeight(1.5);
        this._drawFlowerStar(ring.valleyRadius, ring.tipRadius, ring.npoints);
      }
      _drawFlowerStar(valleyRadius, tipRadius, npoints) {
        let angle = this.buffer.TWO_PI / npoints; const curveFactor = 0.4;
        this.buffer.beginShape(); this.buffer.vertex(valleyRadius, 0);
        for (let a = 0; a < this.buffer.TWO_PI; a += angle) {
          let cVX = this.buffer.cos(a) * valleyRadius; let cVY = this.buffer.sin(a) * valleyRadius;
          let tX = this.buffer.cos(a + angle / 2) * tipRadius; let tY = this.buffer.sin(a + angle / 2) * tipRadius;
          let nVX = this.buffer.cos(a + angle) * valleyRadius; let nVY = this.buffer.sin(a + angle) * valleyRadius;
          let cpx1 = this.buffer.lerp(tX, cVX, curveFactor); let cpy1 = this.buffer.lerp(tY, cVY, curveFactor);
          let cpx2 = this.buffer.lerp(tX, nVX, curveFactor); let cpy2 = this.buffer.lerp(tY, nVY, curveFactor);
          this.buffer.bezierVertex(cpx1, cpy1, cpx2, cpy2, nVX, nVY);
        }
        this.buffer.endShape(this.buffer.CLOSE);
      }
    }

    class HexagonDrawer extends BaseDrawer {
      draw(ring) {
        this.buffer.noFill(); this.buffer.stroke(ring.currentColor); this.buffer.strokeWeight(1.5);
        const radius = ring.size / 2; this.buffer.beginShape();
        for (let i = 0; i < 6; i++) {
          let angle = this.buffer.radians(60 * i);
          let x = radius * this.buffer.cos(angle); let y = radius * this.buffer.sin(angle);
          this.buffer.vertex(x, y);
        }
        this.buffer.endShape(this.buffer.CLOSE);
      }
    }
    
    class TriangleSpiralDrawer extends BaseDrawer {
      draw(ring) {
        this.buffer.noFill(); this.buffer.stroke(ring.currentColor); this.buffer.strokeWeight(1.5);
        const angleStep = this.buffer.TWO_PI / ring.numTriangles;
        for (let j = 0; j < ring.numTriangles; j++) {
          this.buffer.push(); this.buffer.rotate(angleStep * j);
          this._drawSingleTriangle(ring.innerRadius, ring.outerRadius, ring.triangleWidth);
          this.buffer.pop();
        }
      }
      _drawSingleTriangle(innerR, outerR, tWidth) {
        this.buffer.beginShape();
        this.buffer.vertex(-tWidth / 2, -innerR); this.buffer.vertex(0, -outerR); this.buffer.vertex(tWidth / 2, -innerR);
        this.buffer.endShape();
      }
    }

    class ConcentricPetalDrawer extends BaseDrawer {
        draw(ring) {
            this.buffer.noFill(); this.buffer.stroke(ring.currentColor); this.buffer.strokeWeight(1.5);
            const size = ring.size, topY = -size, bottomY = size, petalWidth = size * 1.5, controlPointY = -size * 0.1;
            this.buffer.beginShape();
            this.buffer.vertex(0, bottomY);
            this.buffer.quadraticVertex(-petalWidth, controlPointY, 0, topY);
            this.buffer.quadraticVertex(petalWidth, controlPointY, 0, bottomY);
            this.buffer.endShape(this.buffer.CLOSE);
        }
    }

    class FlowerAndFrameDrawer extends BaseDrawer {
        draw(ring) {
            this.buffer.noFill(); this.buffer.stroke(ring.currentColor); this.buffer.strokeWeight(1.5);
            if (ring.shapeType === 'circle') { this.buffer.ellipse(0, 0, ring.size, ring.size); } 
            else if (ring.shapeType === 'petal') {
                 const anglePetals = this.buffer.TWO_PI / ring.numPetals;
                 for (let i = 0; i < ring.numPetals; i++) {
                    this.buffer.push(); this.buffer.rotate(anglePetals * i); this._drawSingleOuterPetal(); this.buffer.pop();
                 }
            }
        }
        _drawSingleOuterPetal() {
            this.buffer.beginShape();
            this.buffer.vertex(-60, -233); this.buffer.quadraticVertex(-100, -250, 0, -300); this.buffer.quadraticVertex(100, -250, 60, -233);
            this.buffer.endShape();
        }
    }

    class DiamondDrawer extends BaseDrawer {
        draw(ring) {
            this.buffer.noFill(); this.buffer.stroke(ring.currentColor); this.buffer.strokeWeight(1.5);
            this.buffer.rectMode(this.buffer.CENTER);
            this.buffer.push(); this.buffer.rotate(this.buffer.QUARTER_PI); this.buffer.rect(0, 0, ring.size, ring.size); this.buffer.pop();
        }
    }

    // ===================================================================
    // PHẦN 2: BỘ ĐIỀU KHIỂN MÀU SẮC (Color Controller) - KHÔNG THAY ĐỔI
    // ===================================================================
    class ColorController {
      constructor(buffer, rings, targetColor) {
        this.buffer = buffer; this.rings = rings; this.targetColor = targetColor;
        this.WAVE_DURATION = 35; this.HOLD_DURATION = 8; this.FADE_DURATION = 15; this.PAUSE_DURATION = 10;
        this.totalLoopFrames = this.WAVE_DURATION + this.HOLD_DURATION + this.FADE_DURATION + this.PAUSE_DURATION;
        this.activationThreshold = 0.0005; this.deactivationThreshold = 0.0004;
        this.animationFrameCounter = 0; this.isColorAnimationActive = false;
      }
      update(userVelocity) {
        const absUserVelocity = Math.abs(userVelocity);
        if (absUserVelocity > this.activationThreshold) { this.isColorAnimationActive = true; } 
        else if (absUserVelocity < this.deactivationThreshold) { this.isColorAnimationActive = false; }
        if (this.isColorAnimationActive) { this._runColorTimeline(); } 
        else { this._resetAllRingColors(); this.animationFrameCounter = 0; }
      }
      _runColorTimeline() {
        this.animationFrameCounter = (this.animationFrameCounter + 1) % this.totalLoopFrames;
        const waveEnd = this.WAVE_DURATION, holdEnd = waveEnd + this.HOLD_DURATION, fadeEnd = holdEnd + this.FADE_DURATION;
        const highlightPosition = this.buffer.map(this.animationFrameCounter, 0, waveEnd, 0, this.rings.length - 1);
        const highlightSpread = 1;
        const timeIntoFade = this.animationFrameCounter - holdEnd;
        const fadeAmount = this.buffer.map(timeIntoFade, 0, this.FADE_DURATION, 1, 0);
        for (let i = 0; i < this.rings.length; i++) {
          if (this.animationFrameCounter < waveEnd) {
            const distance = Math.abs(i - highlightPosition);
            let lerpAmount = (distance < highlightSpread) ? this.buffer.map(distance, 0, highlightSpread, 1, 0) : 0;
            this.rings[i].currentColor = this.buffer.lerpColor(this.rings[i].originalColor, this.targetColor, this.buffer.constrain(lerpAmount, 0, 1));
          } else if (this.animationFrameCounter < fadeEnd) {
            if (i === this.rings.length - 1) {
              this.rings[i].currentColor = (this.animationFrameCounter < holdEnd) ? this.targetColor : this.buffer.lerpColor(this.rings[i].originalColor, this.targetColor, fadeAmount);
            } else { this.rings[i].currentColor = this.rings[i].originalColor; }
          } else { this.rings[i].currentColor = this.rings[i].originalColor; }
        }
      }
      _resetAllRingColors() { for (let i = 0; i < this.rings.length; i++) { this.rings[i].currentColor = this.rings[i].originalColor; } }
    }


    function createMandalaAnimation(containerId, initialMandalaType = 0) {
      const sketch = (p) => {
        let mainBuffer, masterOpacity = 0, FADE_SPEED = 0.08;
        let globalYRotation = 0, autoRotationSpeed = 0.15, userVelocity = 0, dragSensitivity = 0.01, friction = 0.985;
        let rings = [], drawer, colorController;
        let pendingMandalaType = -1;

        let centerIcons = [];
        let activeIconImage;
        let iconBuffer;
        const ICON_IMAGE_SIZE = 100;
        
        p.preload = function() {
            const iconPaths = [
                'material/icon-devas.png',      // Index 0
                'material/icon-manusya.png',     // Index 1
                'material/icon-atula.png',       // Index 2
                'material/icon-naraka.png',     // Index 3
                'material/icon-preta.png',       // Index 4
                'material/icon-tiryagyoni.png'    // Index 5
            ];
            for (let i = 0; i < iconPaths.length; i++) {
                centerIcons[i] = p.loadImage(iconPaths[i]);
            }
        };

        p.setup = function() {
            const container = document.getElementById(containerId);
            p.createCanvas(container.offsetWidth, container.offsetHeight);
            mainBuffer = p.createGraphics(p.width, p.height, p.WEBGL);
            mainBuffer.angleMode(p.RADIANS);
            mainBuffer.imageMode(p.CENTER);
            window.isMandalaBeingDragged = false;
            
            iconBuffer = p.createGraphics(ICON_IMAGE_SIZE, ICON_IMAGE_SIZE);
            iconBuffer.imageMode(p.CENTER);

            _initializeMandala(initialMandalaType);
        };

        function _initializeMandala(type) {
            if (centerIcons[type]) {
                activeIconImage = centerIcons[type];
            }

            const targetColor = p.color(0, 243, 255);
            
            // << SỬA LỖI TẠI ĐÂY: Thêm case 0 một cách tường minh >>
            switch (type) {
                case 0: 
                    drawer = new FlowerStarDrawer(mainBuffer); 
                    rings = _createFlowerStarData(); 
                    break;
                case 1: 
                    drawer = new HexagonDrawer(mainBuffer); 
                    rings = _createHexagonData(); 
                    break;
                case 2: 
                    drawer = new TriangleSpiralDrawer(mainBuffer); 
                    rings = _createTriangleData(); 
                    break;
                case 3: 
                    drawer = new ConcentricPetalDrawer(mainBuffer); 
                    rings = _createConcentricPetalData(); 
                    break;
                case 4: 
                    drawer = new FlowerAndFrameDrawer(mainBuffer); 
                    rings = _createFlowerFrameData(); 
                    break;
                case 5: 
                    drawer = new DiamondDrawer(mainBuffer); 
                    rings = _createDiamondData(); 
                    break;
                default: 
                    // Trường hợp dự phòng nếu có lỗi
                    drawer = new FlowerStarDrawer(mainBuffer); 
                    rings = _createFlowerStarData(); 
                    break;
            }
            colorController = new ColorController(mainBuffer, rings, targetColor);
        }

        p.changeMandalaType = function(newType) {
            if (newType === pendingMandalaType) return;
            pendingMandalaType = newType;
            window.showAnimation = false; 
        };

        p.draw = function() {
            if (pendingMandalaType !== -1 && masterOpacity < 0.01) {
                _initializeMandala(pendingMandalaType);
                pendingMandalaType = -1;
                window.showAnimation = true;
            }

            const targetOpacity = window.showAnimation ? 1 : 0;
            masterOpacity = p.lerp(masterOpacity, targetOpacity, FADE_SPEED);
            if (masterOpacity < 0.01 && pendingMandalaType === -1) { p.clear(); return; }

            drawAnimationToBuffer();
            p.clear(); p.push(); p.tint(255, masterOpacity * 255); p.image(mainBuffer, 0, 0); p.pop();
        };
        
        function _drawCenterIcon() {
            if (!activeIconImage) return;

            iconBuffer.clear();
            iconBuffer.image(activeIconImage, iconBuffer.width / 2, iconBuffer.height / 2, ICON_IMAGE_SIZE, ICON_IMAGE_SIZE);
            
            if (window.isMandalaBeingDragged) {
                iconBuffer.filter(p.INVERT);
            }

            mainBuffer.push();
            mainBuffer.rotateY(globalYRotation);
            mainBuffer.texture(iconBuffer);
            mainBuffer.noStroke();
            mainBuffer.plane(ICON_IMAGE_SIZE, ICON_IMAGE_SIZE);
            mainBuffer.pop();
        }
        
        function drawAnimationToBuffer() {
          mainBuffer.clear();
          userVelocity *= friction;
          globalYRotation += mainBuffer.radians(autoRotationSpeed) + userVelocity;
          colorController.update(userVelocity);

          _drawCenterIcon();

          for (let i = 0; i < rings.length; i++) {
            let ring = rings[i];
            mainBuffer.push();
            const jitter = mainBuffer.noise(p.frameCount * 0.01 + ring.noiseOffset) * mainBuffer.radians(2);
            mainBuffer.rotateY(globalYRotation + ring.twistAngle + jitter);
            drawer.draw(ring);
            mainBuffer.pop();
          }
        }

        p.mouseDragged = function() {
          if (!window.showAnimation) return;
          window.isMandalaBeingDragged = true;
          userVelocity += (p.mouseX - p.pmouseX) * dragSensitivity;
        }

        p.mouseReleased = function() {
            window.isMandalaBeingDragged = false;
        }
        
        // ===================================================================
        // --- CÁC HÀM TẠO DỮ LIỆU ---
        // ===================================================================
        
        function _createFlowerStarData() { const d = []; const nR = 16, sR = 80, eR = 240, mTA = mainBuffer.radians(35), tO = 20, nP = 20; const cI = mainBuffer.color(255, 0, 134), cM = mainBuffer.color(255, 178, 225), cO = mainBuffer.color(0, 120, 253); for (let i = 0; i < nR; i++) { const r = mainBuffer.map(i, 0, nR - 1, sR, eR); const nC = (i < nR/2) ? mainBuffer.lerpColor(cI, cM, mainBuffer.map(i, 0, nR/2 -1, 0, 1)) : mainBuffer.lerpColor(cM, cO, mainBuffer.map(i, nR/2, nR -1, 0, 1)); let t = mainBuffer.map(i, 0, nR - 1, 0, mTA); if (i % 2 !== 0) { t *= -1; } d.push({ valleyRadius: r, tipRadius: r + tO, npoints: nP, twistAngle: t, originalColor: nC, currentColor: nC, noiseOffset: i * 10 }); } return d; }
        
        function _createHexagonData() { 
        const d = []; 
       const nL = 30, dist = 16; 
    
    // --- BƯỚC 1: Sao chép 3 màu gốc từ FlowerStar ---
    const cI = mainBuffer.color(255, 0, 134);      // Màu hồng đậm (trong cùng)
    const cM = mainBuffer.color(255, 178, 225); // Màu hồng nhạt (ở giữa)
    const cO = mainBuffer.color(0, 120, 253);   // Màu xanh (ngoài cùng)

    // Tính tổng số lớp để chia dải màu cho chính xác
    const totalLayers = nL - 10;

    for (let i = 10; i <= nL; i++) { 
        // Tạo một chỉ số chạy từ 0 để tính toán màu
        const colorIndex = i - 10;

        // --- BƯỚC 2: Sao chép logic hòa trộn màu từ FlowerStar ---
        // Áp dụng dải màu 2 phần: (hồng -> hồng nhạt) rồi (hồng nhạt -> xanh)
        const nC = (colorIndex < totalLayers / 2) 
            ? mainBuffer.lerpColor(cI, cM, mainBuffer.map(colorIndex, 0, totalLayers / 2 - 1, 0, 1)) 
            : mainBuffer.lerpColor(cM, cO, mainBuffer.map(colorIndex, totalLayers / 2, totalLayers - 1, 0, 1));

        let twist = mainBuffer.radians(i * 2.5);
        if (i % 2 === 0) { twist *= -1; }
        
        d.push({ size: i * dist, twistAngle: twist, originalColor: nC, currentColor: nC, noiseOffset: i * 10 }); 
    } 
    return d; 
}
        
        function _createTriangleData() { 
    const d = []; const nL = 12, s = 16, nT = 12, iB = 80, oB = 100, wF = 1.05; 
    
    // --- BƯỚC 1: Sao chép 3 màu gốc từ FlowerStar ---
    const cI = mainBuffer.color(255, 0, 134);      // Màu hồng đậm (trong cùng)
    const cM = mainBuffer.color(255, 178, 225); // Màu hồng nhạt (ở giữa)
    const cO = mainBuffer.color(0, 120, 253);   // Màu xanh (ngoài cùng)

    for (let i = 0; i < nL; i++) { 
        const iR = iB + i * s; 
        const oR = oB + i * s; 
        const tW = 2 * iR * mainBuffer.sin(mainBuffer.PI / nT) * wF; 

        // --- BƯỚC 2: Áp dụng logic hòa trộn màu 3 điểm ---
        // Nửa đầu: Chuyển từ Hồng đậm -> Hồng nhạt
        // Nửa sau: Chuyển từ Hồng nhạt -> Xanh
        const nC = (i < nL / 2)
            ? mainBuffer.lerpColor(cI, cM, mainBuffer.map(i, 0, (nL / 2) - 1, 0, 1))
            : mainBuffer.lerpColor(cM, cO, mainBuffer.map(i, nL / 2, nL - 1, 0, 1));

        let twist = mainBuffer.radians(i * -2);
        if (i % 2 !== 0) { twist *= -1; }
        d.push({ innerRadius: iR, outerRadius: oR, numTriangles: nT, triangleWidth: tW, twistAngle: twist, originalColor: nC, currentColor: nC, noiseOffset: i * 10 }); 
    } 
    return d; 
}
        
        function _createConcentricPetalData() { 
            const d = []; const nL = 30, s = 10; 
            const c1 = mainBuffer.color(255, 178, 225), c2 = mainBuffer.color(255, 0, 134); 
            for (let i = 10; i < nL; i++) { 
                const size = (i + 1) * s; 
                const nC = mainBuffer.lerpColor(c1, c2, mainBuffer.map(i, 10, nL-1, 0, 1)); 
                let twist = mainBuffer.radians((i-2) * 2);
                if (i % 2 === 0) { twist *= -1; }
                d.push({ size: size, twistAngle: twist, originalColor: nC, currentColor: nC, noiseOffset: i * 10 }); 
            } 
            return d; 
        }
        
        function _createFlowerFrameData() { 
            const d = []; const nCL = 19, cS = 25, nP = 11; 
            const cC = mainBuffer.color(0, 120, 253), cP = mainBuffer.color(255, 178, 225); 
            d.push({ shapeType: 'petal', numPetals: nP, twistAngle: 0, originalColor: cP, currentColor: cP, noiseOffset: 0 }); 
            for (let i = 8; i <= nCL; i++) { 
                const nC = mainBuffer.lerpColor(cC, p.color(255), mainBuffer.map(i, 8, nCL, 0, 0.5)); 
                let twist = mainBuffer.radians(i * -1.5);
                if (i % 2 === 0) { twist *= -1; }
                d.push({ shapeType: 'circle', size: i * cS, twistAngle: twist, originalColor: nC, currentColor: nC, noiseOffset: i * 10 }); 
            } 
            return d; 
        }
        
        function _createDiamondData() { 
            const d = []; const nL = 24, dist = 16; 
            const c1 = mainBuffer.color(255, 0, 134), c2 = mainBuffer.color(0, 120, 253); 
            for (let i = 8; i <= nL; i++) { 
                const nC = mainBuffer.lerpColor(c1, c2, mainBuffer.map(i, 8, nL, 0, 1)); 
                let twist = mainBuffer.radians(i * 2);
                if (i % 2 === 0) { twist *= -1; }
                d.push({ size: i * dist, twistAngle: twist, originalColor: nC, currentColor: nC, noiseOffset: i * 10 }); 
            } 
            return d; 
        }

      };
      return new p5(sketch, containerId);
    }
    
    // ===================================================================
    // PHẦN 4: XUẤT BẢN RA BÊN NGOÀI - KHÔNG THAY ĐỔI
    // ===================================================================
    window.MandalaApp = {
        create: createMandalaAnimation
    };

})(window);