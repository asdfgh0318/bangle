/**
 * Bangle RC Web Configurator
 *
 * Uses Web Bluetooth to configure the ESP32 robot
 */

const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
const CHAR_CONFIG_UUID = '0000ffe3-0000-1000-8000-00805f9b34fb';

let device = null;
let configChar = null;

// Default config
const defaults = {
    bpmMode: 1,
    ledMode: 0,
    sensitivity: 80,
    deadzone: 10,
    baselineBpm: 75,
    maxBoost: 20,
    ledBrightness: 128,
    invertX: false,
    invertY: false
};

// Current config
let config = { ...defaults };

// DOM elements
const connectBtn = document.getElementById('connect-btn');
const saveBtn = document.getElementById('save-btn');
const resetBtn = document.getElementById('reset-btn');
const statusEl = document.getElementById('status');
const configSection = document.getElementById('config-section');
const previewSection = document.getElementById('preview');

// Sliders with value display
const sliders = ['sensitivity', 'deadzone', 'maxBoost', 'ledBrightness'];

/**
 * Initialize
 */
function init() {
    connectBtn.addEventListener('click', connect);
    saveBtn.addEventListener('click', saveConfig);
    resetBtn.addEventListener('click', resetConfig);

    // Setup slider value displays
    sliders.forEach(id => {
        const slider = document.getElementById(id);
        const valEl = document.getElementById(id + '-val');

        slider.addEventListener('input', () => {
            let val = slider.value;
            if (id === 'ledBrightness') {
                val = Math.round(val / 255 * 100);
            }
            valEl.textContent = val + '%';
            config[id] = parseInt(slider.value);
        });
    });

    // Setup other inputs
    document.getElementById('bpmMode').addEventListener('change', e => {
        config.bpmMode = parseInt(e.target.value);
    });

    document.getElementById('ledMode').addEventListener('change', e => {
        config.ledMode = parseInt(e.target.value);
    });

    document.getElementById('baselineBpm').addEventListener('change', e => {
        config.baselineBpm = parseInt(e.target.value);
    });

    document.getElementById('invertX').addEventListener('change', e => {
        config.invertX = e.target.checked;
    });

    document.getElementById('invertY').addEventListener('change', e => {
        config.invertY = e.target.checked;
    });
}

/**
 * Connect to robot via Web Bluetooth
 */
async function connect() {
    try {
        statusEl.textContent = 'Searching...';
        statusEl.className = 'status';

        device = await navigator.bluetooth.requestDevice({
            filters: [{ namePrefix: 'BangleRC' }],
            optionalServices: [SERVICE_UUID]
        });

        statusEl.textContent = 'Connecting...';

        const server = await device.gatt.connect();
        const service = await server.getPrimaryService(SERVICE_UUID);
        configChar = await service.getCharacteristic(CHAR_CONFIG_UUID);

        // Read current config
        await readConfig();

        statusEl.textContent = 'Connected to ' + device.name;
        statusEl.className = 'status connected';

        // Show config sections
        configSection.classList.remove('hidden');
        previewSection.classList.remove('hidden');
        connectBtn.textContent = 'Reconnect';

        // Handle disconnect
        device.addEventListener('gattserverdisconnected', () => {
            statusEl.textContent = 'Disconnected';
            statusEl.className = 'status error';
            configChar = null;
        });

    } catch (err) {
        console.error('Connect error:', err);
        statusEl.textContent = 'Failed: ' + err.message;
        statusEl.className = 'status error';
    }
}

/**
 * Read config from robot
 */
async function readConfig() {
    if (!configChar) return;

    try {
        const value = await configChar.readValue();
        const data = new Uint8Array(value.buffer);

        if (data.length >= 9) {
            config.bpmMode = data[0];
            config.ledMode = data[1];
            config.sensitivity = data[2];
            config.deadzone = data[3];
            config.baselineBpm = data[4];
            config.maxBoost = data[5];
            config.ledBrightness = data[6];
            config.invertX = data[7] === 1;
            config.invertY = data[8] === 1;

            updateUI();
        }
    } catch (err) {
        console.error('Read error:', err);
    }
}

/**
 * Save config to robot
 */
async function saveConfig() {
    if (!configChar) {
        alert('Not connected to robot');
        return;
    }

    try {
        const data = new Uint8Array([
            config.bpmMode,
            config.ledMode,
            config.sensitivity,
            config.deadzone,
            config.baselineBpm,
            config.maxBoost,
            config.ledBrightness,
            config.invertX ? 1 : 0,
            config.invertY ? 1 : 0
        ]);

        await configChar.writeValue(data);

        saveBtn.textContent = 'Saved!';
        setTimeout(() => {
            saveBtn.textContent = 'Save to Robot';
        }, 2000);

    } catch (err) {
        console.error('Save error:', err);
        alert('Failed to save: ' + err.message);
    }
}

/**
 * Reset to defaults
 */
function resetConfig() {
    config = { ...defaults };
    updateUI();
}

/**
 * Update UI from config
 */
function updateUI() {
    document.getElementById('bpmMode').value = config.bpmMode;
    document.getElementById('ledMode').value = config.ledMode;
    document.getElementById('sensitivity').value = config.sensitivity;
    document.getElementById('deadzone').value = config.deadzone;
    document.getElementById('baselineBpm').value = config.baselineBpm;
    document.getElementById('maxBoost').value = config.maxBoost;
    document.getElementById('ledBrightness').value = config.ledBrightness;
    document.getElementById('invertX').checked = config.invertX;
    document.getElementById('invertY').checked = config.invertY;

    // Update value displays
    document.getElementById('sensitivity-val').textContent = config.sensitivity + '%';
    document.getElementById('deadzone-val').textContent = config.deadzone + '%';
    document.getElementById('maxBoost-val').textContent = config.maxBoost + '%';
    document.getElementById('ledBrightness-val').textContent =
        Math.round(config.ledBrightness / 255 * 100) + '%';
}

// Initialize on load
init();
