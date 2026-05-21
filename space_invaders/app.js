let canvas = document.getElementById('canvas');
canvas.width = 500;
canvas.height = 900;

let context = canvas.getContext('2d');
context.imageSmoothingEnabled = false;

let lifeImage = new Image();
lifeImage.src = "./resources/heart.svg";

let score = 0;
let totalScore = 0;

let playerBullets = [];
let enemyBullets = [];
let enemies = [];
let meteors = [];
let explosions = [];

let moveRight = false;
let moveLeft = false;
let shoot = true;

let meteorMinSpeed = 5;
let meteorMaxSpeed = 15;

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

class Player {
    x = 250;
    y = 750;
    w = 30;
    h = 30;
    speed = 10;
    life = 3;
    sprite = new Image();

    constructor() {
        this.sprite.src = "./resources/player.svg";
    }

    draw() {
        if(this.life > 0) {
            context.drawImage(this.sprite,this.x - 49,this.y - 15);
        }
    }

    move() {
        if(moveLeft && !moveRight && this.x > 0) {
            this.x -= this.speed;
        } else if (moveRight && !moveLeft && this.x + this.w < canvas.width) {
            this.x += this.speed;
        }
    }
}

class BackgroundLayer {
    image = new Image();
    y = 0;
    speed;

    constructor(src,scrollSpeed) {
        this.image.src = src;
        this.speed = scrollSpeed;
    }

    draw() {
        context.drawImage(this.image,0,this.y);
        context.drawImage(this.image,0,this.y - 900);
        this.y += this.speed;
        if (this.y >= canvas.height) {
            this.y = 0;
        }
    }
}
let background = [
    new BackgroundLayer("./resources/sky.png",3),
    new BackgroundLayer("./resources/cloud0.png",6),
    new BackgroundLayer("./resources/cloud1.png",8)
    
]

class Meteor {
    size = 20;
    w = this.size;
    h = this.size;
    x;
    y;
    speed;
    image = new Image();

    constructor(speed) {
        this.x = randomInt(0,canvas.width - this.size);
        this.y = -this.size;
        this.speed = speed;
        this.image.src = "./resources/meteor.png";
    }

    draw() {
        context.drawImage(this.image,this.x - 15,this.y - 15)
    }

    move() {
        this.y += this.speed;
        if (this.isOut()) {
            meteors.splice(meteors.indexOf(this),1);
        }
    }

    isOut() {
        if (this.y > canvas.height) {
            return true;
        }
        return false;
    }
}

class Bullet {
    goUp;
    x;
    y;
    w = 5;
    h = 10;
    speed;
    bulletImage = new Image();
    

    constructor(isPlayerBullet, x, y, speed) {
        this.x = x;
        this.y = y;
        this.speed = speed;

        if (isPlayerBullet) {
            this.goUp = true;
            this.bulletImage.src = "./resources/pBullet.png";
        }
        else {
            this.goUp = false;
            this.bulletImage.src = "./resources/eBullet.png";
        }
    }

    draw() {
        context.drawImage(this.bulletImage,this.x - 3,this.y - 7);
    }

    move() {
        if (this.goUp) {
            this.y -= this.speed;
            if (this.isOut()) {
                playerBullets.splice(playerBullets.indexOf(this), 1);
            }
        } else {
            this.y += this.speed;
            
            if (this.isOut()) {
                enemyBullets.splice(enemyBullets.indexOf(this), 1);
            }
        }
        
    }

    isOut() {
        if (this.goUp == true && this.y < 1) {
            return true;
        } else if (this.goUp == false && this.y > canvas.height) {
            return true;
        }
        return false;
    }
}

class Explosion {
    TIME = 2;
    frameLenght = this.TIME;
    frameDrawn = 1;
    spriteSheet = new Image();
    x;
    y;
    frameSize = 32;
    frameIndex = 0;

    
    constructor(x,y) {
        this.spriteSheet.src = "./resources/explosion.png";
        this.x = x;
        this.y = y;
    }

    draw() {
        context.drawImage(
            this.spriteSheet,
            this.frameIndex * this.frameSize,
            0,
            this.frameSize,
            this.frameSize,
            this.x - 16,
            this.y,
            this.frameSize,
            this.frameSize
        )
        this.frameLenght -= 1;
        if(this.frameLenght == 0) {
            this.frameLenght = this.TIME;
            this.frameDrawn += 1;
            this.frameIndex += 1;
        }
        if(this.frameDrawn == 14) {
            explosions.splice(explosions.indexOf(this),1);
        }
    }
}

class EnemyShooter {
    MOVETIME = 100;
    SHOOTTIME = 200;
    size = 25;
    x;
    y;
    destination;
    color = "red";
    stepsize = 30;
    speed = 2;
    life = 2;
    image = new Image();
    points = 500;

    movewait = this.MOVETIME;
    shootwait = this.SHOOTTIME;

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.destination = this.y + this.stepsize;
        this.image.src = "./resources/enemyShooter.svg";
    }

    draw() {
        context.drawImage(this.image,this.x - 52,this.y - 20);       
    }

    behave() {
        if (this.movewait > 0) { this.movewait -= 1; }
        if (this.movewait == 0) {
            this.y += this.speed;
            if (this.y >= this.destination) {
                this.movewait = this.MOVETIME;
                this.destination = this.y + this.stepsize;
            }
        }

        this.shootwait -= 1;
        if (this.shootwait == 0) {
            enemyBullets.push(new Bullet(false, this.x + this.size / 2 - 3, this.y + this.size,13));
            this.shootwait = this.SHOOTTIME;
        }
    }
}

class EnemyShotgun {
    MOVETIME = 100;
    SHOOTTIME = 200;
    size = 35;
    x;
    y;
    destinationY;
    destinationX;
    to;
    color = "cyan";
    stepsize = 30;
    speed = 5;
    moveDirections = ["south","east","west"];
    life = 3;
    image = new Image();
    points = 1000;

    movewait = this.MOVETIME;
    shootwait = this.SHOOTTIME;

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.to = "south";
        this.destinationX = this.x;
        this.nextDestination();
        this.image.src = "./resources/EnemyShotgun.svg";
    }

    nextDestination() {
        switch(this.to) {
            case "south":
                this.destinationY = this.y + this.stepsize;
                break;
            case "east":
                this.destinationX = this.x + this.stepsize;
                break;    
            case "west":
                this.destinationX = this.x - this.stepsize;
                break;
        }
    }

    draw() {
        context.drawImage(this.image,this.x - 47,this.y - 15);
    }

    behave() {
        if (this.movewait > 0) { this.movewait -= 1; }
        if (this.movewait == 0) {
            switch(this.to) {
                case "south":
                    this.y += this.speed;
                    break;
                case "east":
                    this.x += this.speed;
                    break;    
                case "west":
                    this.x -= this.speed;
                    break;
            }
            if (this.y >= this.destinationY && this.x == this.destinationX) {
                this.movewait = this.MOVETIME;
                this.to = this.moveDirections[randomInt(0,2)];
                if (this.to == "east" && this.x + this.speed + this.size > canvas.width) {
                    this.to = "west";
                } else if(this.to == "west" && this.x - this.speed < 0) {
                    this.to = "east";
                }
                this.nextDestination();
            }
        }

        this.shootwait -= 1;
        if (this.shootwait == 0) {
            enemyBullets.push(new Bullet(false, this.x + this.size / 2, this.y + this.size,15));
            enemyBullets.push(new Bullet(false, this.x + this.size / 2 - 20, this.y + this.size,13));
            enemyBullets.push(new Bullet(false, this.x + this.size / 2 + 20, this.y + this.size,13));
            this.shootwait = this.SHOOTTIME;
        }
    }
}

class EnemyRunner {
    MOVETIME = 15;
    size = 20;
    x;
    y;
    destination;
    goRight;
    stepsize = 75;
    speed = 2;
    life = 1; 
    image = new Image();
    points = 1000;

    movewait = this.MOVETIME;

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.destination = this.y + this.stepsize;
        this.goRight = true;
        this.image.src = "./resources/enemyRunner.svg"
    }

    draw() {
        context.drawImage(this.image,this.x - 54,this.y - 30);
    }

    behave() {
        if (this.movewait > 0) { this.movewait -= 1; }
        if (this.movewait == 0) {
            if(this.goRight) {
                this.x += this.speed;
            } else {
                this.x -= this.speed;
            }
            this.y += this.speed;
            if (this.y >= this.destination) {
                this.movewait = this.MOVETIME;
                this.destination = this.y + this.stepsize;
                this.goRight = !this.goRight;
            }
        }
    }
}

class EnemyGhost {
    MOVETIME = 100;
    NTELEPORT = 5;
    size = 30;
    teleports;
    x;
    y;
    destination = { x: 0, y: 0 };
    life = 1;
    image = new Image();
    points = 5000;

    movewait = this.MOVETIME;

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.teleports = this.NTELEPORT;
        this.image.src = "./resources/enemyGhost.svg"
    }

    draw() {
        context.drawImage(this.image,this.x - 49,this.y - 15);
    }

    behave() {
        this.movewait -= 1;
        if (this.movewait == 0) {
            if (this.teleports == 0) {
                this.destination.x = player.x + player.w / 2 - this.size / 2;
                this.destination.y = player.y - 300;
                this.x = this.destination.x;
                this.y = this.destination.y;
                enemyBullets.push(new Bullet(false, this.x + this.size / 2 - 4/2, this.y + this.size,10));
                this.teleports = this.NTELEPORT;
                
            } else {
                this.destination.x = randomInt(50, canvas.width - 50);
                this.destination.y = randomInt(100, player.y - 100);
                this.x = this.destination.x;
                this.y = this.destination.y;
                this.teleports -= 1;
            }
            this.movewait = this.MOVETIME;
        }
    }
} 

class Enemy {
    type;

    constructor(type) {
        this.type = type;
    }

    draw() {
        this.type.draw();
    }

    move() {
        this.type.behave();
        if (this.type.life == 0) {
            enemies.splice(enemies.indexOf(this), 1);
            score += this.type.points;
            totalScore += this.type.points;
        }
        if(this.type.y > 770) {
            player.life = 0;
        }
    }

    hit() {
        this.type.life -= 1;
    }
}


function enemyObjectCollision(enemy, object) {
    return enemy.type.x + enemy.type.size >= object.x &&
        object.x + object.w >= enemy.type.x &&
        enemy.type.y + enemy.type.size >= object.y &&
        object.y + object.h >= enemy.type.y;
}

function objectsCollision(player, object) {
    return player.x + player.w >= object.x &&
        object.x + object.w >= player.x &&
        player.y + player.h >= object.y &&
        object.y + object.h >= player.y;
}

document.addEventListener('keydown', function(evt) {
    switch(evt.key) {
        case "ArrowLeft": 
            moveLeft = true;
            break;
        case "ArrowRight": 
            moveRight = true;
            break;
        case " ":
            if (shoot) {
                if(playerBullets.length < 5) {playerBullets.push(new Bullet(true, player.x + player.w / 2 - 4/2, player.y,10));}
                shoot = false;
            }
            break;
    }
});

document.addEventListener('keyup', function(evt) {
    switch(evt.key) {
        case "ArrowLeft": 
            moveLeft = false;
            break;
        case "ArrowRight": 
            moveRight = false;
            break;
        case " ":
            shoot = true;
            break;
    } 
});

function getMousePos(canvas, evt) {
    var rect = canvas.getBoundingClientRect();
    return {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
    };
}

function newMeteor() {
    if (randomInt(0,250) == 0) {
        meteors.push(new Meteor(randomInt(meteorMinSpeed,meteorMaxSpeed)));
    }
}

function drawBackground() {  
    context.fillStyle = "#02003fff";
    context.fillRect(0, 0, canvas.width, canvas.height);

    background.forEach(layer => {
        layer.draw();
    });
}

function drawHUD() {
    for (let i = 0; i < player.life; i++) {
        context.drawImage(lifeImage,10 + 30 * i,875);
    }
    context.beginPath();
    context.fillStyle = "red"
    context.font = "30px Helvetica"
    context.fillText(score,400,890,100);
}

function gameOver() {
    playerBullets = [];
    enemyBullets = [];
    enemies = [];
    meteors = [];
    explosions = [];
    context.beginPath();
    context.fillStyle = "red";
    context.font ="50px Helvetica"
    context.fillText("GAME OVER",115,450);
}

let player = new Player();

function draw() {
    drawBackground();
    playerBullets.forEach(bullet => {
        bullet.draw();
    });
    enemyBullets.forEach(bullet => {
        bullet.draw();
    });
    player.draw();
    enemies.forEach(enemy => {
        enemy.draw();
    });
    meteors.forEach(meteor => {
        meteor.draw();
    });
    explosions.forEach(explosion => {
        explosion.draw();
    });
    drawHUD();
}

function update() {
    player.move();
    enemies.forEach(enemy => {
        enemy.move();
    });
    playerBullets.forEach(bullet => {
        bullet.move();
    });
    enemyBullets.forEach(bullet => {
        bullet.move();
    });
    meteors.forEach(meteor => {
        meteor.move();
    });
}

function checkCollisions() {
    playerBullets.forEach(bullet => {
        enemies.forEach(enemy => {
            if (enemyObjectCollision(enemy, bullet)) {
                enemy.hit();
                playerBullets.splice(playerBullets.indexOf(bullet), 1);
                explosions.push(new Explosion(bullet.x, bullet.y));
            }
        });

        meteors.forEach(meteor => {
            if (objectsCollision(meteor,bullet)) {
                playerBullets.splice(playerBullets.indexOf(bullet),1);
                explosions.push(new Explosion(bullet.x, bullet.y));
            }
        });
    });

    enemyBullets.forEach(bullet => {
        if (objectsCollision(player,bullet)) {
            player.life -= 1;
            enemyBullets.splice(enemyBullets.indexOf(bullet), 1);
            explosions.push(new Explosion(bullet.x, bullet.y));
        }
    });

    meteors.forEach(meteor => {
        if(objectsCollision(player,meteor)) {
            player.life -= 1;
            explosions.push(new Explosion(meteor.x + meteor.size / 2, meteor.y));
            meteors.splice(meteors.indexOf(meteor),1);
        }
    });

    enemies.forEach(enemy => {
            if (enemyObjectCollision(enemy, player)) {
                explosions.push(new Explosion(player.x, player.y));
                enemies.splice(enemies.indexOf(enemy),1);
                player.life -= 1;
            }
        });
}

let nEnemies = 3;
let runnerChance = 3;
let shotgunChance = 3;
let ghostChance = 50;

function newWave() {
    for (let index = 0; index < nEnemies; index++) {
        if (randomInt(0,runnerChance) == 0) {
            enemies.push(new Enemy(new EnemyRunner(randomInt(0,canvas.width - 30),-100)));
        } else if (randomInt(0,shotgunChance) == 0) {
            enemies.push(new Enemy(new EnemyShotgun(randomInt(0,canvas.width - 30),-100)));
        } else if (randomInt(0,ghostChance) == 0) {
            enemies.push(new Enemy(new EnemyGhost(randomInt(0,canvas.width - 30),200)));
        } else {
            enemies.push(new Enemy(new EnemyShooter(randomInt(0,canvas.width -30),-100)));
        }
    }
}

enemies.push(new Enemy(new EnemyShooter(100,-100)));
enemies.push(new Enemy(new EnemyShooter(200,-100)));
enemies.push(new Enemy(new EnemyShooter(300,-100)));
enemies.push(new Enemy(new EnemyShooter(400,-100)));


function loop() {
    requestAnimationFrame(loop);

    newMeteor();

    if (enemies.length <= 2 && player.life > 0) {
        newWave();
    }

    draw();
    update();
    checkCollisions();
    if(player.life == 0) {
        gameOver();
    }
    if(score > 10000) {
        score -= 10000;
        player.life += 1;
    }
    if(totalScore > 10000) {
        runnerChance = 2;
        shotgunChance = 2;
        ghostChance = 25;
    }
    if(totalScore > 15000) {
        nEnemies = 4;
        runnerChance = 1;
        shotgunChance = 1;
    }
    if(totalScore > 25000) {
        nEnemies = 6;
        shotgunChance = 1;
        ghostChance = 10;
    }
}

requestAnimationFrame(loop);