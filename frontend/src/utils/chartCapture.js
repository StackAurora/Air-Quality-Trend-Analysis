// Utility to convert an SVG element to a Base64 PNG using an offscreen canvas
function svgElementToPngBase64(svgElement, { backgroundColor = 'transparent', pixelRatio = 2 } = {}) {
  if (!svgElement) return undefined;

  try {
    const xml = new XMLSerializer().serializeToString(svgElement);
    const svg64 = window.btoa(unescape(encodeURIComponent(xml)));
    const imageSrc = `data:image/svg+xml;base64,${svg64}`;

    // Create an offscreen canvas to draw the SVG as PNG
    const bbox = svgElement.getBBox?.();
    // Try multiple methods to get dimensions
    let width = bbox?.width || svgElement.clientWidth || svgElement.getAttribute('width') || svgElement.getBoundingClientRect().width || 800;
    let height = bbox?.height || svgElement.clientHeight || svgElement.getAttribute('height') || svgElement.getBoundingClientRect().height || 400;
    
    // Ensure we have valid dimensions
    width = Math.max(1, Math.ceil(Number(width) || 800));
    height = Math.max(1, Math.ceil(Number(height) || 400));
    
    console.log(`📐 SVG dimensions: ${width}x${height}`);

    const canvas = document.createElement('canvas');
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    if (backgroundColor && backgroundColor !== 'transparent') {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const dataUrl = canvas.toDataURL('image/png');
          resolve(dataUrl.replace(/^data:image\/png;base64,/, ''));
        } catch {
          resolve(undefined);
        }
      };
      img.onerror = () => resolve(undefined);
      img.src = imageSrc;
    });
  } catch {
    return undefined;
  }
}

// Try to capture a chart instance/ref to a Base64 PNG depending on library
// - Chart.js: ref.current?.toBase64Image()
// - ECharts: instance.getDataURL({ type: 'png' })
// - Recharts (SVG): query SVG inside container/ref and rasterize
export async function captureChartAsBase64(chartRefOrInstance) {
  if (!chartRefOrInstance) return undefined;

