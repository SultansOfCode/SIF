(() => {
  function img2sif(img) {
    const sif = [
      'SIF 1',
      `${img.naturalWidth} ${img.naturalHeight}`
    ];

    const rgba = [];

    for (let i = 0; i < 256; ++i) {
      rgba.push([]);
    }

    const cnv = document.createElement('canvas');

    cnv.width = img.naturalWidth;
    cnv.height = img.naturalHeight;

    const ctx = cnv.getContext('2d');

    ctx.drawImage(img, 0, 0);

    const pixelCount = img.naturalWidth * img.naturalHeight;
    const pixelData = ctx.getImageData(0, 0, cnv.width, cnv.height).data;

    delete cnv;

    for (let pixelIndex = 0; pixelIndex < pixelCount; ++pixelIndex) {
      const pixelDataIndex = pixelIndex * 4;
      const r = pixelData[pixelDataIndex + 0];
      const g = pixelData[pixelDataIndex + 1];
      const b = pixelData[pixelDataIndex + 2];
      const a = pixelData[pixelDataIndex + 3];
      const map = {};

      if (Object.prototype.hasOwnProperty.call(map, r) === false) {
        map[r] = [];
      }

      if (Object.prototype.hasOwnProperty.call(map, g) === false) {
        map[g] = [];
      }

      if (Object.prototype.hasOwnProperty.call(map, b) === false) {
        map[b] = [];
      }

      if (Object.prototype.hasOwnProperty.call(map, a) === false) {
        map[a] = [];
      }

      map[r].push('R');
      map[g].push('G');
      map[b].push('B');
      map[a].push('A');

      for (const key of Object.getOwnPropertyNames(map)) {
        rgba[parseInt(key)].push(`${pixelIndex}:${map[key].join('')}`);
      }
    }

    for (let i = 0; i < 256; ++i) {
      sif.push(rgba[0].join(' '));
    }

    return sif.join('\n');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const img = document.getElementById('test-png');
    const sif = img2sif(img);

    console.log('SIF:');
    console.log(sif);
  });
})();
