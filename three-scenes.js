/**
 * Interactive 3D Birthday Countdown & Reveal Experience
 * Procedural WebGL Scenes via Three.js
 */

window.ThreeSceneManager = {
	activeDay: null,
	activeScene: null,
	activeCamera: null,
	activeRenderer: null,
	activeAnimationId: null,

	// Storage for specific objects to interact with
	sceneObjects: {},

	// Entry hook from app.js
	onEnterScene(dayNumber) {
		this.cleanup(); // Clean up current scene before entering a new one
		this.activeDay = dayNumber;

		const container = document.getElementById(
			`day-${dayNumber}-canvas-container`,
		);
		if (!container) return;

		// Initialize base scene, camera, renderer
		const scene = new THREE.Scene();
		this.activeScene = scene;

		// Elegant deep space styling
		scene.fog = new THREE.FogExp2(0x05050e, 0.035);

		const camera = new THREE.PerspectiveCamera(
			45,
			container.clientWidth / container.clientHeight,
			0.1,
			100,
		);
		camera.position.set(0, 0, 10);
		this.activeCamera = camera;

		const renderer = new THREE.WebGLRenderer({
			antialias: true,
			alpha: true,
			powerPreference: 'high-performance',
		});
		renderer.setSize(container.clientWidth, container.clientHeight);
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		container.appendChild(renderer.domElement);
		this.activeRenderer = renderer;

		// Add ambient and key lighting
		const ambientLight = new THREE.AmbientLight(0x0f0f20, 0.6);
		scene.add(ambientLight);

		const keyLight = new THREE.DirectionalLight(0xd4af37, 1.2);
		keyLight.position.set(5, 8, 5);
		keyLight.castShadow = true;
		keyLight.shadow.mapSize.width = 1024;
		keyLight.shadow.mapSize.height = 1024;
		scene.add(keyLight);

		const fillLight = new THREE.PointLight(0xc48b9f, 0.8, 20);
		fillLight.position.set(-5, -3, 3);
		scene.add(fillLight);

		// Build specific day scene content
		this.buildDayScene(dayNumber, scene, camera, renderer, container);

		// Setup window resize hook
		this.resizeHandler = () => {
			if (this.activeCamera && this.activeRenderer) {
				this.activeCamera.aspect =
					container.clientWidth / container.clientHeight;
				this.activeCamera.updateProjectionMatrix();
				this.activeRenderer.setSize(
					container.clientWidth,
					container.clientHeight,
				);
			}
		};
		window.addEventListener('resize', this.resizeHandler);
	},

	// Exit hook from app.js
	onExitScene(dayNumber) {
		this.cleanup();
	},

	// Lock Page WebGL (padlock visualization)
	onEnterLockedScene() {
		this.cleanup();
		const container = document.getElementById('padlock-canvas');
		if (!container) return;

		const scene = new THREE.Scene();
		this.activeScene = scene;

		const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
		camera.position.set(0, 0, 6);
		this.activeCamera = camera;

		const renderer = new THREE.WebGLRenderer({
			canvas: container,
			antialias: true,
			alpha: true,
		});
		renderer.setSize(180, 180);
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		this.activeRenderer = renderer;

		// Lighting
		const ambient = new THREE.AmbientLight(0xffffff, 0.4);
		scene.add(ambient);
		const light = new THREE.DirectionalLight(0xd4af37, 1.5);
		light.position.set(2, 4, 3);
		scene.add(light);
		const blueFill = new THREE.PointLight(0x00ffff, 1.2, 10);
		blueFill.position.set(-2, -2, 2);
		scene.add(blueFill);

		// Procedural holographic padlock
		const padlockGroup = new THREE.Group();

		// Body (Round box)
		const bodyGeo = new THREE.BoxGeometry(1.6, 1.2, 0.5);
		const goldWireMat = new THREE.MeshStandardMaterial({
			color: 0xd4af37,
			wireframe: true,
			transparent: true,
			opacity: 0.8,
		});
		const padlockBody = new THREE.Mesh(bodyGeo, goldWireMat);
		padlockGroup.add(padlockBody);

		// Shackle (U shape)
		const curve = new THREE.QuadraticBezierCurve3(
			new THREE.Vector3(-0.5, 0.6, 0),
			new THREE.Vector3(0, 1.5, 0),
			new THREE.Vector3(0.5, 0.6, 0),
		);
		const shackleGeo = new THREE.TubeGeometry(curve, 20, 0.12, 8, false);
		const shackle = new THREE.Mesh(shackleGeo, goldWireMat);
		padlockGroup.add(shackle);

		// Core glow cylinder
		const coreGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.4, 16);
		const coreMat = new THREE.MeshBasicMaterial({
			color: 0x00ffff,
			transparent: true,
			opacity: 0.7,
		});
		const core = new THREE.Mesh(coreGeo, coreMat);
		core.position.set(0, 0, 0);
		padlockGroup.add(core);

		scene.add(padlockGroup);

		// Animation Loop
		const tick = () => {
			padlockGroup.rotation.y += 0.015;
			padlockGroup.rotation.x = Math.sin(Date.now() * 0.001) * 0.15;
			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// --- Core Day Scene Router ---
	buildDayScene(day, scene, camera, renderer, container) {
		this.sceneObjects = {};

		switch (day) {
			case 1:
				this.buildDay1Scene(scene, camera, renderer, container);
				break;
			case 2:
				this.buildDay2Scene(scene, camera, renderer, container);
				break;
			case 3:
				this.buildDay3Scene(scene, camera, renderer, container);
				break;
			case 4:
				this.buildDay4Scene(scene, camera, renderer, container);
				break;
			case 5:
				this.buildDay5Scene(scene, camera, renderer, container);
				break;
			case 6:
				this.buildDay6Scene(scene, camera, renderer, container);
				break;
		}
	},

	// --- Day 1: Crystal Envelope & Particle Shatter ---
	buildDay1Scene(scene, camera, renderer, container) {
		camera.position.set(0, 0, 8);

		// Group to hold envelope parts
		const envelopeGroup = new THREE.Group();
		scene.add(envelopeGroup);

		// Position the crystal as a hero visual element in the right 40% of the viewport,
		// beside the chapter card (left 60%). On mobile, center it below the card.
		const positionCrystal = () => {
			const width = container.clientWidth;
			const aspect = width / container.clientHeight;
			const halfFovRad = (camera.fov * Math.PI) / 180 / 2;
			const frustumHalfH = camera.position.z * Math.tan(halfFovRad);
			const halfWidth = frustumHalfH * aspect;

			if (width <= 768) {
				// Mobile: position below the card area, fully within frustum
				envelopeGroup.position.set(0, -0.45 * frustumHalfH, 0);
				envelopeGroup.scale.set(0.48, 0.48, 0.48);
			} else if (width <= 1024) {
				envelopeGroup.position.set(0.3 * halfWidth, 0.6, 0);
				envelopeGroup.scale.set(1, 1, 1);
			} else {
				// Desktop: right portion, centered with generous viewport margin
				envelopeGroup.position.set(0.38 * halfWidth, 0, 0);
				envelopeGroup.scale.set(1, 1, 1);
			}
		};
		positionCrystal();

		// Materials

		const crystalMat = new THREE.MeshPhysicalMaterial({
			color: 0xffeedd,
			transparent: true,
			opacity: 0.55,
			roughness: 0.05,
			metalness: 0.2,
			transmission: 0.75,
			thickness: 1.2,
			ior: 1.5,
			emissive: 0xd4af37,
			emissiveIntensity: 0.08,
			side: THREE.DoubleSide,
		});

		// 1. Crystal core (Double pyramid / octahedron) — hero size, fully visible beside card
		const crystalGeo = new THREE.OctahedronGeometry(2.2, 0);
		const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
		envelopeGroup.add(crystalMesh);

		// 2. Wireframe gold outline cages
		const wireGeo = new THREE.OctahedronGeometry(2.24, 0);
		const wireMat = new THREE.MeshBasicMaterial({
			color: 0xd4af37,
			wireframe: true,
		});
		const wireframeMesh = new THREE.Mesh(wireGeo, wireMat);
		envelopeGroup.add(wireframeMesh);

		// 3. Golden ambient point light near the crystal to softly illuminate the card edge
		const crystalGlowLight = new THREE.PointLight(0xd4af37, 2.0, 10);
		crystalGlowLight.position.copy(envelopeGroup.position);
		crystalGlowLight.position.x += 0.5;
		crystalGlowLight.position.y += 0.3;
		scene.add(crystalGlowLight);

		// 4. Floating sparkling particle dust inside
		const dustCount = 100;
		const dustGeo = new THREE.BufferGeometry();
		const dustPositions = new Float32Array(dustCount * 3);
		for (let i = 0; i < dustCount * 3; i += 3) {
			// Keep particles inside a sphere radius of 1.8
			const u = Math.random();
			const v = Math.random();
			const theta = u * 2.0 * Math.PI;
			const phi = Math.acos(2.0 * v - 1.0);
			const r = Math.cbrt(Math.random()) * 1.7;
			dustPositions[i] = r * Math.sin(phi) * Math.cos(theta);
			dustPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
			dustPositions[i + 2] = r * Math.cos(phi);
		}
		dustGeo.setAttribute(
			'position',
			new THREE.BufferAttribute(dustPositions, 3),
		);
		const dustMat = new THREE.PointsMaterial({
			color: 0xd4af37,
			size: 0.1,
			transparent: true,
			opacity: 0.8,
		});
		const dustPoints = new THREE.Points(dustGeo, dustMat);
		envelopeGroup.add(dustPoints);

		// Interaction properties
		let isShattered = false;
		this.sceneObjects.crystal = crystalMesh;
		this.sceneObjects.dust = dustPoints;
		this.sceneObjects.crystalGlowLight = crystalGlowLight;

		// Handle mouse movement for subtle float
		const mouse = new THREE.Vector2();
		const onMouseMove = (e) => {
			mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
			mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
		};
		window.addEventListener('mousemove', onMouseMove);
		this.sceneObjects.mousemove = onMouseMove;

		// Raycast setup
		const raycaster = new THREE.Raycaster();
		const onClick = (e) => {
			if (isShattered) return;

			const bounds = renderer.domElement.getBoundingClientRect();
			const clickX = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
			const clickY = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;

			raycaster.setFromCamera(new THREE.Vector2(clickX, clickY), camera);
			const intersects = raycaster.intersectObject(crystalMesh);

			if (intersects.length > 0) {
				triggerShatter();
			}
		};
		window.addEventListener('click', onClick);
		this.sceneObjects.click = onClick;

		// Shatter function
		const triggerShatter = () => {
			isShattered = true;

			// Hide standard mesh shapes
			crystalMesh.visible = false;
			wireframeMesh.visible = false;

			// Fade the ambient glow light
			gsap.to(crystalGlowLight, {
				intensity: 0,
				duration: 1.5,
				ease: 'power2.out',
			});

			// Create explosion particles
			const particleCount = 200;
			const explosionGeo = new THREE.BufferGeometry();
			const positions = new Float32Array(particleCount * 3);
			const velocities = [];

			const initialPos = crystalMesh.geometry.attributes.position.array;
			for (let i = 0; i < particleCount; i++) {
				// Sample points from the octahedron geometry or generate random sphere points
				const angle = Math.random() * Math.PI * 2;
				const pitch = Math.acos(Math.random() * 2 - 1);
				const speed = Math.random() * 0.1 + 0.05;

				positions[i * 3] = (Math.random() - 0.5) * 0.5;
				positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
				positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

				velocities.push({
					x: Math.sin(pitch) * Math.cos(angle) * speed,
					y: Math.sin(pitch) * Math.sin(angle) * speed,
					z: Math.cos(pitch) * speed,
				});
			}

			explosionGeo.setAttribute(
				'position',
				new THREE.BufferAttribute(positions, 3),
			);
			const explMat = new THREE.PointsMaterial({
				color: 0xf9e8a2,
				size: 0.12,
				transparent: true,
				opacity: 1,
				blending: THREE.AdditiveBlending,
			});
			const explosionPoints = new THREE.Points(explosionGeo, explMat);
			scene.add(explosionPoints);

			// Animate explosion using GSAP
			gsap.to(explMat, {
				opacity: 0,
				size: 0.01,
				duration: 2.0,
				ease: 'power2.out',
				onComplete: () => {
					scene.remove(explosionPoints);
				},
			});

			// Particle physics loop
			const updateExplosion = () => {
				if (!explosionPoints) return;
				const posAttr = explosionGeo.attributes.position;
				for (let i = 0; i < particleCount; i++) {
					posAttr.array[i * 3] += velocities[i].x;
					posAttr.array[i * 3 + 1] += velocities[i].y;
					posAttr.array[i * 3 + 2] += velocities[i].z;

					// Apply light gravity/drag
					velocities[i].x *= 0.98;
					velocities[i].y *= 0.98;
					velocities[i].z *= 0.98;
				}
				posAttr.needsUpdate = true;
			};
			this.sceneObjects.physicsLoop = updateExplosion;

			// Fade out chapter layout (card + crystal area), fade in image masonry grid
			const initialLayout = document.getElementById('day-1-initial-layout');
			const galleryReveal = document.getElementById('day-1-reveal-content');

			if (initialLayout) {
				gsap.to(initialLayout, {
					opacity: 0,
					y: -30,
					duration: 1.0,
					onComplete: () => {
						initialLayout.style.display = 'none';
						galleryReveal.classList.remove('hidden');
						gsap.fromTo(
							galleryReveal,
							{ opacity: 0, y: 30 },
							{ opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' },
						);

						// Initialize 3D hover layout tilt details
						initTiltEffect();
					},
				});
			}
		};

		// Override resize handler to reposition crystal and its glow light on viewport changes
		const baseResizeHandler = this.resizeHandler;
		this.resizeHandler = () => {
			if (baseResizeHandler) baseResizeHandler();
			positionCrystal();
			if (crystalGlowLight) {
				crystalGlowLight.position.copy(envelopeGroup.position);
				crystalGlowLight.position.x += 0.5;
				crystalGlowLight.position.y += 0.3;
			}
		};

		// Render loop
		const tick = () => {
			if (!isShattered) {
				envelopeGroup.rotation.y += 0.006;
				envelopeGroup.rotation.x = Math.sin(Date.now() * 0.0005) * 0.15;

				// Float envelope group up and down
				envelopeGroup.position.y = Math.sin(Date.now() * 0.001) * 0.2;

				// Subtle camera float tracking mouse
				camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.05;
				camera.position.y += (mouse.y * 1.5 - camera.position.y) * 0.05;
				camera.lookAt(0, 0, 0);

				// Spin internal dust
				dustPoints.rotation.y -= 0.004;
			} else if (this.sceneObjects.physicsLoop) {
				this.sceneObjects.physicsLoop();
			}

			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// --- Day 2: Message-in-a-Bottle ---
	buildDay2Scene(scene, camera, renderer, container) {
		camera.position.set(0, 0, 7);

		const bottleGroup = new THREE.Group();
		scene.add(bottleGroup);

		// Position the bottle in the right 40% of the viewport beside the card.
		// On mobile, center it below the card.
		const positionBottle = () => {
			const width = container.clientWidth;
			const aspect = width / container.clientHeight;
			const halfFovRad = (camera.fov * Math.PI) / 180 / 2;
			const frustumHalfH = camera.position.z * Math.tan(halfFovRad);
			const halfWidth = frustumHalfH * aspect;

			if (width <= 768) {
				bottleGroup.position.set(0, -0.45 * frustumHalfH, 0);
				bottleGroup.scale.set(0.48, 0.48, 0.48);
			} else if (width <= 1024) {
				bottleGroup.position.set(0.3 * halfWidth, 0.5, 0);
				bottleGroup.scale.set(1, 1, 1);
			} else {
				bottleGroup.position.set(0.38 * halfWidth, 0, 0);
				bottleGroup.scale.set(1, 1, 1);
			}
		};
		positionBottle();

		// Materials
		const glassMat = new THREE.MeshPhysicalMaterial({
			color: 0x90e0ef,
			transparent: true,
			opacity: 0.35,
			roughness: 0.05,
			metalness: 0.1,
			transmission: 0.95,
			ior: 1.45,
			side: THREE.DoubleSide,
		});

		const corkMat = new THREE.MeshStandardMaterial({
			color: 0x967c64,
			roughness: 0.8,
			metalness: 0.1,
		});

		const scrollMat = new THREE.MeshStandardMaterial({
			color: 0xf9e8a2,
			roughness: 0.6,
			metalness: 0.05,
			side: THREE.DoubleSide,
		});

		// 1. Bottle Body (Glass Cylinder)
		const bodyGeo = new THREE.CylinderGeometry(1.2, 1.2, 3.4, 24);
		const bodyMesh = new THREE.Mesh(bodyGeo, glassMat);
		bottleGroup.add(bodyMesh);

		// Bottle Neck (Glass Cylinder)
		const neckGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.0, 16);
		neckGeo.translate(0, 2.2, 0); // Position relative to body center
		const neckMesh = new THREE.Mesh(neckGeo, glassMat);
		bottleGroup.add(neckMesh);

		// Bottle Shoulder (Glass Sphere dome)
		const shoulderGeo = new THREE.SphereGeometry(
			1.2,
			24,
			12,
			0,
			Math.PI * 2,
			0,
			Math.PI / 2,
		);
		shoulderGeo.translate(0, 1.7, 0);
		const shoulderMesh = new THREE.Mesh(shoulderGeo, glassMat);
		bottleGroup.add(shoulderMesh);

		// 2. Cork (cylinder)
		const corkGeo = new THREE.CylinderGeometry(0.42, 0.38, 0.5, 16);
		corkGeo.translate(0, 2.85, 0);
		const corkMesh = new THREE.Mesh(corkGeo, corkMat);
		bottleGroup.add(corkMesh);

		// 3. Scroll inside (Cylinder coil)
		const scrollGeo = new THREE.CylinderGeometry(0.3, 0.3, 2.2, 16, 1, true);
		scrollGeo.translate(0, -0.4, 0);
		const scrollMesh = new THREE.Mesh(scrollGeo, scrollMat);
		bottleGroup.add(scrollMesh);

		// Angle bottle slightly
		bottleGroup.rotation.z = Math.PI / 6;
		bottleGroup.rotation.y = -Math.PI / 8;

		let isOpened = false;
		this.sceneObjects.bottle = bottleGroup;
		this.sceneObjects.cork = corkMesh;
		this.sceneObjects.scroll = scrollMesh;

		// Interaction Raycasting
		const raycaster = new THREE.Raycaster();
		const bottleHitMesh = [
			bodyMesh,
			neckMesh,
			shoulderMesh,
			corkMesh,
			scrollMesh,
		];
		const onClick = (e) => {
			if (isOpened) return;

			const bounds = renderer.domElement.getBoundingClientRect();
			const clickX = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
			const clickY = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;

			raycaster.setFromCamera(new THREE.Vector2(clickX, clickY), camera);
			const intersects = raycaster.intersectObjects(bottleHitMesh);

			if (intersects.length > 0) {
				triggerUncork();
			}
		};
		window.addEventListener('click', onClick);
		this.sceneObjects.click = onClick;

		const triggerUncork = () => {
			isOpened = true;

			// Animate Cork flying off
			gsap.to(corkMesh.position, {
				y: 3.5,
				x: 1.0,
				z: 0.5,
				duration: 0.8,
				ease: 'power2.out',
			});
			gsap.to(corkMesh.rotation, {
				z: 2.0,
				duration: 0.8,
				onComplete: () => {
					corkMesh.visible = false;
				},
			});

			// Animate Scroll floating out
			gsap.to(scrollMesh.position, {
				y: 3.2,
				duration: 1.5,
				delay: 0.4,
				ease: 'power1.inOut',
				onComplete: () => {
					// Fade bottle group to transparent/hidden
					gsap.to(glassMat, { opacity: 0.05, duration: 1 });

					// Animate Scroll scales/transforms to cover screen and unfurl
					gsap.to(scrollMesh.position, {
						x: 0,
						y: 0,
						z: 4,
						duration: 1.2,
						ease: 'power2.inOut',
					});
					gsap.to(scrollMesh.rotation, {
						x: Math.PI / 2,
						y: 0,
						z: 0,
						duration: 1.2,
						ease: 'power2.inOut',
					});
					gsap.to(scrollMesh.scale, {
						x: 0,
						y: 0,
						z: 0,
						duration: 1.2,
						onComplete: () => {
							// Hide 3D view
							scrollMesh.visible = false;

							// Fade in kinetic typography
							const initialLayout2 = document.getElementById(
								'day-2-initial-layout',
							);
							const messageBox = document.getElementById('day-2-message-box');

							gsap.to(initialLayout2, {
								opacity: 0,
								y: -20,
								duration: 0.8,
								onComplete: () => {
									initialLayout2.style.display = 'none';
									messageBox.classList.remove('hidden');
									gsap.fromTo(
										messageBox,
										{ opacity: 0, y: 20 },
										{ opacity: 1, y: 0, duration: 1 },
									);

									// Setup Kinetic letters
									initKineticText();
								},
							});
						},
					});
				},
			});

			// Spin bottle group violently on uncork
			gsap.to(bottleGroup.rotation, {
				y: Math.PI * 2.2,
				z: 0,
				duration: 1.2,
				ease: 'power3.out',
			});
		};

		// Override resize handler to reposition bottle
		const baseResizeHandlerD2 = this.resizeHandler;
		this.resizeHandler = () => {
			if (baseResizeHandlerD2) baseResizeHandlerD2();
			if (!isOpened) positionBottle();
		};

		// Render loop
		const tick = () => {
			if (!isOpened) {
				bottleGroup.rotation.y += 0.008;
				// Slow hover oscillation
				bottleGroup.position.y = Math.sin(Date.now() * 0.001) * 0.25;
			}
			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// --- Day 3: Memory Book / Page Flip ---
	buildDay3Scene(scene, camera, renderer, container) {
		camera.position.set(0, 3, 7.5);
		camera.lookAt(0, -0.5, 0);

		const bookGroup = new THREE.Group();
		scene.add(bookGroup);

		// Position the book in the right 40% of the viewport beside the card.
		// On mobile, center it below the card.
		// Save the initial camera state so we can restore it after closing the book
		const initialCameraPos = camera.position.clone();
		const initialLookAt = new THREE.Vector3(0, -0.5, 0);
		const positionBook = () => {
			const width = container.clientWidth;
			const aspect = width / container.clientHeight;
			const halfFovRad = (camera.fov * Math.PI) / 180 / 2;
			const frustumHalfH = camera.position.z * Math.tan(halfFovRad);

			// Keep the book centered on the Day 3 viewport and scale it cleanly for smaller screens.
			// Use a smaller negative offset so the book sits visually centered rather than near the bottom.
			const centeredY = -0.05 * frustumHalfH;

			if (width <= 768) {
				bookGroup.position.set(0, centeredY + 0.06, 0);
				bookGroup.scale.set(0.48, 0.48, 0.48);
			} else if (width <= 1200) {
				bookGroup.position.set(0, centeredY + 0.02, 0);
				bookGroup.scale.set(0.85, 0.85, 0.85);
			} else {
				bookGroup.position.set(0, centeredY, 0);
				bookGroup.scale.set(1, 1, 1);
			}
		};
		positionBook();

		// Book spine / cover (thin boxes)
		const coverMat = new THREE.MeshStandardMaterial({
			color: 0x9c6074,
			roughness: 0.7,
			metalness: 0.1,
		});
		const coverGeo = new THREE.BoxGeometry(4.4, 0.08, 3.2);
		const coverMesh = new THREE.Mesh(coverGeo, coverMat);
		coverMesh.position.set(0, -0.05, 0);
		bookGroup.add(coverMesh);

		// Left base page (static)
		const pageMat = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			roughness: 0.6,
			metalness: 0.05,
			side: THREE.DoubleSide,
		});
		const basePageLGeo = new THREE.PlaneGeometry(2, 2.9);
		basePageLGeo.rotateX(-Math.PI / 2);
		basePageLGeo.translate(-1.01, 0.01, 0);
		const pageL = new THREE.Mesh(basePageLGeo, pageMat);
		bookGroup.add(pageL);

		// Right base page (static)
		const basePageRGeo = new THREE.PlaneGeometry(2, 2.9);
		basePageRGeo.rotateX(-Math.PI / 2);
		basePageRGeo.translate(1.01, 0.01, 0);
		const pageR = new THREE.Mesh(basePageRGeo, pageMat);
		bookGroup.add(pageR);

		// Flappable Page (rotating plane hinged at x=0)
		const flipPageGroup = new THREE.Group();
		// Offset so local rotation revolves around the spine (X=0)
		const flipPageGeo = new THREE.PlaneGeometry(2, 2.9);
		flipPageGeo.rotateX(-Math.PI / 2);
		// Translate plane coordinates to align its left edge with the group's pivot origin
		flipPageGeo.translate(1.0, 0.02, 0);
		const flipPageMesh = new THREE.Mesh(flipPageGeo, pageMat);
		flipPageGroup.add(flipPageMesh);
		bookGroup.add(flipPageGroup);

		// Light tilt of the book
		bookGroup.rotation.x = Math.PI / 6;

		let bookOpened = false;
		const slidesBox = document.getElementById('day-3-slides-container');
		const initialLayout3 = document.getElementById('day-3-initial-layout');

		// Click cursor on the book object
		container.style.cursor = 'default';

		const raycaster = new THREE.Raycaster();
		const bookHitMeshes = [coverMesh, flipPageMesh, pageL, pageR];

		const onMouseMove = (e) => {
			const bounds = renderer.domElement.getBoundingClientRect();
			const pointer = new THREE.Vector2(
				((e.clientX - bounds.left) / bounds.width) * 2 - 1,
				-((e.clientY - bounds.top) / bounds.height) * 2 + 1,
			);
			raycaster.setFromCamera(pointer, camera);
			const intersects = raycaster.intersectObjects(bookHitMeshes);
			container.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
		};
		window.addEventListener('mousemove', onMouseMove);
		this.sceneObjects.mousemove = onMouseMove;

		const onClick = (e) => {
			const bounds = renderer.domElement.getBoundingClientRect();
			const pointer = new THREE.Vector2(
				((e.clientX - bounds.left) / bounds.width) * 2 - 1,
				-((e.clientY - bounds.top) / bounds.height) * 2 + 1,
			);
			raycaster.setFromCamera(pointer, camera);
			const intersects = raycaster.intersectObjects(bookHitMeshes);

			if (intersects.length > 0 && !bookOpened) {
				bookOpened = true;
				openBook();
			}
		};
		window.addEventListener('click', onClick);
		this.sceneObjects.click = onClick;

		const openBook = () => {
			gsap.to(bookGroup.rotation, {
				x: 0.05,
				y: 0,
				z: 0,
				duration: 0.95,
				ease: 'power3.out',
			});
			// Ensure the book is centered in X when opening and slightly raised
			gsap.to(bookGroup.position, {
				x: 0,
				y: -0.2,
				duration: 0.95,
				ease: 'power3.out',
			});

			// Smoothly move the camera to a centered framing while the book opens
			const bookWorld = new THREE.Vector3();
			bookGroup.getWorldPosition(bookWorld);
			gsap.to(camera.position, {
				x: bookWorld.x,
				y: bookWorld.y + 1.0,
				z: initialCameraPos.z,
				duration: 0.95,
				ease: 'power3.out',
				onUpdate: () => {
					camera.lookAt(bookWorld.x, bookWorld.y, bookWorld.z);
				},
			});
			gsap.to(flipPageGroup.rotation, {
				y: -Math.PI / 2.1,
				duration: 1.0,
				ease: 'power2.inOut',
			});

			if (slidesBox.classList.contains('hidden')) {
				gsap.to(initialLayout3, {
					opacity: 0,
					y: -24,
					duration: 0.7,
					onComplete: () => {
						initialLayout3.style.display = 'none';
						slidesBox.classList.remove('hidden');
						// mark open state for layout adjustments
						slidesBox.classList.add('book-open');
						// Clear any stale GSAP inline transform so CSS translate(-50%,-50%) takes effect
						gsap.set(slidesBox, {
							clearProps: 'x,y,xPercent,yPercent,transform',
						});
						// Only animate opacity — animating y would override the CSS centering transform
						gsap.fromTo(
							slidesBox,
							{ opacity: 0 },
							{ opacity: 1, duration: 0.85, ease: 'power3.out' },
						);
						initSlideshow();

						// create backdrop to capture outside clicks/touches
						const existing = document.getElementById('book-backdrop');
						if (!existing) {
							const backdrop = document.createElement('div');
							backdrop.id = 'book-backdrop';
							backdrop.className = 'book-backdrop';
							document.body.appendChild(backdrop);
							this.sceneObjects.bookBackdrop = backdrop;
							const onBackdrop = (ev) => {
								ev.preventDefault();
								closeBook();
								// after closing animation, ensure we navigate back to Day 3
								setTimeout(() => {
									if (typeof switchToDay === 'function') {
										try {
											switchToDay(3);
										} catch (e) {
											/* ignore */
										}
									}
								}, 850);
							};
							backdrop.addEventListener('click', onBackdrop);
							backdrop.addEventListener('touchstart', onBackdrop, {
								passive: true,
							});
							this.sceneObjects.backdropHandler = onBackdrop;
						}
					},
				});
			}
		};

		const closeBook = () => {
			if (!bookOpened) return;
			bookOpened = false;

			// reverse open animations
			gsap.to(flipPageGroup.rotation, {
				y: 0,
				duration: 0.9,
				ease: 'power2.inOut',
			});
			gsap.to(bookGroup.rotation, {
				x: Math.PI / 6,
				y: 0,
				z: 0,
				duration: 0.9,
				ease: 'power3.out',
			});
			gsap.to(bookGroup.position, { y: 0, duration: 0.9, ease: 'power3.out' });
			// Restore camera to its original position and look target
			gsap.to(camera.position, {
				x: initialCameraPos.x,
				y: initialCameraPos.y,
				z: initialCameraPos.z,
				duration: 0.9,
				ease: 'power3.out',
				onUpdate: () => {
					camera.lookAt(initialLookAt.x, initialLookAt.y, initialLookAt.z);
				},
			});

			// hide slides overlay and restore initial layout
			if (!slidesBox.classList.contains('hidden')) {
				gsap.to(slidesBox, {
					opacity: 0,
					duration: 0.6,
					onComplete: () => {
						// Clear all GSAP inline styles before hiding so the element is pristine on next open
						gsap.set(slidesBox, { clearProps: 'all' });
						slidesBox.classList.add('hidden');
						slidesBox.classList.remove('book-open');
						initialLayout3.style.display = '';
						gsap.fromTo(
							initialLayout3,
							{ opacity: 0, y: -10 },
							{ opacity: 1, y: 0, duration: 0.7 },
						);
						// Re-position book according to viewport rules after closing
						positionBook();
					},
				});
			}

			// remove backdrop
			if (this.sceneObjects.bookBackdrop) {
				const bd = this.sceneObjects.bookBackdrop;
				if (this.sceneObjects.backdropHandler) {
					bd.removeEventListener('click', this.sceneObjects.backdropHandler);
					bd.removeEventListener(
						'touchstart',
						this.sceneObjects.backdropHandler,
					);
				}
				bd.remove();
				this.sceneObjects.bookBackdrop = null;
				this.sceneObjects.backdropHandler = null;
			}
		};

		// Override resize handler to reposition book
		const baseResizeHandlerD3 = this.resizeHandler;
		this.resizeHandler = () => {
			if (baseResizeHandlerD3) baseResizeHandlerD3();
			positionBook();
		};

		// Render loop
		const tick = () => {
			// Gentle book sway
			bookGroup.rotation.y = Math.sin(Date.now() * 0.0006) * 0.06;
			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// --- Day 4: Starry Constellation ---
	buildDay4Scene(scene, camera, renderer, container) {
		camera.position.set(0, 0, 12);

		// Raycaster declared early to avoid reference errors
		const raycaster = new THREE.Raycaster();

		// Camera lookAt tracking target for smooth GSAP animations
		const lookTarget = new THREE.Vector3(0, 0, 0);

		// 1. Starry Galaxy Particle System
		const particleCount = 1800;
		const geometry = new THREE.BufferGeometry();
		const positions = new Float32Array(particleCount * 3);
		const colors = new Float32Array(particleCount * 3);

		for (let i = 0; i < particleCount; i++) {
			// Spiral Galaxy distribution math
			const r = Math.pow(Math.random(), 2.0) * 12;
			const theta = r * 1.5 + Math.random() * 0.6;
			const angle =
				(i % 2 === 0 ? theta : theta + Math.PI) + Math.random() * 0.2;

			positions[i * 3] = Math.cos(angle) * r;
			positions[i * 3 + 1] = (Math.random() - 0.5) * 1.2 * (1.5 - r / 10); // thinner on edges
			positions[i * 3 + 2] = Math.sin(angle) * r;

			// Color nodes (midnight blue cores fading to gold stars)
			colors[i * 3] = THREE.MathUtils.lerp(0.3, 0.9, r / 12);
			colors[i * 3 + 1] = THREE.MathUtils.lerp(0.3, 0.7, r / 12);
			colors[i * 3 + 2] = THREE.MathUtils.lerp(0.8, 0.4, r / 12);
		}

		geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
		geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

		const material = new THREE.PointsMaterial({
			size: 0.06,
			vertexColors: true,
			transparent: true,
			opacity: 0.75,
			blending: THREE.AdditiveBlending,
		});

		const starField = new THREE.Points(geometry, material);
		scene.add(starField);

		// 2. Main interactive Constellation Nodes
		const starsGroup = new THREE.Group();
		scene.add(starsGroup);

		// Shift constellation into right viewport portion (starfield stays centered as a full-sky effect)
		const positionConstellation = () => {
			const width = container.clientWidth;
			const aspect = width / container.clientHeight;
			const halfFovRad = (camera.fov * Math.PI) / 180 / 2;
			const frustumHalfH = camera.position.z * Math.tan(halfFovRad);
			const halfWidth = frustumHalfH * aspect;

			if (width <= 768) {
				starsGroup.position.set(0, -0.45 * frustumHalfH, 0);
				starsGroup.scale.set(0.52, 0.52, 0.52);
			} else if (width <= 1024) {
				starsGroup.position.set(0.25 * halfWidth, 0, 0);
				starsGroup.scale.set(0.85, 0.85, 0.85);
			} else {
				starsGroup.position.set(0.38 * halfWidth, 0, 0);
				starsGroup.scale.set(1, 1, 1);
			}
		};
		positionConstellation();

		// Define 5 constellation star details
		const constellationData = [
    {
        name: 'SIRIUS',
        wish: 'WISH 1: THE BRIGHTEST DESTINY\nLike the brightest star in the night sky, your presence illuminates my darkest days. My only wish is to be the sky that holds your light forever.',
        pos: new THREE.Vector3(-3, 2, 2),
    },
    {
        name: 'VEGA',
        wish: 'WISH 2: AN ETERNAL MELODY\nYou are the quiet music my soul always long to hear. May our hearts beat in such perfect harmony that even time stops to listen to our love story.',
        pos: new THREE.Vector3(-1.2, 0.4, -1),
    },
    {
        name: 'ANTARES',
        wish: 'WISH 3: SACRED DEVOTION\nIn a shifting and chaotic world, my love for you stands absolute and unchanging. You are my final destination, my safest sanctuary, and my ultimate peace.',
        pos: new THREE.Vector3(1.5, 1.8, 1),
    },
    {
        name: 'CAPELLA',
        wish: 'WISH 4: SOUL-BOUND JOURNEY\nI don’t just want to walk life’s paths with you; I want our souls to wander through lifetimes together. Every beautiful memory in my universe begins and ends with you.',
        pos: new THREE.Vector3(0.5, -2, 2.5),
    },
    {
        name: 'POLARIS',
        wish: 'WISH 5: IMMORTAL LOVE\nYou are my true north, the one fixed star I will always look to when I am lost. Loving you is not just a part of my life—it is the very reason my heart continues to beat.',
        pos: new THREE.Vector3(3.2, -0.6, 0.5),
    },
];

		const starGeo = new THREE.IcosahedronGeometry(0.35, 1);
		const glowRingGeo = new THREE.RingGeometry(0.45, 0.52, 16);
		const starMeshes = [];

		const starMatNormal = new THREE.MeshStandardMaterial({
			color: 0xd4af37,
			emissive: 0xaa8c2c,
			roughness: 0.2,
			metalness: 0.9,
		});

		const glowRingMat = new THREE.MeshBasicMaterial({
			color: 0xc48b9f,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.4,
		});

		const lineMat = new THREE.LineBasicMaterial({
			color: 0xc48b9f,
			transparent: true,
			opacity: 0.3,
		});
		const lineGeo = new THREE.BufferGeometry();
		const linePoints = [];

		const starNameTags = [];

		const tooltipElement = document.createElement('div');
		tooltipElement.className = 'star-tooltip';
		tooltipElement.style.position = 'fixed';
		tooltipElement.style.padding = '0.3rem 0.6rem';
		tooltipElement.style.background = 'var(--bg-card-glass)';
		tooltipElement.style.border = '1px solid var(--border-gold)';
		tooltipElement.style.borderRadius = '4px';
		tooltipElement.style.fontFamily = 'var(--font-display)';
		tooltipElement.style.fontSize = '0.65rem';
		tooltipElement.style.color = '#fff';
		tooltipElement.style.pointerEvents = 'none';
		tooltipElement.style.opacity = '0';
		tooltipElement.style.transition = 'opacity 0.2s ease';
		tooltipElement.style.zIndex = '99';
		document.body.appendChild(tooltipElement);
		this.sceneObjects.tooltip = tooltipElement;

		const canvasBounds = renderer.domElement.getBoundingClientRect();

		const updateTooltip = (clientX, clientY, text) => {
			tooltipElement.textContent = text;
			tooltipElement.style.left = `${clientX + 15}px`;
			tooltipElement.style.top = `${clientY - 10}px`;
			tooltipElement.style.opacity = '1';
		};

		const hideTooltip = () => {
			tooltipElement.style.opacity = '0';
		};

		const mouse = new THREE.Vector2();

		const onMouseMove = (e) => {
			const bounds = renderer.domElement.getBoundingClientRect();
			mouse.x = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
			mouse.y = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;

			// Handle hover highlight via raycasting
			raycaster.setFromCamera(mouse, camera);
			const intersects = raycaster.intersectObjects(starMeshes);

			if (intersects.length > 0) {
				document.body.style.cursor = 'pointer';
				const hoveredMesh = intersects[0].object;
				const starIndex = hoveredMesh.userData.index;
				updateTooltip(e.clientX, e.clientY, constellationData[starIndex].name);

				// Scale up hovered star
				gsap.to(hoveredMesh.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.3 });
			} else {
				document.body.style.cursor = 'default';
				hideTooltip();

				// Scale down all meshes to default
				starMeshes.forEach((mesh) => {
					gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 0.3 });
				});
			}
		};
		window.addEventListener('mousemove', onMouseMove);
		this.sceneObjects.mousemove = onMouseMove;

		const onClick = (e) => {
			const bounds = renderer.domElement.getBoundingClientRect();
			const clickX = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
			const clickY = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;
			raycaster.setFromCamera(new THREE.Vector2(clickX, clickY), camera);
			const intersects = raycaster.intersectObjects(starMeshes);

			if (intersects.length > 0) {
				const clickedMesh = intersects[0].object;
				const data = constellationData[clickedMesh.userData.index];
				revealStarMessage(data, clickedMesh.position);
			}
		};
		window.addEventListener('click', onClick);
		this.sceneObjects.click = onClick;

		const revealStarMessage = (data, pos) => {
			// Animate Camera targeting clicked star
			gsap.to(camera.position, {
				x: pos.x,
				y: pos.y,
				z: pos.z + 4.5,
				duration: 1.5,
				ease: 'power3.inOut',
			});

			// Animate the lookAt target vector (rendered each frame in tick loop)
			gsap.to(lookTarget, {
				x: pos.x,
				y: pos.y,
				z: pos.z,
				duration: 1.5,
				ease: 'power3.inOut',
			});

			// Fade out chapter layout if showing
			const initialLayout4 = document.getElementById('day-4-initial-layout');
			if (initialLayout4 && initialLayout4.style.display !== 'none') {
				gsap.to(initialLayout4, {
					opacity: 0,
					y: -20,
					duration: 0.5,
					onComplete: () => {
						initialLayout4.style.display = 'none';
					},
				});
			}

			// Populate text details and show star overlay card
			const detailCard = document.getElementById('star-message-card');
			const backdrop = document.getElementById('star-message-backdrop');
			document.getElementById('star-name-text').textContent = data.name;
			document.getElementById('star-desc-text').textContent = data.wish;

			const isMobile = window.innerWidth < 768;
			detailCard.classList.remove('hidden');
			if (isMobile) {
				backdrop?.classList.add('active');
				// Force browser reflow so element has real dimensions for %-based transforms
				void detailCard.offsetHeight;
				gsap.fromTo(
					detailCard,
					{ opacity: 0, scale: 0.95, x: '-50%', y: '-50%' },
					{
						opacity: 1,
						scale: 1,
						x: '-50%',
						y: '-50%',
						duration: 0.25,
						ease: 'power2.out',
					},
				);
			} else {
				gsap.fromTo(
					detailCard,
					{ opacity: 0, y: 30 },
					{ opacity: 1, y: 0, duration: 0.8, delay: 0.5 },
				);
			}
		};

		// Close Star detail card trigger
		const closeBtn = document.getElementById('close-star-card');
		const backdrop = document.getElementById('star-message-backdrop');
		const closeStarCard = () => {
			const detailCard = document.getElementById('star-message-card');
			const isMobile = window.innerWidth < 768;
			if (isMobile) {
				gsap.to(detailCard, {
					opacity: 0,
					scale: 0.95,
					x: '-50%',
					y: '-50%',
					duration: 0.25,
					onComplete: () => {
						detailCard.classList.add('hidden');
						backdrop?.classList.remove('active');
						gsap.to(camera.position, {
							x: 0,
							y: 0,
							z: 12,
							duration: 1.5,
							ease: 'power2.inOut',
						});
						gsap.to(lookTarget, {
							x: 0,
							y: 0,
							z: 0,
							duration: 1.5,
							ease: 'power2.inOut',
						});
					},
				});
			} else {
				gsap.to(detailCard, {
					opacity: 0,
					y: 20,
					duration: 0.5,
					onComplete: () => {
						detailCard.classList.add('hidden');
						gsap.to(camera.position, {
							x: 0,
							y: 0,
							z: 12,
							duration: 1.5,
							ease: 'power2.inOut',
						});
						gsap.to(lookTarget, {
							x: 0,
							y: 0,
							z: 0,
							duration: 1.5,
							ease: 'power2.inOut',
						});
					},
				});
			}
		};
		closeBtn.onclick = closeStarCard;
		backdrop?.addEventListener('click', closeStarCard);

		const drawLine = () => {
			const linePositions = new Float32Array(constellationData.length * 3);
			constellationData.forEach((d, i) => {
				linePositions[i * 3] = d.pos.x;
				linePositions[i * 3 + 1] = d.pos.y;
				linePositions[i * 3 + 2] = d.pos.z;
			});
			lineGeo.setAttribute(
				'position',
				new THREE.BufferAttribute(linePositions, 3),
			);
			const lineMesh = new THREE.LineLoop(lineGeo, lineMat);
			starsGroup.add(lineMesh); // Added to starsGroup so lines follow the constellation offset
		};

		constellationData.forEach((data, index) => {
			// Mesh grouping
			const starPivot = new THREE.Group();
			starPivot.position.copy(data.pos);

			const mesh = new THREE.Mesh(starGeo, starMatNormal);
			mesh.userData = { index: index };
			starMeshes.push(mesh);
			starPivot.add(mesh);

			// Glow Ring
			const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
			glowRing.rotation.x = Math.random() * Math.PI;
			glowRing.rotation.y = Math.random() * Math.PI;
			starPivot.add(glowRing);

			starsGroup.add(starPivot);

			// Keep nodes position for connections drawing
			linePoints.push(data.pos);
		});

		// Connect stars with line loop
		drawLine();

		// Override resize handler to reposition constellation
		const baseResizeHandlerD4 = this.resizeHandler;
		this.resizeHandler = () => {
			if (baseResizeHandlerD4) baseResizeHandlerD4();
			positionConstellation();
		};

		// Render loop
		const tick = () => {
			// Gentle galaxy swirl rotation
			starField.rotation.y += 0.0006;
			starsGroup.rotation.y += 0.001;

			// Animate glow rings revolving on nodes
			starsGroup.children.forEach((starPivot) => {
				const ring = starPivot.children[1];
				if (ring) {
					ring.rotation.z += 0.01;
				}
			});

			// Smoothly track camera lookAt target
			camera.lookAt(lookTarget);

			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// --- Day 5: Countdown & Cake Cutting ---
	buildDay5Scene(scene, camera, renderer, container) {
		// Initial camera far back and dark environment
		camera.position.set(0, 4, 11);
		camera.lookAt(0, 0, 0);

		// Spotlight (disabled initially, fades in when cake rises)
		const spotLight = new THREE.SpotLight(0xffffff, 0, 30, Math.PI / 6, 0.5, 1);
		spotLight.position.set(0, 10, 0);
		spotLight.castShadow = true;
		scene.add(spotLight);
		this.sceneObjects.spotlight = spotLight;

		// Position the cake in the right 40% of the viewport
		let cakeTargetX = 0;
		const positionCake = () => {
			const width = container.clientWidth;
			const aspect = width / container.clientHeight;
			const halfFovRad = (camera.fov * Math.PI) / 180 / 2;
			const frustumHalfH = camera.position.z * Math.tan(halfFovRad);
			const halfWidth = frustumHalfH * aspect;

			if (width <= 768) {
				cakeTargetX = 0;
			} else if (width <= 1024) {
				cakeTargetX = 0.3 * halfWidth;
			} else {
				cakeTargetX = 0.38 * halfWidth;
			}
		};
		positionCake();

		// Calculate mobile Y target so cake rises fully within frustum
		const halfFovRad = (camera.fov * Math.PI) / 180 / 2;
		const frustumHalfH = camera.position.z * Math.tan(halfFovRad);
		const cakeTargetY =
			container.clientWidth <= 768 ? -0.45 * frustumHalfH : -1.2;

		// Store targets so riseBirthdayCake can use them
		this.sceneObjects.cakeTargetX = cakeTargetX;
		this.sceneObjects.cakeTargetY = cakeTargetY;

		// Cake Group
		const cakeGroup = new THREE.Group();
		cakeGroup.position.set(cakeTargetX, -6, 0); // hidden low under screen initially
		if (container.clientWidth <= 768) {
			cakeGroup.scale.set(0.45, 0.45, 0.45);
		} else if (container.clientWidth <= 1024) {
			cakeGroup.scale.set(0.85, 0.85, 0.85);
		}
		scene.add(cakeGroup);
		this.sceneObjects.cakeGroup = cakeGroup;

		// Build Procedural 3D Cake
		const tier1Mat = new THREE.MeshStandardMaterial({
			color: 0x22112e,
			roughness: 0.5,
			metalness: 0.1,
		}); // dark indigo cake base
		const tier2Mat = new THREE.MeshStandardMaterial({
			color: 0x3d1a47,
			roughness: 0.4,
			metalness: 0.15,
		});
		const goldTrimMat = new THREE.MeshStandardMaterial({
			color: 0xd4af37,
			roughness: 0.2,
			metalness: 0.9,
		});

		// Tier 1 Base Cylinder
		const baseGeo = new THREE.CylinderGeometry(2.4, 2.4, 1.4, 32);
		const baseMesh = new THREE.Mesh(baseGeo, tier1Mat);
		baseMesh.castShadow = true;
		baseMesh.receiveShadow = true;
		cakeGroup.add(baseMesh);

		// Tier 1 Gold icing ring trim
		const baseTrimGeo = new THREE.TorusGeometry(2.42, 0.08, 8, 32);
		baseTrimGeo.rotateX(Math.PI / 2);
		baseTrimGeo.translate(0, 0.65, 0);
		const baseTrim = new THREE.Mesh(baseTrimGeo, goldTrimMat);
		cakeGroup.add(baseTrim);

		// Tier 2 Top Cylinder
		const topTierGeo = new THREE.CylinderGeometry(1.6, 1.6, 1.1, 28);
		topTierGeo.translate(0, 1.25, 0);
		const topTierMesh = new THREE.Mesh(topTierGeo, tier2Mat);
		topTierMesh.castShadow = true;
		topTierMesh.receiveShadow = true;
		cakeGroup.add(topTierMesh);

		// Tier 2 Icing Trim
		const topTrimGeo = new THREE.TorusGeometry(1.62, 0.06, 8, 28);
		topTrimGeo.rotateX(Math.PI / 2);
		topTrimGeo.translate(0, 1.8, 0);
		const topTrim = new THREE.Mesh(topTrimGeo, goldTrimMat);
		cakeGroup.add(topTrim);

		// 6 Birthday Candles and flame systems
		const candleGroup = new THREE.Group();
		candleGroup.position.set(0, 1.8, 0); // Mount on top tier top face
		cakeGroup.add(candleGroup);

		const candleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8);
		const candleMat = new THREE.MeshStandardMaterial({
			color: 0xc48b9f,
			roughness: 0.6,
		});

		const candleFires = [];
		const candleFlickers = [];

		// Arrange 6 candles in a small circle of radius 1.1
		for (let i = 0; i < 6; i++) {
			const angle = (i / 6) * Math.PI * 2;
			const x = Math.cos(angle) * 1.0;
			const z = Math.sin(angle) * 1.0;

			const singleCandle = new THREE.Group();
			singleCandle.position.set(x, 0.35, z);

			const body = new THREE.Mesh(candleGeo, candleMat);
			body.castShadow = true;
			singleCandle.add(body);

			// Mini fire flame (glowing orange sphere/cone)
			const fireGeo = new THREE.ConeGeometry(0.08, 0.22, 6);
			fireGeo.translate(0, 0.45, 0);
			const fireMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
			const fireMesh = new THREE.Mesh(fireGeo, fireMat);
			singleCandle.add(fireMesh);

			// Light point on flame
			const candleLight = new THREE.PointLight(0xffaa00, 0.75, 4);
			candleLight.position.set(0, 0.5, 0);
			singleCandle.add(candleLight);

			candleGroup.add(singleCandle);

			// Store reference to fire elements to blow them out later
			candleFires.push({
				fireMesh: fireMesh,
				candleLight: candleLight,
				lit: true,
				x: x,
				z: z,
			});
		}

		this.sceneObjects.candles = candleFires;

		// Interactive candle blowout raycasting
		const raycaster = new THREE.Raycaster();
		const mouse = new THREE.Vector2();

		const getPointerCoords = (clientX, clientY) => {
			const bounds = renderer.domElement.getBoundingClientRect();
			return {
				x: ((clientX - bounds.left) / bounds.width) * 2 - 1,
				y: -((clientY - bounds.top) / bounds.height) * 2 + 1,
			};
		};

		const checkCandleProximity = (pointerX, pointerY) => {
			mouse.x = pointerX;
			mouse.y = pointerY;
			raycaster.setFromCamera(mouse, camera);

			candleFires.forEach((candle) => {
				if (!candle.lit) return;

				const worldPos = new THREE.Vector3();
				candle.fireMesh.getWorldPosition(worldPos);

				const dist = raycaster.ray.distanceToPoint(worldPos);

				if (dist < 0.45) {
					candle.lit = false;

					gsap.to(candle.fireMesh.scale, { x: 0, y: 0, z: 0, duration: 0.3 });
					gsap.to(candle.candleLight, { intensity: 0, duration: 0.3 });

					triggerSparkPuff(worldPos);

					checkAllCandlesBlown();
				}
			});
		};

		const onPointerMove = (e) => {
			const clientX = e.touches ? e.touches[0].clientX : e.clientX;
			const clientY = e.touches ? e.touches[0].clientY : e.clientY;
			const coords = getPointerCoords(clientX, clientY);
			checkCandleProximity(coords.x, coords.y);
		};

		window.addEventListener('mousemove', onPointerMove);
		window.addEventListener('touchmove', onPointerMove, { passive: true });
		this.sceneObjects.mousemove = onPointerMove;

		const triggerSparkPuff = (pos) => {
			const puffGeo = new THREE.BufferGeometry();
			const count = 15;
			const positions = new Float32Array(count * 3);
			const velocities = [];

			for (let i = 0; i < count; i++) {
				positions[i * 3] = pos.x;
				positions[i * 3 + 1] = pos.y;
				positions[i * 3 + 2] = pos.z;
				velocities.push({
					x: (Math.random() - 0.5) * 0.05,
					y: Math.random() * 0.05 + 0.02,
					z: (Math.random() - 0.5) * 0.05,
				});
			}

			puffGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
			const puffMat = new THREE.PointsMaterial({
				color: 0xdddddd,
				size: 0.05,
				transparent: true,
				opacity: 0.9,
			});
			const puffPoints = new THREE.Points(puffGeo, puffMat);
			scene.add(puffPoints);

			gsap.to(puffMat, {
				opacity: 0,
				duration: 0.7,
				onComplete: () => scene.remove(puffPoints),
			});

			const updatePuff = () => {
				if (!puffPoints) return;
				const posAttr = puffGeo.attributes.position;
				for (let i = 0; i < count; i++) {
					posAttr.array[i * 3] += velocities[i].x;
					posAttr.array[i * 3 + 1] += velocities[i].y;
					posAttr.array[i * 3 + 2] += velocities[i].z;
				}
				posAttr.needsUpdate = true;
			};
			this.sceneObjects.puffLoop = updatePuff;
		};

		const checkAllCandlesBlown = () => {
			const allExtinguished = candleFires.every((c) => !c.lit);
			if (allExtinguished) {
				window.removeEventListener('mousemove', onPointerMove);
				window.removeEventListener('touchmove', onPointerMove);

				if (typeof window.onCandlesBlownOut === 'function') {
					window.onCandlesBlownOut();
				}
			}
		};

		this.sceneObjects.activateBlowInteraction = () => {
			window.addEventListener('mousemove', onPointerMove);
			window.addEventListener('touchmove', onPointerMove, { passive: true });
			this.sceneObjects.mousemove = onPointerMove;
			this.sceneObjects.touchmove = onPointerMove;
		};

		// Override resize handler to reposition cake
		const baseResizeHandlerD5 = this.resizeHandler;
		this.resizeHandler = () => {
			if (baseResizeHandlerD5) baseResizeHandlerD5();
			positionCake();
			const currentY = cakeGroup.position.y;
			cakeGroup.position.set(cakeTargetX, currentY, 0);
		};

		// Render loop
		const tick = () => {
			// Slow rotation on the cake
			cakeGroup.rotation.y += 0.005;

			// Animate burning candle flames flicker
			candleFires.forEach((c, idx) => {
				if (c.lit) {
					c.fireMesh.scale.y = 1.0 + Math.sin(Date.now() * 0.015 + idx) * 0.15;
					c.fireMesh.scale.x = 1.0 + Math.cos(Date.now() * 0.012 + idx) * 0.08;
					c.candleLight.intensity =
						0.75 + Math.sin(Date.now() * 0.02 + idx) * 0.15;
				}
			});

			// Update particle puffs if playing
			if (this.sceneObjects.puffLoop) {
				this.sceneObjects.puffLoop();
			}

			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// Triggered by app.js when countdown reaches zero or simulation triggers
	riseBirthdayCake(callback) {
		const cake = this.sceneObjects.cakeGroup;
		const spotlight = this.sceneObjects.spotlight;
		const activateBlow = this.sceneObjects.activateBlowInteraction;
		const targetX = this.sceneObjects.cakeTargetX || 0;

		if (!cake) return;

		// 1. Set horizontal position so cake rises in the right viewport portion
		cake.position.x = targetX;

		// 2. Fade down background lights/ambient, turn on spotlight
		gsap.to(spotlight, {
			intensity: 3.5,
			duration: 1.5,
			ease: 'power2.inOut',
		});

		// 3. Rise the cake from below (lower on mobile so it sits below the card)
		const riseTargetY =
			this.sceneObjects.cakeTargetY !== undefined
				? this.sceneObjects.cakeTargetY
				: -1.2;
		gsap.to(cake.position, {
			y: riseTargetY,
			duration: 2.5,
			ease: 'power3.out',
			onComplete: () => {
				// Enable mouse blow gesture
				if (typeof activateBlow === 'function') {
					activateBlow();
				}
				if (typeof callback === 'function') {
					callback();
				}
			},
		});
	},

	// Slices cake open in 3D
	cutBirthdayCake(callback) {
		const cake = this.sceneObjects.cakeGroup;
		if (!cake) return;

		// Visual simulation of slice: split cake group or scale down/away
		gsap.to(cake.scale, {
			x: 0,
			y: 0,
			z: 0,
			duration: 1.5,
			ease: 'back.in(1.7)',
			onComplete: () => {
				if (typeof callback === 'function') {
					callback();
				}
			},
		});
	},

	// --- Day 6: Celebration Finale ---
	buildDay6Scene(scene, camera, renderer, container) {
		camera.position.set(0, 0, 10);

		// 1. Continuous stream of rising balloons
		const balloons = [];
		const balloonColors = [0xd4af37, 0xc48b9f, 0xaa8c2c, 0x9c6074, 0xffffff];
		const balloonCount = 18;

		const balloonGeo = new THREE.SphereGeometry(0.5, 16, 16);
		balloonGeo.scale(1, 1.25, 1); // stretch into balloon shape

		for (let i = 0; i < balloonCount; i++) {
			const color =
				balloonColors[Math.floor(Math.random() * balloonColors.length)];
			const mat = new THREE.MeshStandardMaterial({
				color: color,
				roughness: 0.15,
				metalness: 0.65,
			});

			const mesh = new THREE.Mesh(balloonGeo, mat);

			// Random positions
			mesh.position.set(
				(Math.random() - 0.5) * 14,
				-6 - Math.random() * 8, // start below viewport
				(Math.random() - 0.5) * 5,
			);

			// Speed factor
			mesh.userData = {
				speedY: Math.random() * 0.03 + 0.015,
				wobbleSpeed: Math.random() * 0.02 + 0.005,
				wobbleRange: Math.random() * 0.4 + 0.1,
				wobbleOffset: Math.random() * 100,
			};

			scene.add(mesh);
			balloons.push(mesh);
		}

		// 2. Continuous streams of gold falling particles
		const particleCount = 150;
		const confettiGeo = new THREE.BufferGeometry();
		const positions = new Float32Array(particleCount * 3);
		const speeds = [];

		for (let i = 0; i < particleCount; i++) {
			positions[i * 3] = (Math.random() - 0.5) * 15;
			positions[i * 3 + 1] = Math.random() * 12 - 6;
			positions[i * 3 + 2] = (Math.random() - 0.5) * 6;

			speeds.push({
				y: Math.random() * 0.03 + 0.015,
				x: (Math.random() - 0.5) * 0.01,
				rot: Math.random() * 0.02,
			});
		}

		confettiGeo.setAttribute(
			'position',
			new THREE.BufferAttribute(positions, 3),
		);
		const confettiMat = new THREE.PointsMaterial({
			color: 0xd4af37,
			size: 0.08,
			transparent: true,
			opacity: 0.7,
			blending: THREE.AdditiveBlending,
		});
		const confettiPoints = new THREE.Points(confettiGeo, confettiMat);
		scene.add(confettiPoints);

		// Ambient floating lights
		const colors = [0xd4af37, 0xc48b9f];
		const lights = [];
		for (let i = 0; i < 3; i++) {
			const pl = new THREE.PointLight(colors[i % 2], 1.5, 12);
			pl.position.set(
				(Math.random() - 0.5) * 8,
				(Math.random() - 0.5) * 6,
				Math.random() * 2,
			);
			scene.add(pl);
			lights.push(pl);
		}

		// Render loop
		const tick = () => {
			// 1. Move balloons up, recycle when high
			balloons.forEach((b) => {
				b.position.y += b.userData.speedY;
				b.position.x +=
					Math.sin(
						Date.now() * b.userData.wobbleSpeed + b.userData.wobbleOffset,
					) * 0.01;

				if (b.position.y > 7) {
					b.position.y = -7 - Math.random() * 4;
					b.position.x = (Math.random() - 0.5) * 14;
				}
			});

			// 2. Confetti falling physics
			const posAttr = confettiGeo.attributes.position;
			for (let i = 0; i < particleCount; i++) {
				posAttr.array[i * 3 + 1] -= speeds[i].y;
				posAttr.array[i * 3] += speeds[i].x;

				if (posAttr.array[i * 3 + 1] < -6) {
					posAttr.array[i * 3 + 1] = 6;
					posAttr.array[i * 3] = (Math.random() - 0.5) * 15;
				}
			}
			posAttr.needsUpdate = true;

			// Float camera
			camera.position.x = Math.sin(Date.now() * 0.0003) * 1.5;
			camera.position.y = Math.cos(Date.now() * 0.0003) * 0.5;
			camera.lookAt(0, 0, 0);

			renderer.render(scene, camera);
			this.activeAnimationId = requestAnimationFrame(tick);
		};
		tick();
	},

	// --- Clean Up Scene / Memory Management ---
	cleanup() {
		// Stop active animation frames
		if (this.activeAnimationId) {
			cancelAnimationFrame(this.activeAnimationId);
			this.activeAnimationId = null;
		}

		// Clean up windows resizing hook
		if (this.resizeHandler) {
			window.removeEventListener('resize', this.resizeHandler);
			this.resizeHandler = null;
		}

		// Clean up generic events
		if (this.sceneObjects.click) {
			window.removeEventListener('click', this.sceneObjects.click);
		}
		if (this.sceneObjects.mousemove) {
			window.removeEventListener('mousemove', this.sceneObjects.mousemove);
		}
		if (this.sceneObjects.touchmove) {
			window.removeEventListener('touchmove', this.sceneObjects.touchmove);
		}

		// Remove tooltip element if any
		if (this.sceneObjects.tooltip && this.sceneObjects.tooltip.parentNode) {
			this.sceneObjects.tooltip.parentNode.removeChild(
				this.sceneObjects.tooltip,
			);
		}

		// Dispose active renderer and canvases
		if (this.activeRenderer) {
			const domEl = this.activeRenderer.domElement;
			// Only remove dynamically-appended canvases (not the padlock <canvas> which lives in the HTML)
			if (domEl && domEl.parentNode && !domEl.id) {
				domEl.parentNode.removeChild(domEl);
			}
			this.activeRenderer.dispose();
			this.activeRenderer = null;
		}

		// Traverse and dispose active scene materials/geometries
		if (this.activeScene) {
			this.activeScene.traverse((object) => {
				if (!object.isMesh && !object.isPoints && !object.isLine) return;

				if (object.geometry) {
					object.geometry.dispose();
				}

				if (object.material) {
					if (Array.isArray(object.material)) {
						object.material.forEach((mat) => mat.dispose());
					} else {
						object.material.dispose();
					}
				}
			});
			this.activeScene = null;
		}

		this.activeCamera = null;
		this.sceneObjects = {};
	},
};

// --- Day 1 Reveal: Vanilla Tilt Math script ---
function initTiltEffect() {
	const elements = document.querySelectorAll('.tilt-element');
	elements.forEach((el) => {
		el.onmousemove = (e) => {
			const bounds = el.getBoundingClientRect();
			const x = e.clientX - bounds.left;
			const y = e.clientY - bounds.top;
			const xc = bounds.width / 2;
			const yc = bounds.height / 2;
			const dx = x - xc;
			const dy = y - yc;

			// Calculate rotation degree (max 15 degrees)
			const rotateX = (dy / yc) * -12;
			const rotateY = (dx / xc) * 12;

			el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
		};

		el.onmouseleave = () => {
			el.style.transform =
				'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
		};
	});
}

// --- Day 2 Reveal: Kinetic Typography Split Text ---
function initKineticText() {
	const container = document.getElementById('kinetic-text-container');
	if (!container) return;

	const letterLines = [
		'They say the universe is vast, but my entire world shifted the moment you walked into it.',
		'I like to think that God was waiting for the exact right moment to send His most beautiful creation to Earth—and that creation was you.',
		'You didn’t just change my life; you gave it a whole new meaning.',
		"Every single day with you feels like a gift I'm lucky to open.",
		'Happy early birthday to the one who changed everything just by existing,',
		"and I can't wait to spend this entire week celebrating the day you were born.",
	];

	container.innerHTML = ''; // clear

	letterLines.forEach((lineText, lineIdx) => {
		const lineDiv = document.createElement('div');
		lineDiv.className = 'kinetic-line';

		const words = lineText.split(' ');
		words.forEach((wordText) => {
			const wordSpan = document.createElement('span');
			wordSpan.className = 'kinetic-word';

			// Split word into characters
			for (let i = 0; i < wordText.length; i++) {
				const charSpan = document.createElement('span');
				charSpan.className = 'kinetic-char';
				charSpan.textContent = wordText[i];

				// Style specific words in gold
				if (
					wordText.toLowerCase().includes('birthday') ||
					wordText.toLowerCase().includes('happy') ||
					wordText.toLowerCase().includes('treasure')
				) {
					charSpan.classList.add('gold');
				}

				wordSpan.appendChild(charSpan);
			}

			lineDiv.appendChild(wordSpan);

			// Add space between words
			const space = document.createElement('span');
			space.innerHTML = '&nbsp;';
			space.className = 'kinetic-char';
			lineDiv.appendChild(space);
		});

		container.appendChild(lineDiv);
	});

	// Attach hover displacement effect using vanilla proximity check
	const chars = document.querySelectorAll('.kinetic-char');
	window.onmousemove = (e) => {
		chars.forEach((char) => {
			const bounds = char.getBoundingClientRect();
			const charX = bounds.left + bounds.width / 2;
			const charY = bounds.top + bounds.height / 2;

			const dx = e.clientX - charX;
			const dy = e.clientY - charY;
			const dist = Math.sqrt(dx * dx + dy * dy);

			if (dist < 120) {
				// Proximity factor (closer = stronger push)
				const factor = (120 - dist) / 120;

				// Push characters slightly away from cursor
				const pushX = (dx / dist) * -18 * factor;
				const pushY = (dy / dist) * -18 * factor;
				const rotateZ = (dx / dist) * 20 * factor;

				char.style.transform = `translate3d(${pushX}px, ${pushY}px, 0) rotateZ(${rotateZ}deg) scale(${1.0 + factor * 0.2})`;
				if (!char.classList.contains('gold')) {
					char.style.color = '#c48b9f';
				}
			} else {
				char.style.transform = 'translate3d(0,0,0) rotateZ(0deg) scale(1)';
				if (!char.classList.contains('gold')) {
					char.style.color = 'var(--text-primary)';
				}
			}
		});
	};
}

// --- Day 3 Reveal: Slide Overlays Pagination ---
let activeSlideIndex = 0;
const slideData = [
	{
		img: 'assets/memory5.jpg',
		label: 'PAGE 1',
		title: 'A Radiant Reflection',
		text: 'Capturing a glimpse of you looking so breathtakingly beautiful in blue. Even a casual moment in front of the mirror becomes extraordinary because it holds your sweet smile and effortless grace.',
		excerpt:
			'A beautiful reflection of the one who holds my heart, shining brighter than any outfit ever could.',
	},
	{
		img: 'assets/memory6.jpg',
		label: 'PAGE 2',
		title: 'Ripples of Joy',
		text: 'Let the waters drift and the wind blow, because as long as I am looking at your radiant smile, I have everything I need. The world created beautiful canyons and rivers, but its most breathtaking creation will always be you.',
		excerpt:
			'Gentle waves, a quiet breeze, and the serene beauty of a perfect day spent drifting by your side.',
	},
	{
		img: 'assets/memory7.jpg',
		label: 'PAGE 3',
		title: 'Effortlessly Captivating',
		text:
			'Even in a quiet, everyday outfit, you have this magnetic charm that completely steals my breath away. Watching you move with such effortless elegance makes my heart skip a beat all over again. You are my favorite poetry, written in the simplest and most beautiful moments of life.',
		excerpt: 'A casual glance, a stolen breath, and a heart that beats only for your beautiful soul.',
	},
	{
		img: 'assets/memory8.jpg',
		label: 'PAGE 4',
		title: 'Simply Breathtaking',
		text:
			'In a world full of fleeting moments, my love for you stands absolute and timeless. You are the stillness in my chaos, the poetry in my silence, and the only peace my heart has ever known. If I had a thousand lifetimes, I would spend every single one of them looking for you, falling for you, and choosing only you.',
		excerpt: 'You didn’t just change my life; you became the very reason I look forward to tomorrow.',
		
	},
];

function initSlideshow() {
	activeSlideIndex = 0;
	renderSlide();

	const prevBtn = document.getElementById('slide-prev-btn');
	const nextBtn = document.getElementById('slide-next-btn');

	prevBtn.onclick = () => {
		if (activeSlideIndex > 0) {
			activeSlideIndex--;
			renderSlide();
		}
	};

	nextBtn.onclick = () => {
		if (activeSlideIndex < slideData.length - 1) {
			activeSlideIndex++;
			renderSlide();
		}
	};
}

function nextSlide() {
	if (activeSlideIndex < slideData.length - 1) {
		activeSlideIndex++;
		renderSlide();
	}
}

function prevSlide() {
	if (activeSlideIndex > 0) {
		activeSlideIndex--;
		renderSlide();
	}
}

function renderSlide() {
	const data = slideData[activeSlideIndex];

	const img = document.getElementById('slide-img');
	const leftImg = document.getElementById('left-slide-img');
	const indexLabel = document.getElementById('slide-index-label');
	const title = document.getElementById('slide-title');
	const text = document.getElementById('slide-text');
	const leftPageIndex = document.getElementById('left-page-index');
	const leftPageTitle = document.getElementById('left-page-title');
	const leftPageText = document.getElementById('left-page-text');

	const fadeTargets = [
		img,
		leftImg,
		indexLabel,
		title,
		text,
		leftPageIndex,
		leftPageTitle,
		leftPageText,
	].filter(Boolean);

	// Fade out transition, swap, fade back in
	gsap.to(fadeTargets, {
		opacity: 0,
		duration: 0.35,
		stagger: 0.05,
		onComplete: () => {
			img.style.backgroundImage = `url('${data.img}')`;
			if (leftImg) leftImg.style.backgroundImage = `url('${data.img}')`;
			indexLabel.textContent = data.label;
			title.textContent = data.title;
			text.textContent = data.text;
			leftPageIndex.textContent = data.label;
			leftPageTitle.textContent = data.title;
			leftPageText.textContent = data.excerpt;

			gsap.to(fadeTargets, {
				opacity: 1,
				duration: 0.45,
				stagger: 0.05,
			});
		},
	});

	// Enable/disable buttons based on boundaries
	const prevBtn = document.getElementById('slide-prev-btn');
	const nextBtn = document.getElementById('slide-next-btn');
	prevBtn.disabled = activeSlideIndex === 0;
	nextBtn.disabled = activeSlideIndex === slideData.length - 1;

	// Update the page indicator (e.g. "2 / 4")
	const indicator = document.getElementById('slide-page-indicator');
	if (indicator) {
		indicator.textContent = `${activeSlideIndex + 1} / ${slideData.length}`;
	}
}
