/* =========================================================================
 * Exam Annominator — main.js
 * Bootstrap: scaling responsive del "cabinato", gestione upload file,
 * pulsanti delle schermate. Collega la UI al motore di gioco.
 * ========================================================================= */
(function () {
  const EA = window.EA;
  const canvas = document.getElementById('game');
  const stage = document.getElementById('stage');
  const game = new EA.Game(canvas);
  EA.game = game; // riferimento utile per debug/console

  let lastFile = null;

  /* -------- Scaling responsive mantenendo 16:9 -------- */
  function fitStage() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.position = 'absolute';
    stage.style.left = '50%';
    stage.style.top = '50%';
    stage.style.transformOrigin = 'center center';
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  /* -------- Upload file -------- */
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const loading = document.getElementById('loading');
  const loadError = document.getElementById('load-error');

  async function handleFile(file) {
    if (!file) return;
    lastFile = file;
    EA.audio.resume();
    loadError.classList.add('hidden');
    loading.classList.remove('hidden');
    try {
      const level = await EA.loadFile(file);
      game.start(level);
    } catch (err) {
      console.error(err);
      loadError.textContent = 'Errore nel caricamento: ' + (err.message || err);
      loadError.classList.remove('hidden');
    } finally {
      loading.classList.add('hidden');
    }
  }

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

  ['dragenter', 'dragover'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('bg-[#00f6ff]/10');
    }),
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('bg-[#00f6ff]/10');
    }),
  );
  dropzone.addEventListener('drop', (e) => {
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFile(f);
  });

  // Drop anche sull'intera finestra
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (game.state !== 'play' && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  /* -------- Pulsanti schermate -------- */
  document.getElementById('next-file').addEventListener('click', () => {
    game.dom.winScreen.classList.add('hidden');
    game.dom.winScreen.classList.remove('flex');
    game.dom.startScreen.classList.remove('hidden');
    game.state = 'menu';
  });

  document.getElementById('retry').addEventListener('click', () => {
    game.dom.loseScreen.classList.add('hidden');
    game.dom.loseScreen.classList.remove('flex');
    if (lastFile) handleFile(lastFile); // ricarica fresco lo stesso file
    else game.dom.startScreen.classList.remove('hidden');
  });

  /* -------- Click sugli slot arma dell'HUD -------- */
  game.dom.slots.forEach((slot) =>
    slot.addEventListener('click', () => game.setWeapon(+slot.dataset.weapon)),
  );

  // Cursore da mira sul canvas
  canvas.style.cursor = 'crosshair';
})();
