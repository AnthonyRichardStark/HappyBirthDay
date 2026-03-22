const imageUrls = [
    'images/1000252875.jpg.jpeg',
    'images/1000252882.jpg.jpeg',
    'images/1000255196.jpg.jpeg',
    'images/1000255941.jpg.jpeg',
    'images/1000257666.jpg.jpeg',
    'images/1000260364.jpg.jpeg',
    'images/1000260370.jpg.jpeg',
    'images/1000264134.jpg.jpeg',
    'images/1000265711.jpg.jpeg',
    'images/1000268227.jpg.jpeg',
    'images/IMG-20260321-WA0033.jpg.jpeg',
    'images/IMG-20260322-WA0030.jpg.jpeg',
    'images/IMG-20260322-WA0061.jpg.jpeg'
];

// Setup Scene, Camera, Renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a050f');
scene.fog = new THREE.FogExp2('#1a050f', 0.025); // Match bg color for depth

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
// Start camera pushed in, so it feels like we zoom out to the memories
camera.position.set(0, 0, 0); 

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xff4d6d, 1.5, 20);
pointLight.position.set(0, 0, 0);
scene.add(pointLight);

// Function to create a heart texture
function createHeartTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    ctx.beginPath();
    ctx.moveTo(32, 16);
    ctx.bezierCurveTo(32, 12, 28, 0, 16, 0);
    ctx.bezierCurveTo(0, 0, 0, 24, 0, 24);
    ctx.bezierCurveTo(0, 36, 16, 48, 32, 64);
    ctx.bezierCurveTo(48, 48, 64, 36, 64, 24);
    ctx.bezierCurveTo(64, 24, 64, 0, 48, 0);
    ctx.bezierCurveTo(36, 0, 32, 12, 32, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    
    return new THREE.CanvasTexture(canvas);
}

const heartTexture = createHeartTexture();

// Particles
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 1500;
const posArray = new Float32Array(particlesCount * 3);
const colorsArray = new Float32Array(particlesCount * 3);
const colorChoices = [new THREE.Color('#ff4d6d'), new THREE.Color('#ff8fa3'), new THREE.Color('#c9184a'), new THREE.Color('#fff0f3')];

for(let i = 0; i < particlesCount; i++) {
    posArray[i*3] = (Math.random() - 0.5) * 60;
    posArray[i*3+1] = (Math.random() - 0.5) * 60;
    posArray[i*3+2] = (Math.random() - 0.5) * 60;
    
    const color = colorChoices[Math.floor(Math.random() * colorChoices.length)];
    colorsArray[i*3] = color.r;
    colorsArray[i*3+1] = color.g;
    colorsArray[i*3+2] = color.b;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.8,
    map: heartTexture,
    transparent: true,
    opacity: 0.6,
    vertexColors: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Gallery Group
const galleryGroup = new THREE.Group();
galleryGroup.visible = false; // Add this line to hide the photos during the intro and letter screens
scene.add(galleryGroup);

// Load Textures
const textureLoader = new THREE.TextureLoader();
const loadedTextures = [];
let loadedCount = 0;
const totalImages = imageUrls.length;

const startBtn = document.getElementById('start-btn');
startBtn.disabled = true;
startBtn.textContent = 'Gathering Photos... (0%)';

imageUrls.forEach((url) => {
    textureLoader.load(url, (texture) => {
        texture.encoding = THREE.sRGBEncoding;
        loadedTextures.push(texture);
        
        loadedCount++;
        const progress = Math.round((loadedCount / totalImages) * 100);
        startBtn.textContent = `Gathering Photos... (${progress}%)`;
        
        if (loadedCount === totalImages) {
            startBtn.disabled = false;
            startBtn.textContent = 'Open My Letter';
            createGalleryUniverse();
        }
    });
});

function createGalleryUniverse() {
    const totalPhotos = 45; // Enough to fill the whole 3D sky without crowding
    
    for(let i = 0; i < totalPhotos; i++) {
        let texture;
        let isLargeAndNear = false;
        
        // Guarantee the first 13 images are the unique loaded ones
        if (i < loadedTextures.length) {
            texture = loadedTextures[i];
            isLargeAndNear = true;
        } else {
            texture = loadedTextures[Math.floor(Math.random() * loadedTextures.length)];
        }
        
        const aspect = texture.image.width / texture.image.height;
        // Large prominent foreground vs smaller background
        const height = isLargeAndNear ? 6 : 3.5; 
        const width = height * aspect;
        
        const geometry = new THREE.PlaneGeometry(width, height);
        const material = new THREE.MeshBasicMaterial({ 
            map: texture, 
            side: THREE.DoubleSide 
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        const frameGeo = new THREE.PlaneGeometry(width + 0.15, height + 0.15);
        const frameMat = new THREE.MeshBasicMaterial({ color: 0xfffcf0, side: THREE.DoubleSide });
        const frame = new THREE.Mesh(frameGeo, frameMat);
        
        const goldFrameGeo = new THREE.PlaneGeometry(width + 0.18, height + 0.18);
        const goldFrameMat = new THREE.MeshBasicMaterial({ color: 0xb76e79, side: THREE.DoubleSide });
        const goldFrame = new THREE.Mesh(goldFrameGeo, goldFrameMat);

        const photoGroup = new THREE.Group();
        goldFrame.position.z = -0.02;
        frame.position.z = -0.01;
        photoGroup.add(goldFrame);
        photoGroup.add(frame);
        photoGroup.add(mesh);
        
        let theta, phi, radius;
        
        if (isLargeAndNear) {
            // Main 13 unique photos: distribute them perfectly around the user centrally
            theta = (i / loadedTextures.length) * Math.PI * 2;
            // Keep them generally at eye level (PI / 2), slightly varied up and down to look organic
            phi = (Math.PI / 2) + (Math.random() - 0.5) * 0.4;
            radius = 14; 
        } else {
            // Remaining 32 photos: full spherical galaxy distribution in the background
            theta = Math.random() * Math.PI * 2; 
            phi = Math.acos((Math.random() * 2) - 1); 
            radius = 22 + Math.random() * 25; // Farther away
        }
        
        photoGroup.position.x = radius * Math.sin(phi) * Math.cos(theta);
        photoGroup.position.y = radius * Math.cos(phi);
        photoGroup.position.z = radius * Math.sin(phi) * Math.sin(theta);
        
        // Make photos gaze perfectly at the center point from any angle (above or below)
        photoGroup.lookAt(0, 0, 0); 
        
        photoGroup.userData = {
            floatOffset: Math.random() * Math.PI * 2,
            yBase: photoGroup.position.y
        };

        galleryGroup.add(photoGroup);
    }
}

// Interaction Variables
let targetRotationY = 0;
let currentRotationY = 0;
let targetRotationX = 0;
let currentRotationX = 0;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let hasStarted = false;

const galleryBtn = document.getElementById('gallery-btn');

// Start Experience: Show Letter
startBtn.addEventListener('click', () => {
    document.getElementById('ui-container').classList.add('hide');
    
    // Show Letter
    const letterContainer = document.getElementById('letter-container');
    letterContainer.classList.add('show');
    
    // Animate letter paragraphs
    const paragraphs = letterContainer.querySelectorAll('p');
    paragraphs.forEach((p, index) => {
        p.style.animation = `fadeUp 1.5s forwards ease-out ${0.5 + index * 2}s`;
    });
    
    // Animate button
    const btnWrapper = letterContainer.querySelector('.letter-btn-wrapper');
    btnWrapper.style.animation = `fadeUp 1.5s forwards ease-out ${0.5 + paragraphs.length * 2}s`;
});

// Proceed to Gallery
galleryBtn.addEventListener('click', () => {
    document.getElementById('letter-container').classList.remove('show');
    galleryGroup.visible = true; // Reveal the photos!
    hasStarted = true;
    setTimeout(() => {
        document.getElementById('drag-hint').classList.add('show');
    }, 2000);
});

// Event Listeners for Interaction
const isMobile = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

document.addEventListener('mousedown', (e) => {
    if (!hasStarted) return;
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
    document.getElementById('drag-hint').classList.remove('show');
});

document.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        
        targetRotationY += deltaX * 0.005; // Horizontal Sensitivity
        targetRotationX += deltaY * 0.005; // Vertical Sensitivity
        
        // Constrain vertical rotation so you don't flip upside down
        targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotationX));
    }
    previousMousePosition = { x: e.clientX, y: e.clientY };
});

document.addEventListener('mouseup', () => {
    isDragging = false;
});

document.addEventListener('touchstart', (e) => {
    if (!hasStarted) return;
    isDragging = true;
    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    document.getElementById('drag-hint').classList.remove('show');
});

document.addEventListener('touchmove', (e) => {
    if (isDragging) {
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;
        
        targetRotationY += deltaX * 0.005;
        targetRotationX += deltaY * 0.005;
        
        targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotationX));
    }
    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});

document.addEventListener('touchend', () => {
    isDragging = false;
});

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
let targetCameraZ = 0;

function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    if (hasStarted) {
        targetCameraZ = 0; // The gallery is located around 0,0,0. Camera should step back.
        // Wait, gallery radius is 9. To see it gracefully, camera should be inside the cylinder or outside.
        // If camera is at Z = 0, we are inside the circle looking at photos curving around us!
        // That is actually beautiful.
        // But let's rotate the whole group around us so it sweeps past!
        
        if (!isDragging) {
            targetRotationY -= 0.001; // Auto rotation sweep horizontally
        }
    } else {
        // Before starting, slowly rotate particles
        targetCameraZ = 0;
    }

    // Smooth lerp for horizontal and vertical rotation
    currentRotationY += (targetRotationY - currentRotationY) * 0.05;
    currentRotationX += (targetRotationX - currentRotationX) * 0.05;
    
    galleryGroup.rotation.y = currentRotationY;
    galleryGroup.rotation.x = currentRotationX;

    // Animate photos gently floating
    galleryGroup.children.forEach((photoGroup) => {
        if (photoGroup.userData && photoGroup.userData.yBase !== undefined) {
            photoGroup.position.y = photoGroup.userData.yBase + Math.sin(time * 1.5 + photoGroup.userData.floatOffset) * 0.8;
        }
    });

    // Animate particles
    particlesMesh.rotation.y -= 0.0003;
    particlesMesh.rotation.x += 0.0001;

    renderer.render(scene, camera);
}

animate();
