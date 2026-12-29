/**
 * ModoDaltonico - Cliente del botón flotante (CSP compliant).
 *
 * - Lee la configuración del atributo data-config del
 *   <meta id="modo-daltonico-config"> y la expone en window.ModoDaltonicoConfig.
 * - Persiste estado (md_active) y modo (md_mode) en localStorage y sincroniza
 *   pestañas con el evento "storage".
 * - Inserta un SVG con filtros feColorMatrix (daltonización) y solo entonces
 *   activa la clase md-active: si algo falla, la página queda intacta.
 * - Sin manejadores inline: todo con addEventListener.
 */
(function modoDaltonico(window, document) {
	'use strict';

	const STORAGE_ACTIVE = 'md_active';
	const STORAGE_MODE = 'md_mode';
	const SVG_NS = 'http://www.w3.org/2000/svg';
	const MODES = ['protanopia', 'deuteranopia', 'tritanopia'];

	/*
	 * Matrices de daltonización: simulación de Machado et al. (2009, severidad
	 * 1.0) + redistribución del error hacia canales perceptibles. Cada fila
	 * suma 1, por lo que blancos, negros y grises no cambian (legibilidad).
	 */
	const MATRICES = {
		protanopia: '1 0 0 0 0 0.4789 0.4769 0.0442 0 0 0.5973 -0.6887 1.0914 0 0 0 0 0 1 0',
		deuteranopia: '1 0 0 0 0 0.1628 0.725 0.1122 0 0 0.4547 -0.6454 1.1907 0 0 0 0 0 1 0',
		tritanopia: '0.7994 0.1252 0.0755 0 0 0.0751 0.5852 0.3397 0 0 0 0 1 0 0 0 0 0 1 0',
	};

	const DEFAULTS = {
		initialActive: false,
		contrastType: 'protanopia',
		toggleUrl: '',
		tokenName: '',
		token: '',
		activeLabel: 'Colorblind mode: on',
		inactiveLabel: 'Colorblind mode: off',
		strings: {
			name: 'Colorblind Mode',
			activar: 'Enable',
			desactivar: 'Disable',
			indicadorActivo: 'Colorblind mode active',
			selectorModo: 'Colorblind type',
			ayudaBoton: 'Turns colour correction on or off',
			widgetLabel: 'Colorblind mode controls',
			protanopia: 'Protanopia',
			deuteranopia: 'Deuteranopia',
			tritanopia: 'Tritanopia',
		},
	};

	const memoryStore = {};
	const ui = {};
	const state = { active: false, mode: DEFAULTS.contrastType };
	let config = DEFAULTS;
	let svgReady = false;

	/* --- Almacenamiento con respaldo en memoria (p. ej. Safari privado) --- */
	const storage = {
		get(key) {
			try {
				return window.localStorage.getItem(key);
			} catch (e) {
				return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
			}
		},
		set(key, value) {
			memoryStore[key] = value;
			try {
				window.localStorage.setItem(key, value);
			} catch (e) {
				// Sin localStorage: se mantiene solo durante la página actual.
			}
		},
	};

	function isValidMode(mode) {
		return MODES.indexOf(mode) !== -1;
	}

	function readConfig() {
		let parsed = {};
		const meta = document.getElementById('modo-daltonico-config');
		if (meta && meta.getAttribute('data-config')) {
			try {
				parsed = JSON.parse(meta.getAttribute('data-config')) || {};
			} catch (e) {
				parsed = {};
			}
		}
		const merged = Object.assign({}, DEFAULTS, parsed);
		merged.strings = Object.assign({}, DEFAULTS.strings, parsed.strings || {});
		if (!isValidMode(merged.contrastType)) {
			merged.contrastType = DEFAULTS.contrastType;
		}
		window.ModoDaltonicoConfig = merged;
		return merged;
	}

	function loadState() {
		let active = storage.get(STORAGE_ACTIVE);
		if (active === null) {
			active = config.initialActive ? '1' : '0';
			storage.set(STORAGE_ACTIVE, active);
		}
		let mode = storage.get(STORAGE_MODE);
		if (!isValidMode(mode)) {
			mode = config.contrastType;
			storage.set(STORAGE_MODE, mode);
		}
		state.active = active === '1';
		state.mode = mode;
	}

	function ensureSvg() {
		if (svgReady) {
			return true;
		}
		try {
			const svg = document.createElementNS(SVG_NS, 'svg');
			svg.setAttribute('class', 'md-svg');
			svg.setAttribute('aria-hidden', 'true');
			svg.setAttribute('focusable', 'false');
			const defs = document.createElementNS(SVG_NS, 'defs');
			MODES.forEach((mode) => {
				const filter = document.createElementNS(SVG_NS, 'filter');
				filter.setAttribute('id', `md-filter-${mode}`);
				filter.setAttribute('color-interpolation-filters', 'linearRGB');
				const matrix = document.createElementNS(SVG_NS, 'feColorMatrix');
				matrix.setAttribute('type', 'matrix');
				matrix.setAttribute('values', MATRICES[mode]);
				filter.appendChild(matrix);
				defs.appendChild(filter);
			});
			svg.appendChild(defs);
			document.body.appendChild(svg);
			svgReady = true;
		} catch (e) {
			svgReady = false;
		}
		return svgReady;
	}

	function modeLabel(mode) {
		return config.strings[mode] || mode;
	}

	function render() {
		const root = document.documentElement;
		const apply = state.active && svgReady;
		root.classList.toggle('md-active', apply);
		root.setAttribute('data-md-mode', state.mode);

		if (!ui.button) {
			return;
		}
		ui.button.setAttribute('aria-pressed', state.active ? 'true' : 'false');
		ui.buttonText.textContent = state.active ? config.activeLabel : config.inactiveLabel;
		ui.button.title = `${config.strings.ayudaBoton} (${state.active ? config.strings.desactivar : config.strings.activar})`;
		ui.select.value = state.mode;
		ui.badge.hidden = !state.active;
		ui.badge.textContent = `${config.strings.indicadorActivo}: ${modeLabel(state.mode)}`;
	}

	function notifyServer() {
		if (!config.toggleUrl || !config.token || !window.fetch || !window.FormData) {
			return;
		}
		const body = new window.FormData();
		body.append('activo', state.active ? 'on' : 'off');
		body.append(config.tokenName, config.token);
		window.fetch(config.toggleUrl, {
			method: 'POST',
			body,
			credentials: 'same-origin',
			headers: { Accept: 'application/json' },
		})
			.then((response) => response.json())
			.then((data) => {
				if (data && typeof data.token === 'string') {
					config.token = data.token;
				}
			})
			.catch(() => {
				// El estado local ya está guardado; el servidor es opcional.
			});
	}

	function toggleActive() {
		state.active = !state.active;
		storage.set(STORAGE_ACTIVE, state.active ? '1' : '0');
		if (state.active) {
			ensureSvg();
		}
		render();
		notifyServer();
	}

	function setMode(mode) {
		if (!isValidMode(mode)) {
			return;
		}
		state.mode = mode;
		storage.set(STORAGE_MODE, mode);
		render();
	}

	function buildWidget() {
		const widget = document.createElement('div');
		widget.className = 'md-widget';
		widget.setAttribute('role', 'region');
		widget.setAttribute('aria-label', config.strings.widgetLabel);

		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'md-toggle';
		button.id = 'md-toggle';
		const icon = document.createElement('span');
		icon.className = 'md-toggle-icon';
		icon.setAttribute('aria-hidden', 'true');
		const buttonText = document.createElement('span');
		button.appendChild(icon);
		button.appendChild(buttonText);

		const label = document.createElement('label');
		label.className = 'md-select-label';
		label.setAttribute('for', 'md-select');
		label.textContent = config.strings.selectorModo;

		const select = document.createElement('select');
		select.className = 'md-select';
		select.id = 'md-select';
		select.title = config.strings.selectorModo;
		MODES.forEach((mode) => {
			const option = document.createElement('option');
			option.value = mode;
			option.textContent = modeLabel(mode);
			select.appendChild(option);
		});

		const badge = document.createElement('span');
		badge.className = 'md-badge';
		badge.setAttribute('role', 'status');
		badge.setAttribute('aria-live', 'polite');

		widget.appendChild(button);
		widget.appendChild(label);
		widget.appendChild(select);
		widget.appendChild(badge);
		document.body.appendChild(widget);
		document.body.classList.add('md-has-widget');

		button.addEventListener('click', toggleActive);
		select.addEventListener('change', (event) => setMode(event.target.value));

		Object.assign(ui, {
			widget, button, buttonText, select, badge,
		});
	}

	function onStorage(event) {
		if (event.key !== STORAGE_ACTIVE && event.key !== STORAGE_MODE) {
			return;
		}
		loadState();
		if (state.active) {
			ensureSvg();
		}
		render();
	}

	function fallback() {
		const root = document.documentElement;
		root.classList.remove('md-active');
		if (ui.widget && ui.widget.parentNode) {
			ui.widget.parentNode.removeChild(ui.widget);
		}
		if (document.body) {
			document.body.classList.remove('md-has-widget');
		}
	}

	function init() {
		try {
			config = readConfig();
			loadState();
			if (state.active) {
				ensureSvg();
			}
			buildWidget();
			render();
			window.addEventListener('storage', onStorage);
		} catch (e) {
			fallback();
		}
	}

	window.ModoDaltonico = { toggleActive, setMode };

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
}(window, document));
