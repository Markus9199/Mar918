// Canada Forest Wood Chopping Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
const player = {
  x: 400, y: 400, w: 32, h: 32, speed: 3, carrying: 0, maxCarry: 5
};
const house = { x: 350, y: 350, w: 100, h: 80 };
let trees = [];
let wood = 0;
let money = 0;

// Animals in the forest
const animalTypes = [
  { name: 'must karu', color: '#222', w: 38, h: 32, speed: 1.2 },
  { name: 'pruun karu', color: '#7c4a02', w: 40, h: 34, speed: 1 },
  { name: 'põder', color: '#a97c50', w: 44, h: 36, speed: 1.1 },
  { name: 'hunt', color: '#888', w: 32, h: 28, speed: 1.5 },
  { name: 'lind', color: '#3b6ea8', w: 18, h: 14, speed: 2.2 },
  { name: 'kits', color: '#cfcfc4', w: 28, h: 24, speed: 1.3 },
  { name: 'metssea', color: '#5a3c1a', w: 30, h: 22, speed: 1.4 }
];

let animals = [];

function randomAnimal() {
  const type = animalTypes[Math.floor(Math.random() * animalTypes.length)];
  let x, y;
  do {
    x = Math.random() * (canvas.width - 60) + 30;
    y = Math.random() * (canvas.height - 60) + 30;
  } while (x > house.x-80 && x < house.x+house.w+80 && y > house.y-80 && y < house.y+house.h+80);
  // For birds, randomize y higher
  if (type.name === 'lind') y = Math.random() * 120 + 10;
  // For wolves, spawn in packs
  let pack = 1;
  if (type.name === 'hunt' && Math.random() < 0.5) pack = 2 + Math.floor(Math.random()*3);
  let arr = [];
  for (let i=0; i<pack; i++) {
    arr.push({
      ...type,
      x: x + (type.name==='hunt'?i*type.w*1.2:0),
      y: y + (type.name==='hunt'?Math.random()*10:0),
      dx: (Math.random()-0.5)*type.speed,
      dy: (Math.random()-0.5)*type.speed,
      dirTimer: 0
    });
  }
  return arr;
}

function spawnAnimals(n) {
  for (let i = 0; i < n; i++) {
    animals.push(...randomAnimal());
  }
}

spawnAnimals(12);

function randomTree() {
  let x, y;
  do {
    x = Math.random() * 700 + 50;
    y = Math.random() * 300 + 50;
  } while (x > house.x-60 && x < house.x+house.w+60 && y > house.y-60 && y < house.y+house.h+60);
  return { x, y, w: 28, h: 40, chopped: false };
}

function spawnTrees(n) {
  for (let i = 0; i < n; i++) trees.push(randomTree());
}

spawnTrees(10);

// Input
const keys = {};
document.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
document.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

function rectsCollide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update() {
  // Movement
  if (keys['w'] || keys['arrowup']) player.y -= player.speed;
  if (keys['s'] || keys['arrowdown']) player.y += player.speed;
  if (keys['a'] || keys['arrowleft']) player.x -= player.speed;
  if (keys['d'] || keys['arrowright']) player.x += player.speed;
  // Boundaries
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));

  // Chopping
  if ((keys[' '] || keys['space']) && player.carrying < player.maxCarry) {
    for (let t of trees) {
      if (!t.chopped && rectsCollide(player, t)) {
        t.chopped = true;
        player.carrying++;
        setTimeout(() => {
          // Respawn tree after 5s
          Object.assign(t, randomTree(), { chopped: false });
        }, 5000);
        break;
      }
    }
  }

  // Deliver wood
  if (rectsCollide(player, house) && player.carrying > 0) {
    wood += player.carrying;
    money += player.carrying * 5;
    player.carrying = 0;
  }

  // Animals move
  for (let a of animals) {
    // Birds fly horizontally
    if (a.name === 'lind') {
      a.x += a.speed;
      if (a.x > canvas.width+20) a.x = -a.w;
      continue;
    }
    // Other animals random walk
    a.dirTimer--;
    if (a.dirTimer <= 0) {
      a.dx = (Math.random()-0.5)*a.speed*2;
      a.dy = (Math.random()-0.5)*a.speed*2;
      a.dirTimer = 40 + Math.random()*60;
    }
    a.x += a.dx;
    a.y += a.dy;
    // Stay in bounds
    a.x = Math.max(0, Math.min(canvas.width - a.w, a.x));
    a.y = Math.max(0, Math.min(canvas.height - a.h, a.y));
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Draw house
  ctx.fillStyle = '#b8864b';
  ctx.fillRect(house.x, house.y, house.w, house.h);
  ctx.fillStyle = '#8d5524';
  ctx.fillRect(house.x+30, house.y+40, 40, 40); // door
  // Draw trees
  for (let t of trees) {
    if (!t.chopped) {
      ctx.fillStyle = '#3e7d2c';
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.fillStyle = '#8d5524';
      ctx.fillRect(t.x+8, t.y+t.h-10, 12, 10);
    }
  }
  // Draw animals
  for (let a of animals) {
    ctx.save();
    ctx.globalAlpha = 0.93;
    ctx.fillStyle = a.color;
    ctx.fillRect(a.x, a.y, a.w, a.h);
    // Simple details
    if (a.name === 'must karu' || a.name === 'pruun karu') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(a.x+a.w/2-4, a.y+a.h/2-4, 8, 8); // face spot
    } else if (a.name === 'põder') {
      ctx.fillStyle = '#d2b48c';
      ctx.fillRect(a.x+2, a.y-6, a.w-4, 6); // antlers
    } else if (a.name === 'hunt') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(a.x+4, a.y+4, 8, 8); // snout
    } else if (a.name === 'lind') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(a.x+2, a.y+2, 6, 4); // wing
    } else if (a.name === 'kits') {
      ctx.fillStyle = '#bdbdbd';
      ctx.fillRect(a.x+2, a.y-4, a.w-4, 4); // horns
    } else if (a.name === 'metssea') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(a.x+6, a.y+a.h-6, 8, 4); // tusks
    }
    ctx.restore();
  }
  // Draw player
  ctx.fillStyle = '#1976d2';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(player.x+8, player.y+8, 16, 16); // face
  // Draw carried wood
  if (player.carrying > 0) {
    ctx.fillStyle = '#deb887';
    for (let i = 0; i < player.carrying; i++) {
      ctx.fillRect(player.x + i*6, player.y-8, 6, 8);
    }
  }
}

function loop() {
  update();
  draw();
  document.getElementById('money').textContent = `Raha: $${money}`;
  document.getElementById('wood').textContent = `Puit: ${wood}`;
  document.getElementById('carried').textContent = `Kaasas: ${player.carrying}`;
  requestAnimationFrame(loop);
}

loop();
