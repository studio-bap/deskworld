// 쓰리모듈 라이브러리 불러오기, 파일 없어도 되니까 이따가 지우기
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9da9ae);
scene.fog = new THREE.Fog(0x9da9ae, 25, 100);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    300
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.getElementById('game').appendChild(renderer.domElement);

const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x66503b,
    2
);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(
    0xffe2b5,
    3
);

sunlight.position.set(-8, 15, 6);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -25;
sunlight.shadow.camera.right = 25;
sunlight.shadow.camera.top = 25;
sunlight.shadow.camera.bottom = -25;
scene.add(sunlight);

function createWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#96704c';
    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 1800; i++) {
        const y = Math.random() * 1024;

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
            300, y + Math.random() * 15,
            700, y - Math.random() * 15,
            1024, y + Math.random() * 10
        );

        ctx.strokeStyle = Math.random() > 0.5
            ? 'rgba(45,25,12,0.12)'
            : 'rgba(255,220,170,0.10)';

        ctx.lineWidth = Math.random() * 2 + 0.3;
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 5);
    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}

const desk = new THREE.Mesh(
    new THREE.BoxGeometry(80, 1, 80),
    new THREE.MeshStandardMaterial({
        map: createWoodTexture(),
        roughness: 0.82
    })
);

desk.position.y = -0.5;
desk.receiveShadow = true;
scene.add(desk);

const edge = new THREE.Mesh(
    new THREE.BoxGeometry(80, 0.15, 80),
    new THREE.MeshStandardMaterial({
        color: 0x65432b,
        roughness: 0.9
    })
);

edge.position.y = -1.02;
scene.add(edge);

const player = new THREE.Group();
scene.add(player);

const body = new THREE.Group();
body.position.y = 1.65;
player.add(body);

const pencilModel = new THREE.Group();
pencilModel.position.y = -1.65;
body.add(pencilModel);

const pencilMaterial = new THREE.MeshStandardMaterial({
    color: 0xf0bd32,
    roughness: 0.38
});

const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0xd5a16d,
    roughness: 0.9
});

const graphiteMaterial = new THREE.MeshStandardMaterial({
    color: 0x292929
});

const eraserMaterial = new THREE.MeshStandardMaterial({
    color: 0xe78a91,
    roughness: 0.65
});

const pencilBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.4, 16),
    pencilMaterial
);

pencilBody.position.y = 1.55;
pencilBody.castShadow = true;
pencilBody.receiveShadow = true;
pencilModel.add(pencilBody);

const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.55, 16),
    woodMaterial
);

tip.position.y = 3.025;
tip.castShadow = true;
pencilModel.add(tip);

const graphite = new THREE.Mesh(
    new THREE.ConeGeometry(0.035, 0.12, 10),
    graphiteMaterial
);

graphite.position.y = 3.36;
pencilModel.add(graphite);

const eraserTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.3, 16),
    eraserMaterial
);

eraserTop.position.y = 0.15;
pencilModel.add(eraserTop);

const eyeWhite = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.3
});

const eyeBlack = new THREE.MeshStandardMaterial({
    color: 0x171717,
    roughness: 0.25
});

const eyes = [];

for (const x of [-0.075, 0.075]) {
    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 16, 16),
        eyeWhite
    );

    eye.position.set(x, 2.32, 0.168);
    pencilModel.add(eye);

    const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.027, 12, 12),
        eyeBlack
    );

    pupil.position.set(x, 2.32, 0.211);
    pencilModel.add(pupil);

    eyes.push({ eye, pupil });
}

const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.045, 2.21, 0.174),
    new THREE.Vector3(0, 2.185, 0.19),
    new THREE.Vector3(0.045, 2.21, 0.174)
]);

const mouth = new THREE.Mesh(
    new THREE.TubeGeometry(mouthCurve, 12, 0.009, 6, false),
    new THREE.MeshStandardMaterial({
        color: 0x49352a
    })
);

pencilModel.add(mouth);

const limbMaterial = new THREE.MeshStandardMaterial({
    color: 0x39302b,
    roughness: 0.7
});

const limbs = [];

function createLimb(x, y, z, length) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y - 1.65, z);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.045,
            0.055,
            length,
            10
        ),
        limbMaterial
    );

    mesh.position.y = -length / 2;
    mesh.castShadow = true;
    pivot.add(mesh);

    const joint = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        limbMaterial
    );

    joint.position.y = -length;
    pivot.add(joint);

    const foot = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 10),
        limbMaterial
    );

    foot.scale.set(1, 0.65, 1.25);
    foot.position.set(0, -length, 0.025);
    pivot.add(foot);

    pencilModel.add(pivot);

    limbs.push({
        pivot,
        originalY: y - 1.65,
        isArm: y > 1
    });

    return pivot;
}

createLimb(-0.22, 2.05, 0, 0.65);
createLimb(0.22, 2.05, 0, 0.65);
createLimb(-0.1, 0.55, 0, 0.55);
createLimb(0.1, 0.55, 0, 0.55);

let cameraYaw = 0;
let cameraPitch = 0.45;
let cameraDistance = 8;
let rightMouse = false;

renderer.domElement.addEventListener('contextmenu', e => {
    e.preventDefault();
});

renderer.domElement.addEventListener('mousedown', e => {
    if (e.button === 2) rightMouse = true;
});

window.addEventListener('mouseup', e => {
    if (e.button === 2) rightMouse = false;
});

window.addEventListener('mousemove', e => {
    if (!rightMouse) return;

    cameraYaw -= e.movementX * 0.005;
    cameraPitch -= e.movementY * 0.005;

    cameraPitch = THREE.MathUtils.clamp(
        cameraPitch,
        0.1,
        1.35
    );
});

renderer.domElement.addEventListener('wheel', e => {
    cameraDistance += e.deltaY * 0.008;

    cameraDistance = THREE.MathUtils.clamp(
        cameraDistance,
        3,
        15
    );
});

const keys = {};

window.addEventListener('keydown', e => {
    keys[e.code] = true;

    if (
        ['Space', 'ArrowUp', 'ArrowDown',
         'ArrowLeft', 'ArrowRight'].includes(e.code)
    ) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', e => {
    keys[e.code] = false;
});

window.addEventListener('blur', () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    rightMouse = false;
});

let velocityY = 0;
let grounded = true;

const gravity = 18;
const jumpPower = 7;

let walkingTime = 0;
let isRolling = false;
let rollAngle = 0;
let rollSpeed = 9;
let limbProgress = 0;

function updateMovement(delta) {
    if (isRolling) {
        updateRollingMovement(delta);
        return;
    }

    const forward = new THREE.Vector3(
        -Math.sin(cameraYaw),
        0,
        -Math.cos(cameraYaw)
    );

    const right = new THREE.Vector3(
        Math.cos(cameraYaw),
        0,
        -Math.sin(cameraYaw)
    );

    const direction = new THREE.Vector3();

    if (keys['KeyW']) direction.add(forward);
    if (keys['KeyS']) direction.sub(forward);
    if (keys['KeyD']) direction.add(right);
    if (keys['KeyA']) direction.sub(right);

    if (direction.lengthSq() > 0) {
        direction.normalize();

        const speed = keys['ShiftLeft'] ? 7 : 4;

        player.position.addScaledVector(
            direction,
            speed * delta
        );

        const targetRotation = Math.atan2(
            direction.x,
            direction.z
        );

        player.rotation.y = THREE.MathUtils.lerp(
            player.rotation.y,
            targetRotation,
            Math.min(1, delta * 12)
        );

        walkingTime += delta * speed * 2;

        const swing = Math.sin(walkingTime);

        body.position.y = 1.65 + Math.abs(swing) * 0.07;

        body.rotation.z = Math.sin(walkingTime) * 0.045;
        body.rotation.x = Math.cos(walkingTime * 2) * 0.025;

        limbs[2].pivot.rotation.x = swing * 0.65;
        limbs[3].pivot.rotation.x = -swing * 0.65;

        limbs[2].pivot.rotation.z = Math.cos(walkingTime) * 0.12;
        limbs[3].pivot.rotation.z = -Math.cos(walkingTime) * 0.12;

        limbs[0].pivot.rotation.x = -swing * 0.45;
        limbs[1].pivot.rotation.x = swing * 0.45;

        limbs[0].pivot.rotation.z = -Math.cos(walkingTime) * 0.08;
        limbs[1].pivot.rotation.z = Math.cos(walkingTime) * 0.08;
    } else {
        body.position.y = THREE.MathUtils.lerp(
            body.position.y,
            1.65,
            delta * 8
        );

        body.rotation.x = THREE.MathUtils.lerp(
            body.rotation.x,
            0,
            delta * 8
        );

        body.rotation.z = THREE.MathUtils.lerp(
            body.rotation.z,
            0,
            delta * 8
        );

        limbs.forEach(limb => {
            limb.pivot.rotation.x = THREE.MathUtils.lerp(
                limb.pivot.rotation.x,
                0,
                delta * 8
            );

            limb.pivot.rotation.z = THREE.MathUtils.lerp(
                limb.pivot.rotation.z,
                0,
                delta * 8
            );
        });
    }

    if (keys['Space'] && grounded) {
        velocityY = jumpPower;
        grounded = false;
    }

    velocityY -= gravity * delta;
    player.position.y += velocityY * delta;

    if (player.position.y <= 0) {
        player.position.y = 0;
        velocityY = 0;
        grounded = true;
    }

    player.position.x = THREE.MathUtils.clamp(
        player.position.x,
        -38,
        38
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z,
        -38,
        38
    );
}

function updateRollingMovement(delta) {
    const backward = new THREE.Vector3(
        Math.sin(player.rotation.y),
        0,
        Math.cos(player.rotation.y)
    );

    player.position.addScaledVector(
        backward,
        5 * delta
    );

    rollAngle += rollSpeed * delta;
    body.rotation.x = rollAngle;

    player.position.x = THREE.MathUtils.clamp(
        player.position.x,
        -38,
        38
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z,
        -38,
        38
    );
}

function updateRolling(delta) {
    const target = isRolling ? 1 : 0;

    limbProgress = THREE.MathUtils.lerp(
        limbProgress,
        target,
        Math.min(1, delta * 12)
    );

    limbs.forEach(limb => {
        const scale = 1 - limbProgress * 0.85;

        limb.pivot.scale.setScalar(
            Math.max(0.15, scale)
        );

        limb.pivot.position.y =
            limb.originalY - limbProgress * 0.2;
    });

    if (!isRolling) {
        body.rotation.x = THREE.MathUtils.lerp(
            body.rotation.x,
            0,
            delta * 10
        );
    }
}

window.addEventListener('keydown', e => {
    if (e.code === 'KeyR' && !isRolling) {
        isRolling = true;
        rollAngle = body.rotation.x;
    }
});

window.addEventListener('keyup', e => {
    if (e.code === 'KeyR') {
        isRolling = false;
    }
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('mousedown', e => {
    if (e.button !== 0) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const hits = raycaster.intersectObjects(
        scene.children,
        true
    );

    if (hits.length > 0) {
        const status = document.getElementById('status');

        if (status) {
            status.textContent =
                '발견: ' + (hits[0].object.name || '물체 발견');
        }
    }
});

function updateCamera() {
    const target = player.position.clone();
    target.y += 1.2;

    const horizontal = Math.cos(cameraPitch) * cameraDistance;

    camera.position.set(
        target.x + Math.sin(cameraYaw) * horizontal,
        target.y + Math.sin(cameraPitch) * cameraDistance,
        target.z + Math.cos(cameraYaw) * horizontal
    );

    camera.lookAt(target);
}

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    updateMovement(delta);
    updateRolling(delta);
    updateCamera();

    const status = document.getElementById('status');

    if (status) {
        status.textContent = isRolling
            ? '구르는 중...'
            : grounded
                ? '탐험 중'
                : '공중';
    }

    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
