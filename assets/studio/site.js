'use strict';

// Keep links to sections of the previous single-page website working.
if (document.querySelector('.home-hero')) {
  const destinations = new Map([
    ['#resume', 'resume.html'], ['#background', 'resume.html#background'],
    ['#experience', 'resume.html#experience'],
    ['#projects', 'projects.html'], ['#arts', 'arts.html'],
    ['#contact', 'contacts.html#contact'], ['#contacts', 'contacts.html#contact'],
    ['#works', 'arts.html#works']
  ]);
  const destination = destinations.get(location.hash);
  if (destination) location.replace(destination);
}

function enableViewer(viewer) {
  if (typeof viewer.showModal !== 'function') return;
  const paintings = Array.from(document.querySelectorAll('.work'));
  const image = viewer.querySelector('#viewer-image');
  let current = 0;
  function display(index) {
    current = (index + paintings.length) % paintings.length;
    const painting = paintings[current];
    image.src = painting.querySelector('a').href;
    image.alt = painting.querySelector('img').alt;
    viewer.querySelector('#viewer-title').textContent = painting.querySelector('h3').textContent;
    viewer.querySelector('#viewer-meta').textContent = painting.querySelector('figcaption > span').textContent;
    viewer.querySelector('#position').textContent = (current + 1) + ' of ' + paintings.length;
  }
  paintings.forEach((painting, index) => {
    painting.querySelector('a').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      display(index);
      viewer.showModal();
    });
  });
  viewer.querySelector('[data-action="prev"]').addEventListener('click', () => display(current - 1));
  viewer.querySelector('[data-action="next"]').addEventListener('click', () => display(current + 1));
  viewer.querySelector('[data-action="close"]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
}
const viewer = document.querySelector('#viewer');
if (viewer) enableViewer(viewer);

const form = document.querySelector('form#contact');
if (form) {
  const status = form.querySelector('#form-status');
  const submit = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form)
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      status.textContent = 'Thank you. Your message has been sent.';
    } catch {
      status.textContent = 'Your message could not be sent. Please try again.';
    } finally {
      submit.disabled = false;
    }
  });
}

// A schematic scalar field for the research project, drawn locally.
function drawTemperatureField(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = canvas.width;
  const height = canvas.height;
  const pixels = context.createImageData(width, height);
  const colours = [[25, 53, 65], [40, 82, 92], [76, 125, 125], [146, 174, 151], [224, 213, 147]];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const v = y / height;
      const hot = Math.exp(-((u - .63) ** 2 * 10 + (v - .45 + .22 * Math.sin(u * 5)) ** 2 * 4));
      const value = Math.min(.999, .09 + .86 * hot + .045 * Math.sin(v * 7 + u * 3));
      const band = value * (colours.length - 1);
      const index = Math.floor(band);
      const mix = band - index;
      const contour = Math.max(0, 1 - Math.abs(value * 18 - Math.round(value * 18)) * 18);
      const offset = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const base = colours[index][c] * (1 - mix) + colours[index + 1][c] * mix;
        pixels.data[offset + c] = base + (242 - base) * contour * .52;
      }
      pixels.data[offset + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
}
const field = document.querySelector('.thermal-map');
if (field) drawTemperatureField(field);
