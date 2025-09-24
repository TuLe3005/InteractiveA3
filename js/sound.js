var song; 
var chime; 
var chime2; 
var windLeft; 
var windRight; 

function preload() {
    chime = loadSound("material/chime.mp3");
    chime2 = loadSound("material/chime2.mp3"); 
    windLeft = loadSound("material/windLeft.mp3"); 
    windRight = loadSound("material/windRight.mp3"); 
}

function setup () {
    song = loadSound("material/Ambient Meditation Mindfulness.mp3", loaded)
}

function  loaded() {
    song.play();
    song.loop();
    chime.setVolume(5); 
}

function draw() {
    console.log("play music")
}

function keyPressed() {
    if (key === 'x' || key === 'X') {
        chime.play()
    }
    if (keyCode === RIGHT_ARROW) {
    windRight.play()
    }
    if (keyCode === LEFT_ARROW) {
    windLeft.play()
    }
}

let fadeOutTimeout = null;

function mousePressed() {
    if (fadeOutTimeout) {
        clearTimeout(fadeOutTimeout);
        fadeOutTimeout = null;
    }
    if (chime2 && !chime2.isPlaying()) {
        chime2.setVolume(1);
        chime2.loop();
    }
}

function mouseReleased() {
    if (chime2 && chime2.isPlaying()) {
        const fadeTime = 1.0;

        chime2.fade(0, fadeTime);

        fadeOutTimeout = setTimeout(() => {
            chime2.stop();
        }, fadeTime * 1000); 
    }
}