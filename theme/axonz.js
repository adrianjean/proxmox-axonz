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

  Ext.define('Axonz.override.RRDChart', {
    override: 'Proxmox.widget.RRDChart',

    initComponent: function () {
      const c = palette();
      if (c) this.colors = c;
      this.callParent(arguments);
      if (c) this.getSeries().forEach((s, i) => s.setColors([c[i % c.length]]));
    },
  });
})();
