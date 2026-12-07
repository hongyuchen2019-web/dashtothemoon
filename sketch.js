let itemX = 200;
let itemY = 480;
let itemCollected = false;
let dashCount = 0;
let dashItems = [];

let level = 1;
let gameState = "start";

let x = 100;
let y = 610;
let speed = 5;
let velocityY = 0;
let gravity = 0.5;
let jumpPower = -12;
let onGround = false;

let starRotation = 0;

let starImg;
let fruitImg;
let longPathImg;
let shortPathImg;
let bgImg;

let obstacles = [];
let artCreditsLink;

function setup() {
  createCanvas(400, 700);
  const artCredits = createA(
    "https://pdimagearchive.org/images/e3f4a917-6de6-40f2-816d-ab0e3c35e9bb/",
    "Art Credits · W. T. Horton (1898)",
    "_blank"
  );
  artCredits.attribute("rel", "noopener noreferrer");
  artCredits.elt.style.cssText =
    "position:absolute;left:50px;top:618px;width:300px;text-align:center;" +
    "color:#fff4d8;font:16px sans-serif;text-shadow:0 1px 3px black";
  artCredits.elt.addEventListener("keydown", event => event.stopPropagation());
  artCreditsLink = artCredits;

  loadImage("demo-star_2.png").then(img => starImg = img).catch(reportMediaError);
  loadImage("demo-fruit_new.png").then(img => fruitImg = img).catch(reportMediaError);
  loadImage("demo-long_new.png").then(img => longPathImg = img).catch(reportMediaError);
  loadImage("demo-short_new.png").then(img => shortPathImg = img).catch(reportMediaError);
  loadImage("demo-background.webp").then(img => bgImg = img).catch(reportMediaError);
  prepareGameAudio();
  prepareBackgroundMusic();
  window.addEventListener("blur", () => updateMoveSound(false));

  imageMode(CORNER);
  loadLevel();
}

function draw() {
  background(255);

// Background
if (bgImg) {
  image(bgImg, 0, 0, 400, 700);
}

  // Start Menu
  if (gameState === "start") {
    fill(0, 0, 0, 190);
    rect(0, 0, 400, 700);

    textAlign(CENTER);
    fill("white");

    textSize(36);
    text("Dash Adventure", 200, 180);

    textSize(18);
    text("HOW TO PLAY", 200, 270);

    textSize(16);
    text("LEFT / RIGHT - Move", 200, 320);
    text("SPACE - Jump", 200, 355);
    text("A - Dash Up (Requires Item)", 200, 390);
    text("Collect items to gain dashes", 200, 430);
    text("Let's dash to the moon!", 200, 465);

    fill(245, 235, 210);
    rect(50, 530, 300, 55, 10);

    fill("black");
    textSize(20);
    text("PRESS SPACE TO START", 200, 565);

    return;
  }

  // Game Over
  if (gameState === "dead") {
    fill(0, 0, 0, 200);
    rect(0, 0, 400, 700);

    textAlign(CENTER);
    fill("white");
    textSize(32);
    text("Game Over", 200, 300);

    textSize(18);
    text("PRESS SPACE TO RESTART", 200, 350);

    return;
  }

  // Win
  if (gameState === "win") {
    fill(0, 0, 0, 160);
    rect(0, 0, 400, 700);

    textAlign(CENTER);
    fill("white");
    textSize(32);
    text("You Win!", 200, 300);

    textSize(18);
    text("Press SPACE to Play Again", 200, 350);

    return;
  }

  // Move horizontally
  let oldX = x;

  if (keyIsDown(LEFT_ARROW)) {
    x -= speed;
    starRotation -= 0.12;
  }

  if (keyIsDown(RIGHT_ARROW)) {
    x += speed;
    starRotation += 0.12;
  }

  if (hitWall()) {
    x = oldX;
  }

  // Keep player inside horizontal boundaries
  x = constrain(x, 20, 380);
  updateMoveSound(x !== oldX);

  // Gravity
  let oldY = y;

  velocityY += gravity;
  y += velocityY;

  onGround = false;

  if (hitWall()) {
    y = oldY;

    if (velocityY > 0) {
      onGround = true;
    }

    velocityY = 0;
  }

  // Draw platforms
  for (let o of obstacles) {
    const platformImg = o[2] <= 60 ? shortPathImg : longPathImg;
    if (platformImg) {
      // Extra height for the cliff illustration.
      image(platformImg, o[0], o[1] - 5, o[2], o[3] + 15);
    } else {
      fill(245, 235, 210);
      rect(o[0], o[1], o[2], o[3]);
    }
  }

  // Collectible item (Level 2)
  if (level === 2 && !itemCollected) {
    drawFruit(itemX, itemY);

    if (dist(x, y, itemX, itemY) < 30) {
      dashCount++;
      itemCollected = true;
    }
  }

  // Draw and collect dash items
  for (let i = dashItems.length - 1; i >= 0; i--) {
    let item = dashItems[i];

    drawFruit(item[0], item[1]);

    if (dist(x, y, item[0], item[1]) < 30) {
      dashCount++;
      dashItems.splice(i, 1);
    }
  }

  // Draw player
  push();
  translate(x, y);
  rotate(starRotation);
  imageMode(CENTER);

  if (starImg) {
    image(starImg, 0, 0, 40, 40);
  } else {
    fill(245, 235, 210);
    circle(0, 0, 40);
  }

  pop();

  // HUD
  fill(245, 235, 210);
  noStroke();
  rect(8, 8, 105, 32, 6);

  fill("black");
  textAlign(LEFT);
  textSize(16);
  text("Dash: " + dashCount, 18, 30);

  // Reach the top
  if (y < 0) {
    level++;

    if (level > 4) {
      gameState = "win";
      updateMoveSound(false);
    } else {
      loadLevel();

      x = 100;
      y = 610;
      velocityY = 0;
      starRotation = 0;

      if (level === 4) {
        dashCount += 2;
        onGround = false;
      } else {
        onGround = true;
      }
    }
  }

  // Fall off the bottom
  if (y > 720) {
    gameState = "dead";
    updateMoveSound(false);
  }
}

// Draw collectible artwork
function drawFruit(fx, fy) {
  if (fruitImg) {
    imageMode(CENTER);
    image(fruitImg, fx, fy, 24, 24);
    imageMode(CORNER);
  } else {
    fill(150, 40, 40);
    circle(fx, fy, 20);
  }
}

// Collision detection
function hitWall() {
  for (let o of obstacles) {
    let closestX = constrain(x, o[0], o[0] + o[2]);
    let closestY = constrain(y, o[1], o[1] + o[3]);

    if (dist(x, y, closestX, closestY) < 20) {
      return true;
    }
  }

  return false;
}

// Keyboard controls
function keyPressed() {
  if (key === " " || key === "ArrowLeft" || key === "ArrowRight" ||
      key.toLowerCase() === "a") {
    unlockGameAudio();
  }

  // Start
  if (key === " " && gameState === "start") {
    gameState = "playing";
    artCreditsLink.hide();
    playBackgroundMusic();
    return false;
  }

  // Restart
  if (key === " " &&
      (gameState === "dead" || gameState === "win")) {

    level = 1;
    gameState = "playing";

    dashCount = 0;
    itemCollected = false;
    dashItems = [];

    x = 100;
    y = 610;

    velocityY = 0;
    starRotation = 0;
    onGround = false;

    loadLevel();
  }

  // Jump
  else if (key === " " &&
           gameState === "playing" &&
           onGround) {

    velocityY = jumpPower;
    onGround = false;
    playGameSound("jump");
  }

  // Dash
  if (key.toLowerCase() === "a" &&
      gameState === "playing" &&
      dashCount > 0) {

    velocityY = -18;
    dashCount--;
    playGameSound("dash");
  }

  return false;
}

// Level layouts
function loadLevel() {

  dashItems = [];

  if (level === 1) {
    obstacles = [
      // Ground
      [0, 680, 400, 20],
      [50, 630, 100, 20],
      [230, 530, 100, 20],
      [50, 430, 100, 20],
      [250, 330, 100, 20],
      [50, 230, 100, 20],
      [200, 130, 100, 20]
    ];
  }

  if (level === 2) {
    obstacles = [
      [50, 630, 100, 20],
      [190, 530, 100, 20],
      [50, 430, 100, 20],
      [220, 300, 100, 20],
      [80, 170, 50, 20],
      [220, 50, 50, 20]
    ];
  }

  if (level === 3) {
    obstacles = [
      [50, 630, 100, 20],
      [200, 530, 100, 20],
      [100, 430, 100, 20],
      [220, 330, 100, 20],
      [50, 230, 100, 20]
    ];
  }

  if (level === 4) {
    obstacles = [];

    dashItems = [
      [100, 590],
      [150, 470],
      [200, 350],
      [250, 230],
      [200, 110]
    ];
  }
}


const gameAudioBuffers = Object.create(null);
let gameAudioContext;
let moveSound;

function reportMediaError(error) {
  console.warn("Could not load game media:", error);
}

function prepareGameAudio() {
  const decoder = new OfflineAudioContext(2, 1, 44100);
  const files = {
    move: "demo-move.mp3",
    jump: "demo-jump.mp3",
    dash: "demo-dash.mp3",
  };
  for (const [name, filename] of Object.entries(files)) {
    loadBytes(filename)
      .then(bytes => decoder.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)))
      .then(buffer => gameAudioBuffers[name] = buffer)
      .catch(reportMediaError);
  }
}

function unlockGameAudio() {
  if (!window.AudioContext) return;
  gameAudioContext ??= new AudioContext();
  if (gameAudioContext.state === "suspended") {
    gameAudioContext.resume().catch(error => console.warn("Could not start game audio:", error));
  }
}

function playGameSound(name, loop = false) {
  const buffer = gameAudioBuffers[name];
  if (!buffer || gameAudioContext?.state !== "running") return;

  const source = gameAudioContext.createBufferSource();
  source.buffer = buffer;
  source.loop = loop;
  source.connect(gameAudioContext.destination);
  source.onended = () => source.disconnect();
  source.start();
  return source;
}

function updateMoveSound(moving) {
  if (moving && !moveSound) {
    moveSound = playGameSound("move", true);
  } else if (!moving && moveSound) {
    moveSound.stop();
    moveSound = undefined;
  }
}



let backgroundTrack;

function prepareBackgroundMusic() {
  backgroundTrack = loadBytes("magnific-one-story-and-many-toys.mp3")
    .catch(error => {
      reportMediaError(error);
      return null;
    });
}

async function playBackgroundMusic() {
  try {
    await gameAudioContext.resume();
    const bytes = await backgroundTrack;
    if (!bytes) return;
    const buffer = await gameAudioContext.decodeAudioData(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    );
    const music = gameAudioContext.createBufferSource();
    const volume = gameAudioContext.createGain();
    music.buffer = buffer;
    music.loop = true;
    volume.gain.value = 0.22;
    music.connect(volume);
    volume.connect(gameAudioContext.destination);
    music.start();
  } catch (error) {
    console.warn("Could not play background music:", error);
  }
}
