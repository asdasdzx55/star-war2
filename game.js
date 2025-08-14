// Game variables
let canvas, ctx;
let player, bullets, enemies, stars, explosions, hearts, powerUps;
let score, lives, level, gameActive, gamePaused, touchControls;
let lastEnemySpawn, enemySpawnInterval, lastStarSpawn, lastHeartSpawn, lastPowerUpSpawn;
let animationFrameId;
let moveLeft, moveRight, moveUp, moveDown, touchPadActive;
let touchX, touchY, touchId;
let playerShield = 0;
let enemySlowdown = 0;
// Boss variables
let boss = null;
let bossActive = false;
let bossShootTimer = 0;
// Sound effects
let shootSound, explosionSound, powerUpSound, heartSound, gameOverSound, bossSound;

// Initialize the game
function init() {
    // Set up canvas
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();

    // Load sounds
    loadSounds();
    
    // Initialize game objects
    resetGame();

    // Event listeners
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Touch controls
    setupTouchControls();
    
    // Menu buttons
    document.getElementById('start-game').addEventListener('click', startGame);
    document.getElementById('resume-game').addEventListener('click', resumeGame);
    document.getElementById('restart-game').addEventListener('click', restartGame);
    document.getElementById('restart-game-over').addEventListener('click', restartGame);
    
    // Initial draw
    window.requestAnimationFrame(gameLoop);
}

// Load game sounds
function loadSounds() {
    shootSound = new Audio('https://assets.codepen.io/175711/laser.mp3');
    explosionSound = new Audio('https://assets.codepen.io/175711/explosion.mp3');
    powerUpSound = new Audio('https://assets.codepen.io/175711/powerup.mp3');
    heartSound = new Audio('https://assets.codepen.io/175711/heart.mp3');
    gameOverSound = new Audio('https://assets.codepen.io/175711/gameover.mp3');
    bossSound = new Audio('https://assets.codepen.io/175711/explosion.mp3'); // Using existing sound
    
    // Adjust volume
    shootSound.volume = 0.3;
    explosionSound.volume = 0.4;
    powerUpSound.volume = 0.5;
    heartSound.volume = 0.5;
    gameOverSound.volume = 0.6;
    bossSound.volume = 0.6;
}

// Resize canvas to fit window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// Reset game variables
function resetGame() {
    player = {
        x: canvas.width / 2,
        y: canvas.height - 100,
        width: 50,
        height: 50,
        speed: 5,
        color: '#48f'
    };
    
    bullets = [];
    enemies = [];
    stars = [];
    explosions = [];
    hearts = [];
    powerUps = [];
    boss = null;
    bossActive = false;
    
    score = 0;
    lives = 3;
    level = 1;
    gameActive = false;
    gamePaused = false;
    playerShield = 0;
    enemySlowdown = 0;
    
    moveLeft = false;
    moveRight = false;
    moveUp = false;
    moveDown = false;
    touchPadActive = false;
    
    lastEnemySpawn = 0;
    enemySpawnInterval = 2000; // Start with a longer interval (easier)
    lastStarSpawn = 0;
    lastHeartSpawn = 0;
    lastPowerUpSpawn = 0;
    
    updateUI();
}

// Start the game
function startGame() {
    document.getElementById('main-menu').style.display = 'none';
    gameActive = true;
}

// Pause the game
function pauseGame() {
    if (!gameActive || gamePaused) return;
    
    gamePaused = true;
    document.getElementById('pause-menu').style.display = 'block';
}

// Resume the game
function resumeGame() {
    gamePaused = false;
    document.getElementById('pause-menu').style.display = 'none';
}

// Restart the game
function restartGame() {
    document.getElementById('pause-menu').style.display = 'none';
    document.getElementById('game-over-menu').style.display = 'none';
    resetGame();
    startGame();
}

// Game over
function gameOver() {
    gameActive = false;
    gameOverSound.play().catch(err => console.log('Audio play failed:', err));
    document.getElementById('final-score').textContent = `النقاط: ${score}`;
    document.getElementById('game-over-menu').style.display = 'block';
}

// Update the UI
function updateUI() {
    document.getElementById('score').textContent = `النقاط: ${score}`;
    document.getElementById('lives').textContent = `الأرواح: ${lives}`;
    document.getElementById('level').textContent = `المستوى: ${level}`;
}

// Handle keyboard input
function handleKeyDown(e) {
    if (!gameActive) return;
    
    if (e.key === 'Escape') {
        if (gamePaused) resumeGame();
        else pauseGame();
        return;
    }
    
    if (gamePaused) return;
    
    switch (e.key) {
        case 'ArrowLeft':
        case 'a':
            moveLeft = true;
            break;
        case 'ArrowRight':
        case 'd':
            moveRight = true;
            break;
        case 'ArrowUp':
        case 'w':
            moveUp = true;
            break;
        case 'ArrowDown':
        case 's':
            moveDown = true;
            break;
        case ' ':
            fireBullet();
            break;
    }
}

function handleKeyUp(e) {
    switch (e.key) {
        case 'ArrowLeft':
        case 'a':
            moveLeft = false;
            break;
        case 'ArrowRight':
        case 'd':
            moveRight = false;
            break;
        case 'ArrowUp':
        case 'w':
            moveUp = false;
            break;
        case 'ArrowDown':
        case 's':
            moveDown = false;
            break;
    }
}

// Set up touch controls
function setupTouchControls() {
    const movementPad = document.getElementById('movement-pad');
    const fireButton = document.getElementById('fire-button');
    const pauseButton = document.getElementById('pause-button');
    const topPauseButton = document.getElementById('top-pause-button');
    
    // Movement pad controls
    movementPad.addEventListener('touchstart', function(e) {
        e.preventDefault();
        handleMovementTouch(e.touches[0]);
        touchPadActive = true;
    }, { passive: false });
    
    movementPad.addEventListener('touchmove', function(e) {
        e.preventDefault();
        if (touchPadActive) {
            handleMovementTouch(e.touches[0]);
        }
    }, { passive: false });
    
    movementPad.addEventListener('touchend', function(e) {
        e.preventDefault();
        touchPadActive = false;
        moveLeft = moveRight = moveUp = moveDown = false;
    }, { passive: false });
    
    // Fire button controls
    fireButton.addEventListener('touchstart', function(e) {
        e.preventDefault();
        if (gameActive && !gamePaused) {
            fireBullet();
        }
    }, { passive: false });
    
    // Pause button controls
    pauseButton.addEventListener('touchstart', function(e) {
        e.preventDefault();
        if (gameActive) {
            if (gamePaused) resumeGame();
            else pauseGame();
        }
    }, { passive: false });
    
    // Top pause button controls
    topPauseButton.addEventListener('touchstart', function(e) {
        e.preventDefault();
        if (gameActive) {
            if (gamePaused) resumeGame();
            else pauseGame();
        }
    }, { passive: false });
    
    topPauseButton.addEventListener('click', function(e) {
        if (gameActive) {
            if (gamePaused) resumeGame();
            else pauseGame();
        }
    });
    
    // Global pause on double tap
    let lastTapTime = 0;
    canvas.addEventListener('touchstart', function(e) {
        const now = new Date().getTime();
        const timeDiff = now - lastTapTime;
        
        if (timeDiff < 300 && timeDiff > 0) {
            if (gamePaused) resumeGame();
            else pauseGame();
            e.preventDefault();
        }
        
        lastTapTime = now;
    });
}

// Handle movement touch
function handleMovementTouch(touch) {
    if (!gameActive || gamePaused) return;
    
    const movementPad = document.getElementById('movement-pad');
    const rect = movementPad.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const touchX = touch.clientX;
    const touchY = touch.clientY;
    
    const diffX = touchX - centerX;
    const diffY = touchY - centerY;
    
    // Reset movement
    moveLeft = moveRight = moveUp = moveDown = false;
    
    // Threshold for movement detection
    const threshold = 15;
    
    // Horizontal movement
    if (diffX < -threshold) moveLeft = true;
    if (diffX > threshold) moveRight = true;
    
    // Vertical movement
    if (diffY < -threshold) moveUp = true;
    if (diffY > threshold) moveDown = true;
}

// Fire a bullet
function fireBullet() {
    if (!gameActive || gamePaused) return;
    
    const bullet = {
        x: player.x + player.width / 2 - 3,
        y: player.y - 10,
        width: 6,
        height: 15,
        speed: 10,
        color: '#f00'
    };
    
    bullets.push(bullet);
    shootSound.currentTime = 0;
    shootSound.play().catch(err => console.log('Audio play failed:', err));
}

// Update player position
function updatePlayer() {
    if (moveLeft && player.x > 0) {
        player.x -= player.speed;
    }
    if (moveRight && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (moveUp && player.y > 0) {
        player.y -= player.speed;
    }
    if (moveDown && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
}

// Update bullets
function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        // Regular player bullets go up
        if (!bullets[i].fromBoss) {
            bullets[i].y -= bullets[i].speed;
            
            // Remove bullets that go off screen
            if (bullets[i].y + bullets[i].height < 0) {
                bullets.splice(i, 1);
            }
        } 
        // Boss bullets go down
        else {
            bullets[i].y += bullets[i].speed;
            
            // For angled bullets
            if (bullets[i].speedX) {
                bullets[i].x += bullets[i].speedX;
            }
            
            // Remove bullets that go off screen
            if (bullets[i].y > canvas.height) {
                bullets.splice(i, 1);
            }
        }
    }
}

// Update enemies
function updateEnemies() {
    const now = Date.now();
    
    // If boss is active, don't spawn regular enemies
    if (!bossActive) {
        // Spawn new enemies
        if (now - lastEnemySpawn > enemySpawnInterval) {
            spawnEnemy();
            lastEnemySpawn = now;
        }
    } else {
        // Update boss if active
        updateBoss();
    }
    
    // Spawn hearts occasionally
    if (now - lastHeartSpawn > 15000) { // Every 15 seconds
        if (Math.random() < 0.5) { // 50% chance
            spawnHeart();
        }
        lastHeartSpawn = now;
    }
    
    // Spawn power-ups occasionally
    if (now - lastPowerUpSpawn > 20000) { // Every 20 seconds
        if (Math.random() < 0.7) { // 70% chance
            spawnPowerUp();
        }
        lastPowerUpSpawn = now;
    }
    
    // Move enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        // Apply enemy slowdown if active
        const speedModifier = enemySlowdown > 0 ? 0.5 : 1;
        enemies[i].y += enemies[i].speed * speedModifier;
        
        // Random horizontal movement
        if (Math.random() < 0.02) {
            enemies[i].x += Math.random() * 10 - 5;
        }
        
        // Keep enemies within the screen width
        if (enemies[i].x < 0) enemies[i].x = 0;
        if (enemies[i].x > canvas.width - enemies[i].width) enemies[i].x = canvas.width - enemies[i].width;
        
        // Remove enemies that go off screen and reduce lives
        if (enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
            lives--;
            updateUI();
            
            if (lives <= 0) {
                gameOver();
            }
        }
    }
}

// Spawn a new enemy
function spawnEnemy() {
    const enemyWidth = 40 + Math.random() * 20;
    const enemy = {
        x: Math.random() * (canvas.width - enemyWidth),
        y: -50,
        width: enemyWidth,
        height: enemyWidth,
        speed: 1 + Math.random() * level * 0.7, // Reduced initial speed
        color: `hsl(${Math.random() * 360}, 70%, 50%)`
    };
    
    enemies.push(enemy);
}

// Spawn a heart
function spawnHeart() {
    const heart = {
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        speed: 2,
        color: '#ff4466'
    };
    
    hearts.push(heart);
}

// Spawn a power-up
function spawnPowerUp() {
    const type = Math.random() < 0.5 ? 'shield' : 'slow';
    const powerUp = {
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        speed: 2,
        type: type,
        color: type === 'shield' ? '#55bbff' : '#ccff00'
    };
    
    powerUps.push(powerUp);
}

// Update hearts
function updateHearts() {
    for (let i = hearts.length - 1; i >= 0; i--) {
        hearts[i].y += hearts[i].speed;
        
        // Remove hearts that go off screen
        if (hearts[i].y > canvas.height) {
            hearts.splice(i, 1);
        }
    }
}

// Update power-ups
function updatePowerUps() {
    // Update active power-up timers
    if (playerShield > 0) {
        playerShield--;
        if (playerShield === 0) {
            player.color = '#48f'; // Reset color when shield ends
        }
    }
    
    if (enemySlowdown > 0) {
        enemySlowdown--;
    }
    
    // Move power-ups
    for (let i = powerUps.length - 1; i >= 0; i--) {
        powerUps[i].y += powerUps[i].speed;
        
        // Remove power-ups that go off screen
        if (powerUps[i].y > canvas.height) {
            powerUps.splice(i, 1);
        }
    }
}

// Update stars (background)
function updateStars() {
    const now = Date.now();
    
    // Spawn new stars
    if (now - lastStarSpawn > 100) {
        const star = {
            x: Math.random() * canvas.width,
            y: -5,
            size: 1 + Math.random() * 3,
            speed: 1 + Math.random() * 5,
            opacity: 0.3 + Math.random() * 0.7
        };
        
        stars.push(star);
        lastStarSpawn = now;
    }
    
    // Move stars
    for (let i = stars.length - 1; i >= 0; i--) {
        stars[i].y += stars[i].speed;
        
        // Remove stars that go off screen
        if (stars[i].y > canvas.height) {
            stars.splice(i, 1);
        }
    }
}

// Update explosions
function updateExplosions() {
    for (let i = explosions.length - 1; i >= 0; i--) {
        explosions[i].life -= 1;
        
        if (explosions[i].life <= 0) {
            explosions.splice(i, 1);
        }
    }
}

// Apply power-up effect
function applyPowerUp(type) {
    if (type === 'shield') {
        playerShield = 600; // 10 seconds (60fps * 10)
        player.color = '#55bbff'; // Change color to indicate shield
    } else if (type === 'slow') {
        enemySlowdown = 600; // 10 seconds (60fps * 10)
    }
    
    // Create a special effect
    createPowerUpEffect(player.x + player.width/2, player.y + player.height/2, type);
}

// Create a power-up effect animation
function createPowerUpEffect(x, y, type) {
    const particleCount = 20;
    const color = type === 'shield' ? '#55bbff' : '#ccff00';
    
    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 15;
        
        const explosion = {
            x: x,
            y: y,
            radius: 2 + Math.random() * 3,
            color: color,
            speedX: Math.cos(angle) * distance * 0.1,
            speedY: Math.sin(angle) * distance * 0.1,
            life: 30 + Math.random() * 10
        };
        
        explosions.push(explosion);
    }
}

// Check if two objects collide
function collision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// Create an explosion
function createExplosion(x, y, size = 1) {
    const particleCount = 15 * size;
    
    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 20 * size;
        
        const explosion = {
            x: x,
            y: y,
            radius: 2 + Math.random() * 3 * size,
            color: `hsl(${Math.random() * 60 + 10}, 100%, 50%)`,
            speedX: Math.cos(angle) * distance * 0.1,
            speedY: Math.sin(angle) * distance * 0.1,
            life: 20 + Math.random() * 10
        };
        
        explosions.push(explosion);
    }
}

// Create a heart collection effect
function createHeartEffect(x, y) {
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 10;
        
        const explosion = {
            x: x,
            y: y,
            radius: 2 + Math.random() * 3,
            color: '#ff88aa',
            speedX: Math.cos(angle) * distance * 0.1,
            speedY: Math.sin(angle) * distance * 0.1,
            life: 20 + Math.random() * 10
        };
        
        explosions.push(explosion);
    }
}

// Level up
function levelUp() {
    level++;
    enemySpawnInterval = Math.max(400, 2000 - level * 100); // Adjusted for easier progression
    updateUI();
    
    // Spawn boss at the beginning of level 3 and every level after
    if (level >= 3) {
        spawnBoss();
    }
}

// Create a boss spaceship
function spawnBoss() {
    // Clear existing enemies to make room for the boss
    enemies = [];
    
    const bossWidth = 150;
    const bossHeight = 100;
    
    boss = {
        x: canvas.width / 2 - bossWidth / 2,
        y: 50,
        width: bossWidth,
        height: bossHeight,
        speed: 2,
        color: '#f04',
        health: 100,
        maxHealth: 100,
        shootDelay: 1000,
        moveDirection: 1, // 1 for right, -1 for left
        lastShot: 0
    };
    
    bossActive = true;
    bossSound.play().catch(err => console.log('Audio play failed:', err));
}

// Update boss
function updateBoss() {
    if (!boss) return;
    
    // Move boss horizontally
    boss.x += boss.speed * boss.moveDirection;
    
    // Change direction when reaching edges
    if (boss.x <= 0) {
        boss.moveDirection = 1;
    } else if (boss.x + boss.width >= canvas.width) {
        boss.moveDirection = -1;
    }
    
    // Shoot periodically
    const now = Date.now();
    if (now - boss.lastShot > boss.shootDelay) {
        bossFire();
        boss.lastShot = now;
    }
}

// Boss fires bullet
function bossFire() {
    // Create boss bullets (3 bullets in a spread pattern)
    const bulletSpeed = 5;
    const bulletWidth = 8;
    const bulletHeight = 20;
    
    // Center bullet
    const bullet1 = {
        x: boss.x + boss.width / 2 - bulletWidth / 2,
        y: boss.y + boss.height,
        width: bulletWidth,
        height: bulletHeight,
        speed: bulletSpeed,
        color: '#ff0',
        fromBoss: true
    };
    
    // Left bullet (angled)
    const bullet2 = {
        x: boss.x + boss.width / 4 - bulletWidth / 2,
        y: boss.y + boss.height,
        width: bulletWidth,
        height: bulletHeight,
        speed: bulletSpeed,
        speedX: -1,
        color: '#ff0',
        fromBoss: true
    };
    
    // Right bullet (angled)
    const bullet3 = {
        x: boss.x + (boss.width * 3/4) - bulletWidth / 2,
        y: boss.y + boss.height,
        width: bulletWidth,
        height: bulletHeight,
        speed: bulletSpeed,
        speedX: 1,
        color: '#ff0',
        fromBoss: true
    };
    
    bullets.push(bullet1, bullet2, bullet3);
    shootSound.currentTime = 0;
    shootSound.play().catch(err => console.log('Audio play failed:', err));
}

// Check for collisions
function checkCollisions() {
    // Check bullet-enemy collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
        // Skip boss bullets
        if (bullets[i].fromBoss) continue;
        
        // Check collisions with regular enemies
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (collision(bullets[i], enemies[j])) {
                // Create explosion
                createExplosion(enemies[j].x + enemies[j].width/2, enemies[j].y + enemies[j].height/2);
                explosionSound.currentTime = 0;
                explosionSound.play().catch(err => console.log('Audio play failed:', err));
                
                // Remove the bullet and enemy
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                
                // Increase score
                score += 10 * level;
                updateUI();
                
                // Level up every 500 points
                if (score > 0 && score % 500 === 0) {
                    levelUp();
                }
                
                break;
            }
        }
        
        // Check collisions with boss
        if (boss && i < bullets.length && collision(bullets[i], boss)) {
            // Create small explosion
            createExplosion(bullets[i].x, bullets[i].y, 0.5);
            
            // Remove the bullet
            bullets.splice(i, 1);
            
            // Reduce boss health
            boss.health -= 5;
            
            // Check if boss is defeated
            if (boss.health <= 0) {
                // Create large explosion
                createExplosion(boss.x + boss.width/2, boss.y + boss.height/2, 3);
                bossSound.play().catch(err => console.log('Audio play failed:', err));
                
                // Increase score
                score += 100 * level;
                
                // Clear boss
                boss = null;
                bossActive = false;
                
                // Award bonus life
                lives++;
                
                // Update UI
                updateUI();
            }
            
            break;
        }
    }
    
    // Check player-enemy collisions
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (collision(player, enemies[i])) {
            // Create explosion
            createExplosion(enemies[i].x + enemies[i].width/2, enemies[i].y + enemies[i].height/2);
            
            // Remove the enemy
            enemies.splice(i, 1);
            
            // If shield is active, don't reduce lives
            if (playerShield <= 0) {
                // Decrease lives
                lives--;
                updateUI();
                
                if (lives <= 0) {
                    createExplosion(player.x + player.width/2, player.y + player.height/2, 2);
                    gameOver();
                }
            }
        }
    }
    
    // Check player-boss bullet collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
        if (bullets[i].fromBoss && collision(player, bullets[i])) {
            // Create explosion
            createExplosion(bullets[i].x, bullets[i].y, 0.5);
            
            // Remove the bullet
            bullets.splice(i, 1);
            
            // If shield is active, don't reduce lives
            if (playerShield <= 0) {
                // Decrease lives
                lives--;
                updateUI();
                
                if (lives <= 0) {
                    createExplosion(player.x + player.width/2, player.y + player.height/2, 2);
                    gameOver();
                }
            }
        }
    }
    
    // Check player-heart collisions
    for (let i = hearts.length - 1; i >= 0; i--) {
        if (collision(player, hearts[i])) {
            // Create a special effect
            createHeartEffect(hearts[i].x + hearts[i].width/2, hearts[i].y + hearts[i].height/2);
            heartSound.currentTime = 0;
            heartSound.play().catch(err => console.log('Audio play failed:', err));
            
            // Remove the heart
            hearts.splice(i, 1);
            
            // Increase lives
            lives++;
            updateUI();
        }
    }
    
    // Check player-powerUp collisions
    for (let i = powerUps.length - 1; i >= 0; i--) {
        if (collision(player, powerUps[i])) {
            // Apply the power-up effect
            applyPowerUp(powerUps[i].type);
            powerUpSound.currentTime = 0;
            powerUpSound.play().catch(err => console.log('Audio play failed:', err));
            
            // Remove the power-up
            powerUps.splice(i, 1);
        }
    }
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw stars
    for (const star of stars) {
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    
    // Draw player spaceship
    ctx.fillStyle = player.color;
    
    // Draw shield if active
    if (playerShield > 0) {
        ctx.strokeStyle = '#55bbff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width * 0.8, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    // Draw engine flame
    ctx.fillStyle = '#f83';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2 - 10, player.y + player.height);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height + 15);
    ctx.lineTo(player.x + player.width / 2 + 10, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    // Draw bullets
    for (const bullet of bullets) {
        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
    
    // Draw boss if active
    if (boss) {
        // Draw boss ship
        ctx.fillStyle = boss.color;
        ctx.beginPath();
        ctx.moveTo(boss.x + boss.width / 2, boss.y);
        ctx.lineTo(boss.x + boss.width, boss.y + boss.height / 2);
        ctx.lineTo(boss.x + boss.width * 3/4, boss.y + boss.height);
        ctx.lineTo(boss.x + boss.width / 4, boss.y + boss.height);
        ctx.lineTo(boss.x, boss.y + boss.height / 2);
        ctx.closePath();
        ctx.fill();
        
        // Draw boss details
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(boss.x + boss.width / 2, boss.y + boss.height / 3, boss.width / 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw boss health bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(boss.x, boss.y - 20, boss.width, 10);
        
        ctx.fillStyle = '#0f0';
        const healthBarWidth = (boss.health / boss.maxHealth) * boss.width;
        ctx.fillRect(boss.x, boss.y - 20, healthBarWidth, 10);
    }
    
    // Draw enemies
    for (const enemy of enemies) {
        ctx.fillStyle = enemy.color;
        
        // Draw enemy spaceship
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height);
        ctx.lineTo(enemy.x + enemy.width, enemy.y);
        ctx.lineTo(enemy.x, enemy.y);
        ctx.closePath();
        ctx.fill();
        
        // Draw enemy details
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw hearts
    for (const heart of hearts) {
        // Heart shape
        ctx.fillStyle = heart.color;
        ctx.beginPath();
        const topLeftX = heart.x + heart.width / 2;
        const topLeftY = heart.y + heart.height / 5;
        
        // Draw a heart shape
        ctx.moveTo(topLeftX, topLeftY + heart.height / 5);
        
        // Left curve
        ctx.bezierCurveTo(
            topLeftX - heart.width / 2, topLeftY - heart.height / 3,
            topLeftX - heart.width / 2, topLeftY + heart.height / 3,
            topLeftX, topLeftY + heart.height / 1.5
        );
        
        // Right curve
        ctx.bezierCurveTo(
            topLeftX + heart.width / 2, topLeftY + heart.height / 3,
            topLeftX + heart.width / 2, topLeftY - heart.height / 3,
            topLeftX, topLeftY + heart.height / 5
        );
        
        ctx.fill();
    }
    
    // Draw power-ups
    for (const powerUp of powerUps) {
        ctx.fillStyle = powerUp.color;
        ctx.beginPath();
        ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, powerUp.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw power-up icon
        ctx.fillStyle = '#fff';
        if (powerUp.type === 'shield') {
            // Shield icon
            ctx.beginPath();
            ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, powerUp.width / 4, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Slow icon (clock-like)
            ctx.beginPath();
            ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, powerUp.width / 4, 0, Math.PI * 1.5);
            ctx.lineTo(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2);
            ctx.closePath();
            ctx.fill();
        }
    }
    
    // Draw explosions
    for (const explosion of explosions) {
        ctx.fillStyle = explosion.color;
        ctx.beginPath();
        ctx.arc(
            explosion.x + explosion.speedX * (20 - explosion.life),
            explosion.y + explosion.speedY * (20 - explosion.life),
            explosion.radius * (explosion.life / 30),
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    
    // Draw status indicators for active power-ups
    if (playerShield > 0 || enemySlowdown > 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(10, canvas.height - 40, 140, 30);
        
        if (playerShield > 0) {
            ctx.fillStyle = '#55bbff';
            ctx.fillRect(15, canvas.height - 35, (playerShield / 600) * 60, 10);
            ctx.fillStyle = '#fff';
            ctx.font = '10px Arial';
            ctx.fillText('درع', 30, canvas.height - 25);
        }
        
        if (enemySlowdown > 0) {
            ctx.fillStyle = '#ccff00';
            ctx.fillRect(80, canvas.height - 35, (enemySlowdown / 600) * 60, 10);
            ctx.fillStyle = '#fff';
            ctx.font = '10px Arial';
            ctx.fillText('إبطاء', 90, canvas.height - 25);
        }
    }
}

// Main game loop
function gameLoop() {
    if (gameActive && !gamePaused) {
        updatePlayer();
        updateBullets();
        updateEnemies();
        updateHearts();
        updatePowerUps();
        updateExplosions();
        checkCollisions();
    }
    
    updateStars();
    draw();
    
    animationFrameId = window.requestAnimationFrame(gameLoop);
}

// Start the game when page loads
window.onload = init;