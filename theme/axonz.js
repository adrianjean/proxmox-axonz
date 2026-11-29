// Axonz: chart series colours. Colours live in axonz.css (--ax-chart-1..5).
// Proxmox's RRD charts use ExtJS's default palette (olive/blue); CSS can't reach
// canvas-drawn series, so set the chart's colour list before it builds its series.
(function () {
  if (typeof Ext === 'undefined' || !Ext.ClassManager.get('Proxmox.widget.RRDChart')) return;

  function palette() {
    const s = getComputedStyle(document.documentElement);
    const c = [1, 2, 3, 4, 5]
      .map((i) => s.getPropertyValue('--ax-chart-' + i).trim())
      .filter(Boolean);
    return c.length ? c : null;
  }

  // Sub-header toolbar ("Node 'pve1'" + actions) has a hard-coded height: 36 in
  // PVE.panel.Config, so CSS padding squeezes it instead of growing it.
  // Add --ax-subheader-extra (px, from axonz.css) to that height.
  if (Ext.ClassManager.get('PVE.panel.Config')) {
    Ext.define('Axonz.override.PanelConfig', {
      override: 'PVE.panel.Config',
      initComponent: function () {
        this.callParent(arguments);
        const extra = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--ax-subheader-extra'), 10) || 0;
        const tb = this.down('#toolbar');
        if (tb && extra) tb.height = (tb.height || 36) + extra;
      },
    });
  }

  Ext.define('Axonz.override.RRDChart', {
    override: 'Proxmox.widget.RRDChart',

    initComponent: function () {
      const c = palette();
      if (c) this.colors = c;
      this.callParent(arguments);
      if (c) this.getSeries().forEach((s, i) => s.setColors([c[i % c.length]]));
      this.axonzFonts();
    },

    // Axis labels/titles are drawn on canvas: CSS can't reach them.
    // Font + sizes come from axonz.css (--ax-mono, --ax-chart-label-size, --ax-chart-title-size).
    axonzFonts: function () {
      const me = this;
      const s = getComputedStyle(document.documentElement);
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
