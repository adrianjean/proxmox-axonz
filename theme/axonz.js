// Axonz: accent colour picker, chart series colours, sub-header height.
// Colours live in axonz.css (--ax-accent, --ax-chart-1..5).
(function () {
  // ---------- Accent colour (per browser) ----------
  // Stored in localStorage; applied to <html> before the UI draws, so there's no flash.
  const KEY = 'axonz-accent';
  const CHARTS_KEY = 'axonz-charts'; // 'fixed' = keep the fixed palette
  const PRESETS = [
    ['Indigo', '#4f46e5'],
    ['Proxmox Orange', '#e57000'],
    ['Teal', '#0d9488'],
    ['Slate', '#475569'],
    ['Rose', '#e11d48'],
  ];
  const root = document.documentElement;

  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) {
    try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* private mode */ }
  }
  function validHex(v) { return /^#[0-9a-f]{6}$/i.test(v || ''); }

  // Remaining Crisp tool sprites are blue PNGs: recolour them with an SVG filter that
  // maps the sprite's blue (luminance ~.40) to the accent, lighter/darker shades alike.
  function tintMatrix(hex) {
    const a = [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16) / 255);
    const lum = [0.2126, 0.7152, 0.0722];
    return a.map((c) => {
      const k = (1 - c) / 0.6; // out = 1 - k * (1 - luminance)
      return [k * lum[0], k * lum[1], k * lum[2], 0, 1 - k].join(' ');
    }).join(' ') + ' 0 0 0 1 0';
  }
  function updateSpriteFilter() {
    if (!document.body) return;
    let svg = document.getElementById('ax-filters');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = 'ax-filters';
      svg.setAttribute('style', 'position:absolute;width:0;height:0');
      svg.innerHTML = '<filter id="ax-tint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix"/></filter>';
      document.body.appendChild(svg);
    }
    const accent = getComputedStyle(root).getPropertyValue('--ax-accent').trim();
    if (!validHex(accent)) return;
    svg.querySelector('feColorMatrix').setAttribute('values', tintMatrix(accent));
    root.style.setProperty('--ax-sprite-filter', 'url(#ax-tint)');
  }

  function recolourCharts() {
    if (typeof Ext === 'undefined') return;
    Ext.ComponentQuery.query('proxmoxRRDChart').forEach((ch) => {
      if (ch.axonzColors) { ch.axonzColors(); ch.redraw(); }
    });
  }

  // hex: null = default from axonz.css. fixedCharts: true = fixed palette.
  function applyAccent(hex, fixedCharts) {
    if (validHex(hex)) root.style.setProperty('--ax-accent', hex);
    else root.style.removeProperty('--ax-accent');
    root.classList.toggle('ax-charts-fixed', !!fixedCharts);
    updateSpriteFilter();
    recolourCharts();
  }

  const saved = () => [load(KEY), load(CHARTS_KEY) === 'fixed'];
  applyAccent(...saved());

  // ---------- Style: Classic / Rounded Tiles (v2 alpha, per browser; internally "soft") ----------
  // Soft = html.ax-soft; everything it changes is radius, shadow, gradient, background (axonz.css).
  const STYLE_KEY = 'axonz-style';
  function applyStyle(soft) {
    root.classList.toggle('ax-soft', !!soft);
    if (typeof Ext === 'undefined' || !Ext.ComponentQuery) return;
    recolourCharts();
    // Soft widens the tile padding (CSS): grow fixed-height tiles to match, then re-run layout
    Ext.ComponentQuery.query('panel').forEach((p) => {
      if (!p.axBase) return;
      const extra = tileExtra();
      if (p.axBase.minHeight !== undefined) p.setMinHeight(p.axBase.minHeight + extra);
      if (p.axBase.height !== undefined) p.setHeight(p.axBase.height + extra);
    });
    Ext.ComponentQuery.query('viewport').forEach((v) => v.updateLayout());
  }
  // Extra tile height in Soft: Proxmox pads tiles 5px; Soft pads them --ax-tile-gap (both sides)
  function tileExtra() {
    if (!root.classList.contains('ax-soft')) return 0;
    const gap = parseInt(getComputedStyle(root).getPropertyValue('--ax-tile-gap'), 10) || 5;
    return 2 * (gap - 5);
  }
  applyStyle(load(STYLE_KEY) === 'soft');
  document.addEventListener('DOMContentLoaded', updateSpriteFilter);

  if (typeof Ext === 'undefined') return;

  Ext.define('Axonz.AccentWindow', {
    extend: 'Ext.window.Window',
    title: 'Accent Colour',
    modal: true,
    resizable: false,
    width: 340,
    bodyPadding: 12,
    layout: { type: 'vbox', align: 'stretch' },

    initComponent: function () {
      const me = this;
      const [hex, fixed] = saved();
      me.orig = [hex, fixed];
      me.cur = hex || getComputedStyle(root).getPropertyValue('--ax-accent').trim();
      me.fixed = fixed;

      const swatches = PRESETS.map(([name, c]) =>
        `<div class="ax-swatch" data-hex="${c}" title="${name}" style="background:${c}"></div>`).join('');

      me.items = [
        {
          xtype: 'component',
          itemId: 'swatches',
          html: `<div class="ax-swatches">${swatches}</div>`,
          margin: '0 0 12 0',
        },
        {
          xtype: 'container',
          layout: { type: 'hbox', align: 'middle' },
          margin: '0 0 12 0',
          items: [
            { xtype: 'component', itemId: 'picker', html: '<input type="color" class="ax-colour-input">', margin: '0 8 0 0' },
            {
              xtype: 'textfield', itemId: 'hex', flex: 1, maxLength: 7, enforceMaxLength: true,
              regex: /^#[0-9a-f]{6}$/i, regexText: 'Use #rrggbb',
              listeners: { change: (f, v) => { if (validHex(v)) me.preview(v, true); } },
            },
          ],
        },
        {
          xtype: 'checkbox', itemId: 'follow', boxLabel: 'Charts follow accent', value: !fixed,
          listeners: { change: (f, v) => { me.fixed = !v; me.preview(me.cur); } },
        },
      ];
      me.buttons = [
        { text: 'Reset', handler: () => me.preview(PRESETS[0][1]) },
        '->',
        { text: 'Cancel', handler: () => me.close() },
        {
          text: 'Apply',
          handler: () => {
            const dflt = me.cur.toLowerCase() === PRESETS[0][1];
            save(KEY, dflt ? null : me.cur);
            save(CHARTS_KEY, me.fixed ? 'fixed' : null);
            me.applied = true;
            me.close();
          },
        },
      ];
      me.callParent();

      me.on('afterrender', () => {
        me.down('#swatches').el.on('click', (e, t) => me.preview(t.getAttribute('data-hex')), null, { delegate: '.ax-swatch' });
        me.down('#picker').el.down('input').on('input', (e, t) => me.preview(t.value));
        me.preview(me.cur);
      });
      // Closed without Apply: put the saved colour back
      me.on('close', () => { if (!me.applied) applyAccent(...me.orig); });
    },

    preview: function (hex, fromText) {
      const me = this;
      if (!validHex(hex)) return;
      me.cur = hex.toLowerCase();
      applyAccent(me.cur, me.fixed);
      if (!me.rendered) return;
      if (!fromText) me.down('#hex').setValue(me.cur);
      me.down('#picker').el.down('input').dom.value = me.cur;
      me.down('#swatches').el.select('.ax-swatch').each((s) => {
        s.toggleCls('ax-on', s.getAttribute('data-hex') === me.cur);
      });
    },
  });

  // User menu: "Accent Colour" right after Proxmox's own "Color Theme"
  if (Ext.ClassManager.get('PVE.StdWorkspace')) {
    Ext.define('Axonz.override.StdWorkspace', {
      override: 'PVE.StdWorkspace',
      initComponent: function () {
        this.callParent(arguments);
        const btn = Ext.getCmp('userinfo');
        const menu = btn && btn.getMenu && btn.getMenu();
        if (!menu || !menu.items) return;
        const theme = menu.items.findIndex('iconCls', 'fa fa-paint-brush');
        menu.insert(theme < 0 ? menu.items.length : theme + 1, {
          iconCls: 'fa fa-fw fa-tint',
          text: 'Accent Colour',
          handler: () => Ext.create('Axonz.AccentWindow').show(),
        });
        menu.insert(theme < 0 ? menu.items.length : theme + 2, {
          xtype: 'menucheckitem',
          text: 'Rounded Tiles (alpha)',
          checked: load(STYLE_KEY) === 'soft',
          checkHandler: (item, on) => { save(STYLE_KEY, on ? 'soft' : null); applyStyle(on); },
        });
      },
    });
  }

  // Summary tiles (headed panels in a column layout, fixed height): remember the height,
  // add the Soft padding to it
  Ext.define('Axonz.override.Panel', {
    override: 'Ext.panel.Panel',
    // beforeRender, not initComponent: some tiles (node status) get their column defaults when added
    beforeRender: function () {
      this.callParent(arguments);
      if (this.columnWidth === undefined || this.axBase) return;
      // Fixed height and/or minHeight (node status has both)
      const base = {};
      ['height', 'minHeight'].forEach((k) => { if (typeof this[k] === 'number') base[k] = this[k]; });
      if (!Object.keys(base).length) return;
      this.axBase = base;
      const extra = tileExtra();
      Object.keys(base).forEach((k) => { this[k] = base[k] + extra; });
    },
  });

  // ---------- Sub-header height ----------
  // Sub-header toolbar ("Node 'pve1'" + actions) has a hard-coded height: 36 in
  // PVE.panel.Config, so CSS padding squeezes it instead of growing it.
  // Add --ax-subheader-extra (px, from axonz.css) to that height.
  if (Ext.ClassManager.get('PVE.panel.Config')) {
    Ext.define('Axonz.override.PanelConfig', {
      override: 'PVE.panel.Config',
      initComponent: function () {
        this.callParent(arguments);
        this.addCls('ax-config'); // rounded corners in axonz.css
        const extra = parseInt(getComputedStyle(root)
          .getPropertyValue('--ax-subheader-extra'), 10) || 0;
        const tb = this.down('#toolbar');
        if (tb && extra) tb.height = (tb.height || 36) + extra;
      },
    });
  }

  // ---------- Charts ----------
  // Proxmox's RRD charts use ExtJS's default palette; CSS can't reach canvas-drawn
  // series, so set the chart's colour list from --ax-chart-1..5.
  if (!Ext.ClassManager.get('Proxmox.widget.RRDChart')) return;

  function hexRgb(hex) {
    if (!validHex(hex)) return null;
    return [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16)).join(',');
  }

  function palette() {
    const s = getComputedStyle(root);
    const c = [1, 2, 3, 4, 5]
      .map((i) => s.getPropertyValue('--ax-chart-' + i).trim())
      .filter(Boolean);
    return c.length ? c : null;
  }

  Ext.define('Axonz.override.RRDChart', {
    override: 'Proxmox.widget.RRDChart',

    initComponent: function () {
      const c = palette();
      if (c) this.colors = c;
      this.callParent(arguments);
      this.axonzColors();
      this.axonzFonts();
    },

    axonzColors: function () {
      const c = palette();
      if (!c) return;
      this.colors = c;
      const soft = root.classList.contains('ax-soft');
      this.getSeries().forEach((s, i) => {
        const col = c[i % c.length];
        s.setColors([col]);
        const rgb = hexRgb(col);
        if (soft && rgb) {
          // Soft: solid line, fill fades from the line down to the baseline
          s.setStyle({
            opacity: 1, lineWidth: 1.5, strokeStyle: col,
            fillStyle: {
              type: 'linear', degrees: 90,
              stops: [{ offset: 0, color: `rgba(${rgb},0.04)` }, { offset: 1, color: `rgba(${rgb},0.5)` }],
            },
          });
        } else {
          // Classic: Proxmox's own look (flat fill at .6, darker line)
          s.setStyle({ opacity: 0.6, fillStyle: col, strokeStyle: Ext.util.Color.fromString(col).createDarker(0.2).toString() });
        }
      });
    },

    // Axis labels/titles are drawn on canvas: CSS can't reach them.
    // Font + sizes come from axonz.css (--ax-mono, --ax-chart-label-size, --ax-chart-title-size).
    axonzFonts: function () {
      const me = this;
      const s = getComputedStyle(root);
      const mono = s.getPropertyValue('--ax-mono').trim();
      if (!mono) return;
      const label = s.getPropertyValue('--ax-chart-label-size').trim() || '11px';
      const title = s.getPropertyValue('--ax-chart-title-size').trim() || '12px';
      const axes = me.getAxes();
      for (let i = 0; i < axes.length; i++) { // Ext adds a 'map' key to this array: no .map/.forEach
        axes[i].setLabel({ font: `400 ${label} ${mono}` });
        axes[i].setTitle({ font: `400 ${title} ${mono}` });
      }
      // Canvas text doesn't re-render when a web font arrives: redraw once it has.
      if (document.fonts) {
        document.fonts.load(`${label} ${mono.split(',')[0]}`).then(() => {
          if (!me.destroyed) me.redraw();
        });
      }
    },
  });
})();
