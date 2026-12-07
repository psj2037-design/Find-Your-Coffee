import * as THREE from "three";
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createCoffeeUi } from './coffeeUi.js';

export default function example() {
    // 1. 렌더러, 씬, 카메라
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f5efe6');

    const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    const introCamPos = new THREE.Vector3(2.92, 6.46, 6.07);
    const introLookTarget = new THREE.Vector3(-0.78, 4.25, 0.33);
    camera.position.copy(introCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.copy(introLookTarget);

    // 2. 위치 및 카메라 전환 상태
    const OBJECT_Y = 3.2;
    const KETTLE_POS = new THREE.Vector3(1.1, OBJECT_Y, 0);
    const DRIPPER_POS = new THREE.Vector3(-0.5, OBJECT_Y, 0);
    const CUP_POS = new THREE.Vector3(-1.5, OBJECT_Y, 0);

    const brewCamPosTarget = new THREE.Vector3(0.72, 5.60, 4.94);
    const brewLookTarget = new THREE.Vector3(-1.12, 3.80, 0.61);

    const doneCamPosTarget = new THREE.Vector3(CUP_POS.x + 1.35, CUP_POS.y + 1.45, CUP_POS.z + 2.55);
    const doneLookTarget = new THREE.Vector3(CUP_POS.x, CUP_POS.y + 0.35, CUP_POS.z);

    let activeCamPosTarget = brewCamPosTarget.clone();
    let activeLookTarget = brewLookTarget.clone();
    let isCameraTransitioning = false;

    function startCameraTransition(posVec, lookVec) {
        activeCamPosTarget.copy(posVec);
        activeLookTarget.copy(lookVec);
        isCameraTransitioning = true;
    }

    // 3. 조명
    const ambientLight = new THREE.AmbientLight('#fff6eb', 0.85);
    const directionalLight = new THREE.DirectionalLight('#fff0d8', 1.25);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    scene.add(ambientLight, directionalLight);

    // 4. 핸드드립 애니메이션 제어
    const gltfLoader = new GLTFLoader();
    const mixers = [];
    const FPS = 24;
    const FILL_DELAY_MS = 800;

    const actions = {
        kettlePour: null,
        dripperFill: null,
        dripperPour: null,
        cupFill: null
    };

    let phase = 0;
    let phase1DoneCount = 0;
    let phase2DoneCount = 0;
    let hasFillTimerScheduled = false;
    const pendingTimers = [];
    let ui = null;

    function setPhase(nextPhase) {
        phase = nextPhase;
        ui?.setPhase(nextPhase);
    }

    function scheduleFill(callback) {
        if (hasFillTimerScheduled) return;
        hasFillTimerScheduled = true;
        const id = window.setTimeout(() => {
            hasFillTimerScheduled = false;
            if (ui?.getScreenMode() !== 'brew') return;
            callback();
        }, FILL_DELAY_MS);
        pendingTimers.push(id);
    }

    function clearPendingTimers() {
        hasFillTimerScheduled = false;
        while (pendingTimers.length > 0) {
            clearTimeout(pendingTimers.pop());
        }
    }

    function resetBrewAnimations() {
        clearPendingTimers();
        setPhase(0);
        phase1DoneCount = 0;
        phase2DoneCount = 0;

        Object.values(actions).forEach((action) => {
            if (!action) return;
            action.stop();
            action.reset();
            action.paused = false;
        });

        if (actions.dripperFill) {
            actions.dripperFill.play();
            actions.dripperFill.paused = true;
        }
        if (actions.cupFill) {
            actions.cupFill.play();
            actions.cupFill.paused = true;
        }
    }

    function setupOnceAction(mixer, clip, name, startFrame, endFrame) {
        const sub = THREE.AnimationUtils.subclip(clip, name, startFrame, endFrame, FPS);
        const action = mixer.clipAction(sub);
        action.setLoop(THREE.LoopOnce);
        action.clampWhenFinished = true;
        return action;
    }

    function onBrewCompleted() {
        if (phase === 4) return;
        clearPendingTimers();
        setPhase(4);
        ui?.updateBrewHud(1, 4);
        ui?.setHint('커피 추출이 완료되었습니다!');
        ui?.showCompleteBanner();
        startCameraTransition(doneCamPosTarget, doneLookTarget);
    }

    function startStep1PourWater() {
        if (ui?.getScreenMode() !== 'brew' || phase !== 0 || !actions.kettlePour || !actions.dripperFill) return;
        clearPendingTimers();
        phase1DoneCount = 0;
        setPhase(1);
        ui?.setHint('물 붓기 진행 중... 드리퍼에 물이 차오르는 중입니다');

        actions.kettlePour.reset().play();
        scheduleFill(() => {
            if (phase === 1 && actions.dripperFill) {
                actions.dripperFill.reset().play();
            }
        });
    }

    function startStep2PourCoffee() {
        if (ui?.getScreenMode() !== 'brew' || phase !== 2 || !actions.dripperPour || !actions.cupFill) return;
        clearPendingTimers();
        phase2DoneCount = 0;
        if (actions.dripperFill) actions.dripperFill.stop();

        setPhase(3);
        ui?.setHint('컵에 따르기 진행 중... 드리퍼에서 컵으로 따르는 중');

        actions.dripperPour.reset().play();
        scheduleFill(() => {
            if (phase === 3 && actions.cupFill) {
                actions.cupFill.reset().play();
            }
        });
    }

    function syncBrewHudWithAnimation() {
        if (!ui || ui.getScreenMode() !== 'brew') return;

        const p1Dur = actions.kettlePour ? actions.kettlePour.getClip().duration : 1;
        const p2Dur = actions.dripperPour ? actions.dripperPour.getClip().duration : 1;

        if (phase === 0) {
            ui.updateBrewHud(0, 2);
        } else if (phase === 1) {
            const t = actions.kettlePour ? Math.min(actions.kettlePour.time / p1Dur, 1) : 0;
            ui.updateBrewHud(t * 0.5, 2);
        } else if (phase === 2) {
            ui.updateBrewHud(0.5, 3);
        } else if (phase === 3) {
            const t = actions.dripperPour ? Math.min(actions.dripperPour.time / p2Dur, 1) : 0;
            ui.updateBrewHud(0.5 + t * 0.5, 3);
        } else if (phase === 4) {
            ui.updateBrewHud(1, 4);
        }
    }

    ui = createCoffeeUi({
        onEnterBrew: () => {
            startCameraTransition(brewCamPosTarget, brewLookTarget);
        },
        onPourWater: startStep1PourWater,
        onPourCoffee: startStep2PourCoffee,
        onRestart: () => {
            resetBrewAnimations();
            startCameraTransition(introCamPos, introLookTarget);
        }
    });

    // 5. 3D GLTF 모델 로드
    gltfLoader.load('src/3DModel/Cafe.glb', (gltf) => {
        const cafe = gltf.scene;
        cafe.scale.set(0.5, 0.5, 0.5);
        cafe.position.set(0, 0, 0);
        cafe.rotation.set(0, Math.PI / 2, 0);
        scene.add(cafe);
    });

    gltfLoader.load('src/3DModel/Coffee_Kettle.glb', (gltf) => {
        const kettle = gltf.scene;
        kettle.scale.set(0.7, 0.7, 0.7);
        kettle.position.copy(KETTLE_POS);
        scene.add(kettle);

        if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(kettle);
            mixers.push(mixer);
            actions.kettlePour = setupOnceAction(mixer, gltf.animations[0], 'KettlePour', 0, 216);

            mixer.addEventListener('finished', (e) => {
                if (e.action === actions.kettlePour && phase === 1) {
                    phase1DoneCount += 1;
                    if (phase1DoneCount >= 2) {
                        setPhase(2);
                        ui?.setHint('물 붓기 완료! 컵에 따르기 버튼을 눌러 3단계를 시작하세요');
                    }
                }
            });
        }
    });

    gltfLoader.load('src/3DModel/Coffee_Dripper.glb', (gltf) => {
        const dripper = gltf.scene;
        dripper.scale.set(0.6, 0.6, 0.6);
        dripper.position.copy(DRIPPER_POS);
        scene.add(dripper);

        if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(dripper);
            mixers.push(mixer);

            const clip = gltf.animations[0];
            actions.dripperFill = setupOnceAction(mixer, clip, 'DripperFill', 40, 160);
            actions.dripperPour = setupOnceAction(mixer, clip, 'DripperPour', 267, 470);

            actions.dripperFill.play();
            actions.dripperFill.paused = true;

            mixer.addEventListener('finished', (e) => {
                if (e.action === actions.dripperFill && phase === 1) {
                    phase1DoneCount += 1;
                    if (phase1DoneCount >= 2) {
                        setPhase(2);
                        ui?.setHint('물 붓기 완료! 컵에 따르기 버튼을 눌러 3단계를 시작하세요');
                    }
                } else if (e.action === actions.dripperPour && phase === 3) {
                    phase2DoneCount += 1;
                    if (phase2DoneCount >= 2) {
                        onBrewCompleted();
                    }
                }
            });
        }
    });

    gltfLoader.load('src/3DModel/Coffee_Cup.glb', (gltf) => {
        const cup = gltf.scene;
        cup.scale.set(0.7, 0.7, 0.7);
        cup.position.copy(CUP_POS);
        scene.add(cup);

        if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(cup);
            mixers.push(mixer);
            actions.cupFill = setupOnceAction(mixer, gltf.animations[0], 'CupFill', 40, 160);

            actions.cupFill.play();
            actions.cupFill.paused = true;

            mixer.addEventListener('finished', (e) => {
                if (e.action === actions.cupFill && phase === 3) {
                    phase2DoneCount += 1;
                    if (phase2DoneCount >= 2) {
                        onBrewCompleted();
                    }
                }
            });
        }
    });

    // 6. 렌더 루프 및 리사이즈
    const clock = new THREE.Clock();

    function animate() {
        const delta = clock.getDelta();

        for (const mixer of mixers) {
            mixer.update(delta);
        }

        syncBrewHudWithAnimation();

        if (isCameraTransitioning) {
            const lerpFactor = 1 - Math.exp(-3.2 * delta);
            camera.position.lerp(activeCamPosTarget, lerpFactor);
            controls.target.lerp(activeLookTarget, lerpFactor);

            if (
                camera.position.distanceTo(activeCamPosTarget) < 0.03 &&
                controls.target.distanceTo(activeLookTarget) < 0.03
            ) {
                camera.position.copy(activeCamPosTarget);
                controls.target.copy(activeLookTarget);
                isCameraTransitioning = false;
            }
        }

        controls.update();
        renderer.render(scene, camera);
        window.requestAnimationFrame(animate);
    }

    function setSize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    window.addEventListener('resize', setSize);
    animate();
}