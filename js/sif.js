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

      for (const key of [r, g, b, a]) {
        if (Object.prototype.hasOwnProperty.call(map, key) === true) {
          continue;
        }

        map[key] = [];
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
      sif.push(rgba[i].join(' '));
    }

    return sif.join('\n');
  }

  function v1_sif2img(lines) {
    const sizes = lines.shift().split(' ').map(token => parseInt(token));

    if (sizes.length !== 2) {
      throw 'Invalid image size: wrong format';
    }

    const [width, height] = sizes;

    if (width <= 0 || isNaN(width) === true || Number.isFinite(width) === false) {
      throw 'Invalid image size: invalid width';
    }

    if (height <= 0 || isNaN(height) === true || Number.isFinite(height) === false) {
      throw 'Invalid image size: invalid height' + sizes;
    }

    const cnv = document.createElement('canvas');

    cnv.width = width;
    cnv.height = height;

    const pixelCount = width * height;

    const ctx = cnv.getContext('2d');
    const imageData = ctx.getImageData(0, 0, width, height);
    const pixelData = imageData.data;

    for (let i = 0; i < 256; ++i) {
      const indexesData = lines[i].split(' ');

      for (const indexData of indexesData) {
        const tokens = indexData.split(':');

        if (tokens.length !== 2) {
          throw `Invalid pixel data for value "${i}": wrong format`;
        }

        const pixelIndex = parseInt(tokens[0]);

        if (pixelIndex < 0 || isNaN(pixelIndex) === true || Number.isFinite(pixelIndex) === false || pixelIndex >= pixelCount) {
          throw `Invalid pixel data for value "${i}": invalid pixel index`;
        }

        const components = tokens[1];

        if (['R', 'G', 'B', 'A', 'RG', 'RB', 'RA', 'GB', 'GA', 'BA', 'RGB', 'RGA', 'RBA', 'GBA', 'RGBA'].includes(components) === false) {
          throw `Invalid pixel data for value "${i}": invalid pixel components`;
        }

        const pixelDataIndex = pixelIndex * 4;

        for (const component of components) {
          switch (component) {
            case 'R':
              pixelData[pixelDataIndex + 0] = i;
              break;
            case 'G':
              pixelData[pixelDataIndex + 1] = i;
              break;
            case 'B':
              pixelData[pixelDataIndex + 2] = i;
              break;
            case 'A':
              pixelData[pixelDataIndex + 3] = i;
              break;
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    const img = new Image();

    img.src = cnv.toDataURL('image/png');

    return img;
  }

  function sif2img(sif) {
    const lines = sif.split('\n').map(line => line.trim()).filter(line => line.length === 0 || line[0] !== ';');

    if ([258, 259].includes(lines.length) === false) {
      throw 'Invalid file: invalid number of lines';
    }

    if (lines.length === 259 && lines[258].length > 0) {
      throw 'Invalid file: line 259 is not empty';
    }

    const header = lines.shift().split(' ');

    if (header.length !== 2) {
      throw 'Invalid header: wrong format';
    }

    const magic = header[0];
    const version = parseInt(header[1]);

    if (magic !== 'SIF') {
      throw 'Invalid header: wrong magic';
    }

    if ([1].includes(version) === false) {
      throw 'Invalid header: unknown version';
    }

    switch (version) {
      case 1:
        return v1_sif2img(lines);
      default:
        throw 'Unreachable: unknown version';
    }
  }

  function download2file(data, mime, filename) {
    const blob = new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = filename;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  function convertTestImage() {
    const img = document.getElementById('test-image');
    const sif = img2sif(img);

    download2file(sif, 'text/plain', 'test.sif');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const elements = document.querySelectorAll('sif');

    const finalize = (element, image) => {
      const parentElement = element.parentElement;

      if (parentElement === null) {
        return;
      }

      parentElement.insertBefore(image, element);

      parentElement.removeChild(element);
    }

    for (const element of elements) {
      const src = element.getAttribute('src');

      if (typeof src !== 'string' || src.length === 0) {
        continue;
      }

      fetch(src)
        .then(response => response.text())
        .then(sif => {
          const img = sif2img(sif);

          img.onload = () => {
            finalize(element, img);
          };
        })
        .catch(error => {
          console.error(`Error procesessing SIF file "${src}": ${error}`);

          finalize(element, new Image());
        });
    }
  });
})();
