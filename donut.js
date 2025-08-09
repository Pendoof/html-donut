const gridSize = 100;

let container = document.getElementById("container");

container.style.display = "grid";
container.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
container.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;

// Initialize the grid with cells
for (let i = 1; i <= gridSize ** 2; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");

    const ball = document.createElement("div");
    ball.classList.add("ball");
    ball.id = `${i}`;
    ball.style.background = "#000";
    ball.style.setProperty("--ball-size", `${0}%`);

    cell.appendChild(ball);
    container.appendChild(cell);
}

const theta_step = 0.03;
const phi_step = 0.02;

const R1 = 1;
const R2 = 2;
const K2 = 5;

const K1 = (container.clientWidth * K2 * 5) / (gridSize * (R1 + R2));

function renderFrame(A, B) {
    let cosA = Math.cos(A),
        sinA = Math.sin(A);
    let cosB = Math.cos(B),
        sinB = Math.sin(B);

    let zBuffer = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));
    let output = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));

    for (let theta = 0; theta < 2 * Math.PI; theta += theta_step) {
        let costheta = Math.cos(theta),
            sintheta = Math.sin(theta);

        for (let phi = 0; phi < 2 * Math.PI; phi += phi_step) {
            let cosphi = Math.cos(phi),
                sinphi = Math.sin(phi);

            let circlex = R2 + R1 * costheta;
            let circley = R1 * sintheta;

            let x =
                circlex * (cosB * cosphi + sinA * sinB * sinphi) - circley * cosA * sinB;
            let y =
                circlex * (sinB * cosphi - sinA * cosB * sinphi) + circley * cosA * cosB;
            let z = K2 + cosA * circlex * sinphi + circley * sinA;
            let ooz = 1 / z;

            let xp = Math.floor(gridSize / 2 + K1 * ooz * x);
            let yp = Math.floor(gridSize / 2 - K1 * ooz * y);

            let L =
                cosphi * costheta * sinB -
                cosA * costheta * sinphi -
                sinA * sintheta +
                cosB * (cosA * sintheta - costheta * sinA * sinphi);

            if (
                xp >= 0 &&
                xp < gridSize &&
                yp >= 0 &&
                yp < gridSize &&
                ooz > zBuffer[xp][yp]
            ) {
                zBuffer[xp][yp] = ooz;
                let luminance_index = Math.floor((L + 1) * 50);
                luminance_index = Math.max(10, Math.min(100, luminance_index));
                output[xp][yp] = luminance_index;
            }
        }
    }

    for (let ball of document.querySelectorAll(".ball")) {
        let id = Number(ball.id) - 1;
        let x = id % gridSize;
        let y = Math.floor(id / gridSize);
        ball.style.setProperty("--ball-size", `${output[x][y]}%`);
    }
}

let A = 0;
let B = 0;

function animate() {
    renderFrame(A, B);
    A += theta_step;
    B += phi_step;
    requestAnimationFrame(animate);
}

animate();
