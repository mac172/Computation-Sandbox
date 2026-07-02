// Type definition for a plot renderer
export type PlotRenderer = (canvas: HTMLCanvasElement, data: any) => void;

// The registry: map of plot type -> render function
export const plotRenderers: Record<string, PlotRenderer> = {
  scatter: (canvas, plot) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { data, xLabel, yLabel } = plot as {
      data: { x: number; y: number }[];
      xLabel: string;
      yLabel: string;
    };
    const width = canvas.width;
    const height = canvas.height;
    const padding = 30;

    ctx.clearRect(0, 0, width, height);
    if (data.length === 0) return;

    const xs = data.map(d => d.x);
    const ys = data.map(d => d.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const xRange = maxX - minX || 1;
    const yRange = maxY - minY || 1;

    const scaleX = (x: number) => padding + ((x - minX) / xRange) * (width - 2 * padding);
    const scaleY = (y: number) => height - padding - ((y - minY) / yRange) * (height - 2 * padding);

    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Dots
    ctx.fillStyle = '#38bdf8';
    for (const point of data) {
      ctx.beginPath();
      ctx.arc(scaleX(point.x), scaleY(point.y), 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.fillText(xLabel, width / 2, height - 4);
    ctx.save();
    ctx.translate(10, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }
  // Add new plot types here, e.g. 'line': (canvas, data) => { ... }
};

