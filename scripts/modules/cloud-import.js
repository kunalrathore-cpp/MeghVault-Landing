/* Interactive 3-step Cloud Import simulator, hero provider quick-jump, and live storage meter. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  const PROVIDERS = {
    'google-drive': {
      name: 'Google Drive',
      icon: 'public/assets/images/google-drive.svg',
      items: [
        { id: 'drive-assets', name: 'Design Assets', meta: 'Folder · 18 files', size: 48 },
        { id: 'drive-roadmap', name: 'Product Roadmap.pdf', meta: 'PDF document', size: 12 },
        { id: 'drive-demo', name: 'Launch Demo.mp4', meta: 'HD video', size: 116 },
      ],
    },
    'google-photos': {
      name: 'Google Photos',
      icon: 'public/assets/images/google-photos.svg',
      items: [
        { id: 'photos-trip', name: 'Summer Trip 2026', meta: 'Album · 64 items', size: 94 },
        { id: 'photos-brand', name: 'Brand Shots', meta: 'Album · 32 items', size: 62 },
        { id: 'photos-reel', name: 'Product Reel.mov', meta: 'Video clip', size: 108 },
      ],
    },
    github: {
      name: 'GitHub',
      icon: 'public/assets/images/github.svg',
      items: [
        { id: 'gh-web', name: 'meghvault-web', meta: 'Repository · main', size: 24 },
        { id: 'gh-tokens', name: 'design-tokens', meta: 'Repository · v2.4', size: 8 },
        { id: 'gh-cli', name: 'cloud-sync-cli', meta: 'Repository · MIT', size: 16 },
      ],
    },
  };

  let demoActive = false;
  let currentStage = 'provider';
  let selectedProvider = 'google-drive';
  let progressTween = null;

  function isDemoActive() {
    return demoActive;
  }

  function init() {
    const canAnimate = () => Boolean(app.dom?.canAnimate());
    app.dom?.reducedMotion.addEventListener('change', (event) => {
      if (event.matches) {
        progressTween?.progress(1);
        progressTween?.kill();
        progressTween = null;
      }
    });
    const storageValueEl = document.querySelector('[data-storage-value]');
    const storageLabelEl = document.querySelector('[data-storage-label]');
    const storageMeterFill = document.querySelector('.storage-meter-fill');

    const importWindow = document.querySelector('.import-window');
    const stepEls = [...document.querySelectorAll('.import-step[data-import-step]')];
    const stepProviderIcon = document.getElementById('step-provider-icon');
    const importHeading = document.querySelector('[data-import-heading]');
    const importSubheading = document.querySelector('[data-import-subheading]');
    const stageEls = new Map(
      [...document.querySelectorAll('.import-stage[data-stage]')].map((el) => [el.dataset.stage, el]),
    );
    const providerRadios = [...document.querySelectorAll('input[name="import-provider"]')];
    const itemListEl = document.querySelector('[data-import-items]');
    const providerBadgeEl = document.querySelector('[data-selected-provider-badge]');
    const selectionSummaryEl = document.querySelector('[data-selection-summary]');
    const startImportBtn = document.querySelector('[data-action="start-import"]');
    const progressLabelEl = document.querySelector('[data-import-progress-label]');
    const progressPercentEl = document.querySelector('[data-import-progress-percent]');
    const progressFillEl = document.querySelector('[data-import-progress-fill]');
    const importedListEl = document.querySelector('[data-imported-list]');

    function updateStorageMeter(usedMiB = 0, active = false) {
      if (!storageValueEl || !storageLabelEl || !storageMeterFill) return;
      demoActive = active;

      if (!active) {
        storageValueEl.textContent = '500 MiB';
        storageLabelEl.textContent = 'Storage';
        if (canAnimate()) {
          window.gsap.to(storageMeterFill, { width: '0%', duration: 0.4, ease: 'power2.out' });
        } else {
          storageMeterFill.style.width = '0%';
        }
        return;
      }

      const freeLeft = Math.max(0, 500 - usedMiB);
      const pct = Math.min(100, Math.round((usedMiB / 500) * 100));
      storageValueEl.textContent = `${freeLeft} MiB`;
      storageLabelEl.textContent = `free (${usedMiB} MiB selected)`;

      if (canAnimate()) {
        window.gsap.to(storageMeterFill, { width: `${pct}%`, duration: 0.45, ease: 'power2.out' });
      } else {
        storageMeterFill.style.width = `${pct}%`;
      }
    }

    function setActiveStep(stepNumber) {
      stepEls.forEach((stepEl) => {
        const num = Number(stepEl.dataset.importStep);
        stepEl.classList.toggle('is-active', num === stepNumber);
        stepEl.classList.toggle('is-done', num < stepNumber);
        stepEl.dataset.clickable = num < stepNumber ? 'true' : 'false';
      });
    }

    function syncStepProviderIcon(providerKey, animate = true) {
      const provider = PROVIDERS[providerKey];
      if (!provider || !stepProviderIcon) return;
      stepProviderIcon.src = provider.icon;
      if (animate && canAnimate()) {
        window.gsap.fromTo(
          stepProviderIcon,
          { scale: 0.72, rotation: -8 },
          { scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(2)' },
        );
      }
    }

    function getCheckedImportItems() {
      const provider = PROVIDERS[selectedProvider];
      if (!provider || !itemListEl) return [];
      const checkedIds = new Set(
        [...itemListEl.querySelectorAll('input[type="checkbox"]:checked')].map((input) => input.value),
      );
      return provider.items.filter((item) => checkedIds.has(item.id));
    }

    function updatePickSummary() {
      const picked = getCheckedImportItems();
      const totalMiB = picked.reduce((sum, item) => sum + item.size, 0);
      if (selectionSummaryEl) {
        selectionSummaryEl.textContent = `${picked.length} selected · ${totalMiB} MiB`;
      }
      if (startImportBtn) startImportBtn.disabled = picked.length === 0;
      updateStorageMeter(totalMiB, true);
    }

    function renderPickStage() {
      const provider = PROVIDERS[selectedProvider];
      if (!provider || !itemListEl) return;

      if (providerBadgeEl) {
        providerBadgeEl.replaceChildren();
        const img = document.createElement('img');
        img.src = provider.icon;
        img.alt = '';
        img.width = 20;
        img.height = 20;
        const label = document.createElement('span');
        label.textContent = provider.name;
        providerBadgeEl.append(img, label);
      }

      itemListEl.replaceChildren();
      provider.items.forEach((item) => {
        const row = document.createElement('label');
        row.className = 'import-item';

        const checkbox = document.createElement('input');
        checkbox.className = 'preview-check';
        checkbox.type = 'checkbox';
        checkbox.value = item.id;
        checkbox.checked = true;
        checkbox.addEventListener('change', () => {
          updatePickSummary();
          if (canAnimate()) {
            window.gsap.fromTo(row, { scale: 0.985 }, { scale: 1, duration: 0.25, ease: 'back.out(2)' });
          }
        });

        const info = document.createElement('span');
        info.className = 'import-item-info';
        const title = document.createElement('strong');
        title.textContent = item.name;
        const meta = document.createElement('span');
        meta.textContent = item.meta;
        info.append(title, meta);

        const size = document.createElement('span');
        size.className = 'import-item-size';
        size.textContent = `${item.size} MiB`;

        row.append(checkbox, info, size);
        itemListEl.append(row);
      });

      updatePickSummary();
    }

    function switchStage(nextStage) {
      if (!importWindow) return;
      progressTween?.kill();
      progressTween = null;

      const prevEl = stageEls.get(currentStage);
      const nextEl = stageEls.get(nextStage);
      if (!nextEl) return;
      currentStage = nextStage;

      if (nextStage === 'provider') {
        setActiveStep(1);
        if (importHeading) importHeading.textContent = 'Import from cloud';
        if (importSubheading) importSubheading.textContent = 'Bring your files into MeghVault from a connected provider.';
        updateStorageMeter(0, false);
      } else if (nextStage === 'pick') {
        setActiveStep(2);
        renderPickStage();
        if (importHeading) importHeading.textContent = 'Pick what to import';
        if (importSubheading) importSubheading.textContent = `Choose items from ${PROVIDERS[selectedProvider].name} to copy into MeghVault.`;
      } else if (nextStage === 'done') {
        setActiveStep(3);
        if (importHeading) importHeading.textContent = 'Access in MeghVault';
        if (importSubheading) importSubheading.textContent = 'Your selected files are being organized in your personal cloud.';
      }

      const revealNext = () => {
        if (prevEl && prevEl !== nextEl) prevEl.hidden = true;
        nextEl.hidden = false;

        if (canAnimate()) {
          window.gsap.fromTo(
            nextEl,
            { autoAlpha: 0, y: 12 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.34,
              ease: 'power2.out',
              clearProps: 'transform,opacity,visibility',
              onComplete: () => window.ScrollTrigger?.refresh(),
            },
          );
        } else {
          window.ScrollTrigger?.refresh();
        }
      };

      if (prevEl && prevEl !== nextEl && canAnimate()) {
        window.gsap.to(prevEl, {
          autoAlpha: 0,
          y: -8,
          duration: 0.18,
          ease: 'power2.in',
          clearProps: 'transform,opacity,visibility',
          onComplete: revealNext,
        });
      } else {
        revealNext();
      }
    }

    function runSimulatedImport() {
      const picked = getCheckedImportItems();
      if (!picked.length) return;
      const totalMiB = picked.reduce((sum, item) => sum + item.size, 0);
      updateStorageMeter(totalMiB, true);

      if (importedListEl) {
        importedListEl.replaceChildren();
        picked.forEach((item) => {
          const li = document.createElement('li');
          li.className = 'import-done-chip';
          const name = document.createElement('span');
          name.textContent = item.name;
          const status = document.createElement('span');
          status.textContent = `Ready · ${item.size} MiB`;
          li.append(name, status);
          importedListEl.append(li);
        });
      }

      if (progressLabelEl) progressLabelEl.textContent = `Importing from ${PROVIDERS[selectedProvider].name}…`;
      if (progressPercentEl) progressPercentEl.textContent = '0%';
      if (progressFillEl) progressFillEl.style.width = '0%';

      switchStage('done');

      const finishImport = () => {
        if (progressLabelEl) progressLabelEl.textContent = 'Imported into MeghVault';
        if (progressPercentEl) progressPercentEl.textContent = '100%';
        if (progressFillEl) progressFillEl.style.width = '100%';
        if (importSubheading) {
          importSubheading.textContent = `${picked.length} item${picked.length === 1 ? '' : 's'} organized and ready in your drive.`;
        }
        if (importedListEl && canAnimate()) {
          window.gsap.fromTo(
            importedListEl.children,
            { autoAlpha: 0, y: 8 },
            { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.07, ease: 'power2.out', clearProps: 'transform,opacity,visibility' },
          );
        }
      };

      if (canAnimate()) {
        const state = { pct: 0 };
        progressTween = window.gsap.to(state, {
          pct: 100,
          duration: 1.05,
          delay: 0.15,
          ease: 'power2.inOut',
          onUpdate: () => {
            const rounded = Math.round(state.pct);
            if (progressPercentEl) progressPercentEl.textContent = `${rounded}%`;
            if (progressFillEl) progressFillEl.style.width = `${state.pct.toFixed(1)}%`;
          },
          onComplete: finishImport,
        });
      } else {
        finishImport();
      }
    }

    providerRadios.forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        selectedProvider = radio.value;
        syncStepProviderIcon(selectedProvider, true);
        const row = radio.closest('.import-provider');
        if (row && canAnimate()) {
          window.gsap.fromTo(row, { scale: 0.985 }, { scale: 1, duration: 0.28, ease: 'back.out(2)' });
        }
      });
    });

    document.querySelector('[data-action="to-pick"]')?.addEventListener('click', () => switchStage('pick'));
    document.querySelector('[data-action="to-provider"]')?.addEventListener('click', () => switchStage('provider'));
    startImportBtn?.addEventListener('click', runSimulatedImport);
    document.querySelector('[data-action="reset-import"]')?.addEventListener('click', () => switchStage('provider'));
    document.querySelector('.import-preview-close')?.addEventListener('click', (event) => {
      if (canAnimate()) {
        window.gsap.fromTo(event.currentTarget, { rotation: 0 }, { rotation: 90, duration: 0.3, ease: 'power2.out', clearProps: 'transform' });
      }
      switchStage('provider');
    });

    stepEls.forEach((stepEl) => {
      stepEl.addEventListener('click', () => {
        const num = Number(stepEl.dataset.importStep);
        if (num === 1 && currentStage !== 'provider') switchStage('provider');
        if (num === 2 && currentStage === 'done') switchStage('pick');
      });
    });

    document.querySelectorAll('[data-provider-jump]').forEach((button) => {
      button.addEventListener('click', () => {
        const targetProvider = button.dataset.providerJump;
        const howItWorks = document.getElementById('how-it-works');
        const radio = providerRadios.find((input) => input.value === targetProvider);

        if (radio) {
          radio.checked = true;
          selectedProvider = targetProvider;
          syncStepProviderIcon(selectedProvider, true);
        }
        if (currentStage !== 'provider') switchStage('provider');

        app.scroll?.scrollToSection(howItWorks);

        const row = radio?.closest('.import-provider');
        if (row && canAnimate()) {
          window.gsap.fromTo(
            row,
            { backgroundColor: 'rgba(7, 84, 255, 0.12)', scale: 0.985 },
            { backgroundColor: 'rgba(7, 84, 255, 0)', scale: 1, duration: 0.9, delay: 0.45, ease: 'power2.out', clearProps: 'backgroundColor,transform' },
          );
        }
      });
    });
  }

  app.cloudImport = {
    init,
    isDemoActive,
  };
})();
