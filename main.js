import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

class MillenniumFalconViewer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.model = null;
        this.isAutoRotating = false;
        
        this.init();
        this.setupEventListeners();
        this.loadModel();
    }

    init() {
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000000);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        document.body.appendChild(this.renderer.domElement);

        // Create scene
        this.scene = new THREE.Scene();

        // Add starfield background
        this.createStarfield();

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            45, 
            window.innerWidth / window.innerHeight, 
            1, 
            1000
        );
        this.camera.position.set(4, 5, 11);

        // Create controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.enablePan = false;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 20;
        this.controls.minPolarAngle = 0.5;
        this.controls.maxPolarAngle = 1.5;
        this.controls.autoRotate = false;
        this.controls.target = new THREE.Vector3(0, 1, 0);
        this.controls.update();

        // Create ground
        this.createGround();

        // Create lighting
        this.createLighting();

        // Start animation loop
        this.animate();
    }

    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 2,
            sizeAttenuation: false
        });

        const starsVertices = [];
        for (let i = 0; i < 10000; i++) {
            const x = (Math.random() - 0.5) * 2000;
            const y = (Math.random() - 0.5) * 2000;
            const z = (Math.random() - 0.5) * 2000;
            starsVertices.push(x, y, z);
        }

        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starField);
    }

    createGround() {
        const groundGeometry = new THREE.PlaneGeometry(20, 20, 32, 32);
        groundGeometry.rotateX(-Math.PI / 2);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            side: THREE.DoubleSide,
            roughness: 0.8,
            metalness: 0.2
        });
        const groundMesh = new THREE.Mesh(groundGeometry, groundMaterial);
        groundMesh.castShadow = false;
        groundMesh.receiveShadow = true;
        this.scene.add(groundMesh);
    }

    createLighting() {
        // Main spotlight
        const spotLight = new THREE.SpotLight(0xffffff, 3000, 100, 0.22, 1);
        spotLight.position.set(0, 25, 0);
        spotLight.castShadow = true;
        spotLight.shadow.bias = -0.0001;
        this.scene.add(spotLight);

        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        // Additional fill lights
        const fillLight1 = new THREE.DirectionalLight(0x4080ff, 0.5);
        fillLight1.position.set(-10, 10, 5);
        this.scene.add(fillLight1);

        const fillLight2 = new THREE.DirectionalLight(0xff8040, 0.3);
        fillLight2.position.set(10, 5, -5);
        this.scene.add(fillLight2);
    }

    loadModel() {
        const loader = new GLTFLoader();
        const progressBar = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        const progressContainer = document.getElementById('progress-container');
        const loadingError = document.getElementById('loading-error');

        // Try to load custom model, fallback to procedural model if not found
        loader.load(
            './models/delta.gltf', // Replace 'your-model.gltf' with your actual filename
            (gltf) => {
                // Model loaded successfully
                this.model = gltf.scene;
                
                // Position and scale the model as needed
                this.model.position.set(0, 1, 0);
                this.model.scale.set(1, 1, 1); // Adjust scale if needed
                
                // Enable shadows for all meshes in the model
                this.model.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                
                this.scene.add(this.model);
                
                // Hide loading screen
                progressContainer.style.display = 'none';
                
                console.log('Model loaded successfully!');
            },
            (progress) => {
                // Update progress bar during loading
                if (progress.total > 0) {
                    const percent = (progress.loaded / progress.total) * 100;
                    progressBar.style.width = percent + '%';
                    progressText.textContent = `Loading ${Math.round(percent)}%`;
                }
            },
            (error) => {
                // Handle loading errors - fallback to procedural model
                console.error('Error loading model:', error);
                console.log('Falling back to procedural model...');
                
                // Create procedural model as fallback
                this.createMillenniumFalconModel();
                progressContainer.style.display = 'none';
            }
        );
    }

    createMillenniumFalconModel() {
        // Create a procedural Millennium Falcon model
        const falconGroup = new THREE.Group();

        // Main circular body
        const bodyGeometry = new THREE.CylinderGeometry(2, 2, 0.3, 16);
        const bodyMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xcccccc, 
            metalness: 0.7, 
            roughness: 0.3 
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        falconGroup.add(body);

        // Front cockpit section
        const cockpitGeometry = new THREE.BoxGeometry(0.8, 0.4, 1.2);
        const cockpitMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x999999, 
            metalness: 0.8, 
            roughness: 0.2 
        });
        const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
        cockpit.position.set(1.5, 0.2, 0);
        cockpit.castShadow = true;
        cockpit.receiveShadow = true;
        falconGroup.add(cockpit);

        // Side mandibles
        const mandibleGeometry = new THREE.BoxGeometry(1.5, 0.2, 0.4);
        const mandibleMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xaaaaaa, 
            metalness: 0.6, 
            roughness: 0.4 
        });
        
        const leftMandible = new THREE.Mesh(mandibleGeometry, mandibleMaterial);
        leftMandible.position.set(0.5, 0, 1.2);
        leftMandible.castShadow = true;
        leftMandible.receiveShadow = true;
        falconGroup.add(leftMandible);

        const rightMandible = new THREE.Mesh(mandibleGeometry, mandibleMaterial);
        rightMandible.position.set(0.5, 0, -1.2);
        rightMandible.castShadow = true;
        rightMandible.receiveShadow = true;
        falconGroup.add(rightMandible);

        // Engine details
        const engineGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.6, 8);
        const engineMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x444444, 
            metalness: 0.9, 
            roughness: 0.1 
        });
        
        const engine1 = new THREE.Mesh(engineGeometry, engineMaterial);
        engine1.position.set(-1.5, 0, 0.5);
        engine1.rotateZ(Math.PI / 2);
        engine1.castShadow = true;
        falconGroup.add(engine1);

        const engine2 = new THREE.Mesh(engineGeometry, engineMaterial);
        engine2.position.set(-1.5, 0, -0.5);
        engine2.rotateZ(Math.PI / 2);
        engine2.castShadow = true;
        falconGroup.add(engine2);

        // Radar dish
        const dishGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16);
        const dishMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xffffff, 
            metalness: 0.8, 
            roughness: 0.2 
        });
        const dish = new THREE.Mesh(dishGeometry, dishMaterial);
        dish.position.set(0.5, 0.4, 0.8);
        dish.castShadow = true;
        falconGroup.add(dish);

        // Dish support
        const supportGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8);
        const supportMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x666666, 
            metalness: 0.7, 
            roughness: 0.3 
        });
        const support = new THREE.Mesh(supportGeometry, supportMaterial);
        support.position.set(0.5, 0.25, 0.8);
        support.castShadow = true;
        falconGroup.add(support);

        // Position the entire model
        falconGroup.position.set(0, 1, 0);
        falconGroup.scale.set(1, 1, 1);
        
        this.model = falconGroup;
        this.scene.add(this.model);
        
        console.log('Procedural Millennium Falcon model created successfully!');
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Auto rotate button
        document.getElementById('auto-rotate').addEventListener('click', () => {
            this.isAutoRotating = !this.isAutoRotating;
            this.controls.autoRotate = this.isAutoRotating;
            
            const btn = document.getElementById('auto-rotate');
            if (this.isAutoRotating) {
                btn.classList.add('active');
                btn.textContent = 'Stop Rotation';
            } else {
                btn.classList.remove('active');
                btn.textContent = 'Auto Rotate';
            }
        });

        // Reset camera button
        document.getElementById('reset-camera').addEventListener('click', () => {
            this.camera.position.set(4, 5, 11);
            this.controls.target.set(0, 1, 0);
            this.controls.update();
        });

        // Fullscreen button
        document.getElementById('fullscreen').addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the application
new MillenniumFalconViewer();