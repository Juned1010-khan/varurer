// Scroll Sequence Animation Logic

document.addEventListener('DOMContentLoaded', () => {
    const totalFrames = 40;
    const images = [];
    let loadedImagesCount = 0;
    
    // UI Elements
    const loader = document.getElementById('loader');
    const loaderBar = document.getElementById('loader-bar');
    const loaderText = document.getElementById('loader-text');
    const app = document.getElementById('app');
    const canvas = document.getElementById('animation-canvas');
    const ctx = canvas.getContext('2d');
    
    // Animation Tracking variables
    let targetFrame = 0;
    let currentFrame = 0;
    
    // Text overlays
    const narrativeCards = document.querySelectorAll('.narrative-card');

    // 1. Preload all 40 frames
    function preloadImages() {
        for (let i = 1; i <= totalFrames; i++) {
            const img = new Image();
            const frameNum = String(i).padStart(3, '0');
            img.src = `ezgif-frame-${frameNum}.jpg`;
            img.onload = onImageLoad;
            img.onerror = () => {
                console.error(`Failed to load frame: ezgif-frame-${frameNum}.jpg`);
                // Continue loading sequence even if one fails
                onImageLoad();
            };
            images.push(img);
        }
    }

    function onImageLoad() {
        loadedImagesCount++;
        const percent = Math.round((loadedImagesCount / totalFrames) * 100);
        
        // Update loader progress bar and text
        loaderBar.style.width = `${percent}%`;
        loaderText.textContent = `${percent}%`;
        
        if (loadedImagesCount === totalFrames) {
            // Once all frames loaded, enter the app
            setTimeout(initApp, 400); // Tiny pause for a nice completed load feeling
        }
    }

    // 2. Initialize App and start render loops
    function initApp() {
        // Fade out loader
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
        
        // Show app with fade in
        app.classList.remove('app-hidden');
        app.classList.add('app-visible');
        
        // Resize canvas and draw first frame
        resizeCanvas();
        drawFrame(images[0]);
        
        // Start requestAnimationFrame loop
        requestAnimationFrame(renderLoop);
        
        // Listeners
        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('scroll', handleScroll);
    }

    // 3. Resize Canvas for High-DPI/Retina screens
    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        
        // Scale canvas back to fit viewport via CSS
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        
        ctx.scale(dpr, dpr);
        
        // Draw the frame immediately on resize
        const currentFrameIndex = Math.round(currentFrame);
        if (images[currentFrameIndex]) {
            drawFrame(images[currentFrameIndex]);
        }
    }

    // 4. Draw frame centered (object-fit: contain logic)
    function drawFrame(img) {
        if (!img || !img.complete) return;
        
        const canvasWidth = window.innerWidth;
        const canvasHeight = window.innerHeight;
        
        const imgWidth = 1920;
        const imgHeight = 1080;
        
        // Calculate fit scaling (mimic object-fit: contain to ensure full aspect ratio is preserved)
        const scale = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight);
        const drawWidth = imgWidth * scale;
        const drawHeight = imgHeight * scale;
        
        const x = (canvasWidth - drawWidth) / 2;
        const y = (canvasHeight - drawHeight) / 2;
        
        // Clear background with the precise image corner color
        ctx.fillStyle = '#9b8d84';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        ctx.drawImage(img, x, y, drawWidth, drawHeight);
    }

    // 5. Scroll calculation
    function handleScroll() {
        const scrollSection = document.getElementById('scroll-sequence');
        if (!scrollSection) return;
        
        const sectionRect = scrollSection.getBoundingClientRect();
        const sectionTop = scrollSection.offsetTop;
        const sectionHeight = scrollSection.offsetHeight;
        const viewportHeight = window.innerHeight;
        
        // Calculate how far we scrolled inside the sequence section
        const totalScrollRange = sectionHeight - viewportHeight;
        const currentScrollOffset = window.pageYOffset - sectionTop;
        
        let scrollFraction = currentScrollOffset / totalScrollRange;
        scrollFraction = Math.max(0, Math.min(1, scrollFraction));
        
        // Set target frame (index goes from 0 to 39)
        targetFrame = scrollFraction * (totalFrames - 1);
    }

    // 6. Smooth Lerping Loop
    function renderLoop() {
        // Interpolate current frame towards target frame
        const diff = targetFrame - currentFrame;
        
        if (Math.abs(diff) < 0.005) {
            currentFrame = targetFrame;
        } else {
            // Adjust factor (e.g. 0.08) for slick scroll easing
            currentFrame += diff * 0.08;
        }
        
        const frameIndex = Math.min(totalFrames - 1, Math.max(0, Math.round(currentFrame)));
        
        // Draw frame onto canvas
        const activeImg = images[frameIndex];
        if (activeImg) {
            drawFrame(activeImg);
        }
        
        // Update floating narrative overlays
        updateNarratives(frameIndex);
        
        requestAnimationFrame(renderLoop);
    }

    // 7. Toggle narrative visibility based on active frame range
    function updateNarratives(frameIndex) {
        narrativeCards.forEach(card => {
            const start = parseInt(card.getAttribute('data-frame-start'), 10);
            const end = parseInt(card.getAttribute('data-frame-end'), 10);
            
            if (frameIndex >= start && frameIndex <= end) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    }

    // Run preload
    preloadImages();
});
