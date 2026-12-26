// /js/plushies.js

const PLUSHIE_SVGS = {
    freddy: `
        <svg viewBox="0 0 120 140" class="plush-svg">
            <circle cx="28" cy="35" r="14" fill="#5a4636" stroke="#1c1610" stroke-width="3"/>
            <circle cx="28" cy="35" r="7" fill="#7d6a55"/>
            <circle cx="92" cy="35" r="14" fill="#5a4636" stroke="#1c1610" stroke-width="3"/>
            <circle cx="92" cy="35" r="7" fill="#7d6a55"/>
            <ellipse cx="60" cy="105" rx="30" ry="26" fill="#5a4636" stroke="#1c1610" stroke-width="3"/>
            <ellipse cx="60" cy="107" rx="18" ry="16" fill="#7d6a55"/>
            <ellipse cx="32" cy="122" rx="12" ry="10" fill="#5a4636" stroke="#1c1610" stroke-width="3"/>
            <ellipse cx="88" cy="122" rx="12" ry="10" fill="#5a4636" stroke="#1c1610" stroke-width="3"/>
            <circle cx="60" cy="58" r="34" fill="#5a4636" stroke="#1c1610" stroke-width="3"/>
            <rect x="42" y="18" width="36" height="6" rx="3" fill="#12110f"/>
            <rect x="48" y="4" width="24" height="16" rx="2" fill="#12110f"/>
            <rect x="48" y="13" width="24" height="3" fill="#3a3733"/>
            <ellipse cx="60" cy="68" rx="16" ry="12" fill="#8a735c"/>
            <ellipse cx="60" cy="62" rx="7" ry="4" fill="#12110f"/>
            <circle cx="34" cy="64" r="5" fill="#8f5a4a" opacity="0.7"/>
            <circle cx="86" cy="64" r="5" fill="#8f5a4a" opacity="0.7"/>
            <g class="plush-eye">
                <circle cx="46" cy="50" r="6" fill="#12110f"/>
                <circle cx="44" cy="48" r="2" fill="#d8d2c4"/>
                <circle cx="74" cy="50" r="6" fill="#12110f"/>
                <circle cx="72" cy="48" r="2" fill="#d8d2c4"/>
            </g>
            <polygon points="60,86 48,80 48,92" fill="#12110f"/>
            <polygon points="60,86 72,80 72,92" fill="#12110f"/>
            <circle cx="60" cy="86" r="3" fill="#262320"/>
        </svg>
    `,
    bonnie: `
        <svg viewBox="0 0 120 155" class="plush-svg">
            <rect x="33" y="6" width="16" height="44" rx="8" fill="#4f4a63" stroke="#1b1824" stroke-width="3"/>
            <rect x="37" y="12" width="8" height="30" rx="4" fill="#77708f"/>
            <rect x="71" y="6" width="16" height="44" rx="8" fill="#4f4a63" stroke="#1b1824" stroke-width="3"/>
            <rect x="75" y="12" width="8" height="30" rx="4" fill="#77708f"/>
            <ellipse cx="60" cy="120" rx="30" ry="26" fill="#4f4a63" stroke="#1b1824" stroke-width="3"/>
            <ellipse cx="60" cy="122" rx="18" ry="16" fill="#77708f"/>
            <ellipse cx="32" cy="137" rx="12" ry="10" fill="#4f4a63" stroke="#1b1824" stroke-width="3"/>
            <ellipse cx="88" cy="137" rx="12" ry="10" fill="#4f4a63" stroke="#1b1824" stroke-width="3"/>
            <circle cx="60" cy="73" r="34" fill="#4f4a63" stroke="#1b1824" stroke-width="3"/>
            <ellipse cx="60" cy="83" rx="16" ry="12" fill="#8a8399"/>
            <polygon points="60,75 54,81 66,81" fill="#9a5c4a"/>
            <circle cx="34" cy="79" r="5" fill="#8f5d55" opacity="0.7"/>
            <circle cx="86" cy="79" r="5" fill="#8f5d55" opacity="0.7"/>
            <g class="plush-eye">
                <circle cx="46" cy="65" r="6" fill="#12110f"/>
                <circle cx="44" cy="63" r="2" fill="#d8d2c4"/>
                <circle cx="74" cy="65" r="6" fill="#12110f"/>
                <circle cx="72" cy="63" r="2" fill="#d8d2c4"/>
            </g>
            <polygon points="60,101 46,94 46,108" fill="#7f1d1d"/>
            <polygon points="60,101 74,94 74,108" fill="#7f1d1d"/>
            <circle cx="60" cy="101" r="4" fill="#9a2b2b"/>
        </svg>
    `,
    chica: `
        <svg viewBox="0 0 120 140" class="plush-svg">
            <path d="M55,24 Q50,8 60,14 Q65,6 68,24" fill="#b39a52" stroke="#4a3828" stroke-width="2.5"/>
            <ellipse cx="60" cy="105" rx="30" ry="26" fill="#b39a52" stroke="#4a3828" stroke-width="3"/>
            <ellipse cx="32" cy="124" rx="12" ry="8" fill="#a8612a" stroke="#4a3828" stroke-width="2.5"/>
            <ellipse cx="88" cy="124" rx="12" ry="8" fill="#a8612a" stroke="#4a3828" stroke-width="2.5"/>
            <path d="M38,88 Q60,96 82,88 L78,118 Q60,124 42,118 Z" fill="#cfc8b8" stroke="#8f887a" stroke-width="2"/>
            <text x="60" y="104" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#5c3a5e" text-anchor="middle">LET'S</text>
            <text x="60" y="113" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#8a3a4a" text-anchor="middle">EAT!</text>
            <circle cx="60" cy="58" r="34" fill="#b39a52" stroke="#4a3828" stroke-width="3"/>
            <ellipse cx="60" cy="67" rx="13" ry="8" fill="#a8612a" stroke="#4a3828" stroke-width="2"/>
            <line x1="48" y1="67" x2="72" y2="67" stroke="#4a3828" stroke-width="2"/>
            <circle cx="34" cy="64" r="5" fill="#8f5d55" opacity="0.8"/>
            <circle cx="86" cy="64" r="5" fill="#8f5d55" opacity="0.8"/>
            <g class="plush-eye">
                <circle cx="46" cy="50" r="6" fill="#12110f"/>
                <circle cx="44" cy="48" r="2" fill="#d8d2c4"/>
                <circle cx="74" cy="50" r="6" fill="#12110f"/>
                <circle cx="72" cy="48" r="2" fill="#d8d2c4"/>
            </g>
        </svg>
    `,
    foxy: `
        <svg viewBox="0 0 120 140" class="plush-svg">
            <polygon points="24,42 18,12 46,28" fill="#7d3330" stroke="#261312" stroke-width="3"/>
            <polygon points="27,36 23,19 41,29" fill="#8f5d55"/>
            <polygon points="96,42 102,12 74,28" fill="#7d3330" stroke="#261312" stroke-width="3"/>
            <polygon points="93,36 97,19 79,29" fill="#8f5d55"/>
            <polygon points="55,24 60,10 65,24" fill="#7d3330" stroke="#261312" stroke-width="2"/>
            <ellipse cx="60" cy="105" rx="30" ry="26" fill="#7d3330" stroke="#261312" stroke-width="3"/>
            <ellipse cx="60" cy="107" rx="17" ry="15" fill="#9a7770"/>
            <ellipse cx="32" cy="122" rx="12" ry="10" fill="#7d3330" stroke="#261312" stroke-width="3"/>
            <ellipse cx="88" cy="122" rx="12" ry="10" fill="#7d3330" stroke="#261312" stroke-width="3"/>
            <path d="M22,102 Q10,102 10,90 Q10,82 18,84" fill="none" stroke="#8a8a82" stroke-width="4" stroke-linecap="round"/>
            <circle cx="60" cy="58" r="34" fill="#7d3330" stroke="#261312" stroke-width="3"/>
            <ellipse cx="60" cy="68" rx="16" ry="11" fill="#8f6b6a"/>
            <ellipse cx="60" cy="62" rx="6" ry="4" fill="#12110f"/>
            <g class="plush-eye">
                <circle cx="45" cy="50" r="6" fill="#12110f"/>
                <circle cx="43" cy="48" r="2" fill="#d8d2c4"/>
            </g>
            <line x1="30" y1="36" x2="90" y2="54" stroke="#12110f" stroke-width="3"/>
            <rect x="66" y="42" width="16" height="14" rx="4" fill="#12110f"/>
        </svg>
    `,
    goldenFreddy: `
        <svg viewBox="0 0 120 140" class="plush-svg">
            <circle cx="28" cy="35" r="14" fill="#a8934c" stroke="#3a3018" stroke-width="3"/>
            <circle cx="28" cy="35" r="7" fill="#a07f4a"/>
            <circle cx="92" cy="35" r="14" fill="#a8934c" stroke="#3a3018" stroke-width="3"/>
            <circle cx="92" cy="35" r="7" fill="#a07f4a"/>
            <ellipse cx="60" cy="105" rx="30" ry="26" fill="#a8934c" stroke="#3a3018" stroke-width="3"/>
            <ellipse cx="60" cy="107" rx="18" ry="16" fill="#a07f4a"/>
            <ellipse cx="32" cy="122" rx="12" ry="10" fill="#a8934c" stroke="#3a3018" stroke-width="3"/>
            <ellipse cx="88" cy="122" rx="12" ry="10" fill="#a8934c" stroke="#3a3018" stroke-width="3"/>
            <circle cx="60" cy="58" r="34" fill="#a8934c" stroke="#3a3018" stroke-width="3"/>
            <rect x="42" y="18" width="36" height="6" rx="3" fill="#12110f"/>
            <rect x="48" y="4" width="24" height="16" rx="2" fill="#12110f"/>
            <ellipse cx="60" cy="68" rx="16" ry="12" fill="#a07f4a"/>
            <ellipse cx="60" cy="62" rx="7" ry="4" fill="#12110f"/>
            <g class="plush-eye">
                <circle cx="46" cy="50" r="6.5" fill="#000000"/>
                <circle cx="46" cy="50" r="1.5" fill="#d8d2c4"/>
                <circle cx="74" cy="50" r="6.5" fill="#000000"/>
                <circle cx="74" cy="50" r="1.5" fill="#d8d2c4"/>
            </g>
            <polygon points="60,86 48,80 48,92" fill="#12110f"/>
            <polygon points="60,86 72,80 72,92" fill="#12110f"/>
            <circle cx="60" cy="86" r="3" fill="#262320"/>
        </svg>
    `
};

function renderDeskPlushies(selectedList, containerId = 'desk-plushies') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    selectedList.forEach((name) => {
        if (!PLUSHIE_SVGS[name]) return;

        const plushBtn = document.createElement('div');
        plushBtn.className = 'desk-plushie';
        plushBtn.dataset.character = name;
        plushBtn.title = `Apretar peluche de ${name}`;
        plushBtn.innerHTML = PLUSHIE_SVGS[name];

        plushBtn.addEventListener('click', () => {
            if (typeof soundManager !== 'undefined') {
                soundManager.playPlushSqueak();
            }
            plushBtn.classList.remove('squish');
            void plushBtn.offsetWidth;
            plushBtn.classList.add('squish');
        });

        container.appendChild(plushBtn);
    });
}

// Eye Tracking Cursor Effect: los ojos de los peluches y de los animatrónicos en la puerta siguen al cursor
const EYE_TRACK = [
    { selector: '#desk-plushies .plush-eye', max: 3 },             // ojos de los peluches del escritorio
    { selector: '#hall-l .face-eye, #hall-r .face-eye', max: 4 }   // ojos de los animatrónicos asomados en las puertas
];

document.addEventListener('pointermove', (e) => {
    EYE_TRACK.forEach(({ selector, max }) => {
        document.querySelectorAll(selector).forEach((eye) => {
            const r = eye.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            const dist = Math.hypot(dx, dy);
            const push = Math.min(1, dist / 60) * max;   // zona muerta cerca del ojo: evita temblequeo
            const k = dist ? push / dist : 0;
            eye.setAttribute('transform', `translate(${(dx * k).toFixed(2)} ${(dy * k).toFixed(2)})`);
        });
    });
});