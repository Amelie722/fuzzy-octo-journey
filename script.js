// ===== 교육자료 수집 시스템 =====

(function () {
  'use strict';

  // --- Storage ---
  const STORAGE_KEY = 'edu_materials';

  function loadMaterials() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveMaterials(materials) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
  }

  // --- DOM References ---
  const form = document.getElementById('materialForm');
  const titleInput = document.getElementById('title');
  const categorySelect = document.getElementById('category');
  const contentInput = document.getElementById('content');
  const youtubeUrlInput = document.getElementById('youtubeUrl');
  const loadYoutubeBtn = document.getElementById('loadYoutubeBtn');
  const youtubePreview = document.getElementById('youtubePreview');
  const youtubeThumbnail = document.getElementById('youtubeThumbnail');
  const youtubeTitle = document.getElementById('youtubeTitle');
  const youtubeAuthor = document.getElementById('youtubeAuthor');
  const youtubeSummaryGroup = document.getElementById('youtubeSummaryGroup');
  const youtubeSummary = document.getElementById('youtubeSummary');
  const summaryCounter = document.getElementById('summaryCounter');
  const cancelBtn = document.getElementById('cancelBtn');
  const filterCategory = document.getElementById('filterCategory');
  const totalCount = document.getElementById('totalCount');
  const materialList = document.getElementById('materialList');
  const emptyMessage = document.getElementById('emptyMessage');

  // Modal
  const viewModal = document.getElementById('viewModal');
  const closeModal = document.getElementById('closeModal');
  const viewTitle = document.getElementById('viewTitle');
  const viewCategory = document.getElementById('viewCategory');
  const viewContent = document.getElementById('viewContent');
  const viewYoutubeSection = document.getElementById('viewYoutubeSection');
  const viewYoutubeLink = document.getElementById('viewYoutubeLink');
  const viewYoutubeThumbnail = document.getElementById('viewYoutubeThumbnail');
  const viewYoutubeVideoTitle = document.getElementById('viewYoutubeVideoTitle');
  const viewYoutubeSummary = document.getElementById('viewYoutubeSummary');
  const viewDate = document.getElementById('viewDate');
  const viewMode = document.getElementById('viewMode');
  const editMode = document.getElementById('editMode');
  const editBtn = document.getElementById('editBtn');
  const saveEditBtn = document.getElementById('saveEditBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const deleteBtn = document.getElementById('deleteBtn');
  const editTitle = document.getElementById('editTitle');
  const editCategory = document.getElementById('editCategory');
  const editContent = document.getElementById('editContent');
  const editYoutubeSummaryGroup = document.getElementById('editYoutubeSummaryGroup');
  const editYoutubeSummary = document.getElementById('editYoutubeSummary');
  const editSummaryCounter = document.getElementById('editSummaryCounter');

  let currentMaterialId = null;
  let currentYoutubeData = null;

  // --- Toast ---
  function showToast(message, type) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'info');
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-out');
      setTimeout(function () { toast.remove(); }, 300);
    }, 2500);
  }

  // --- YouTube helpers ---
  function extractYoutubeId(url) {
    if (!url) return null;
    var match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  function getYoutubeThumbnail(videoId) {
    return 'https://img.youtube.com/vi/' + videoId + '/mqdefault.jpg';
  }

  // --- Render Material List ---
  function renderMaterials() {
    var materials = loadMaterials();
    var filter = filterCategory.value;

    var filtered = filter === '전체'
      ? materials
      : materials.filter(function (m) { return m.category === filter; });

    totalCount.textContent = '총 ' + filtered.length + '개의 자료';

    if (filtered.length === 0) {
      materialList.innerHTML = '';
      emptyMessage.style.display = 'block';
      return;
    }

    emptyMessage.style.display = 'none';

    materialList.innerHTML = filtered.map(function (m) {
      var youtubeHtml = m.youtubeUrl
        ? '<span class="youtube-badge">▶ YouTube</span>'
        : '';

      return '<div class="material-card" data-id="' + m.id + '">' +
        '<div class="card-header">' +
        '<span class="card-title">' + escapeHtml(m.title) + '</span>' +
        '<span class="category-badge" data-category="' + escapeHtml(m.category) + '">' + escapeHtml(m.category) + '</span>' +
        '</div>' +
        '<div class="card-content">' + escapeHtml(m.content) + '</div>' +
        '<div class="card-meta">' +
        '<span>' + formatDate(m.createdAt) + '</span>' +
        youtubeHtml +
        '</div>' +
        '</div>';
    }).join('');

    // Attach click listeners
    materialList.querySelectorAll('.material-card').forEach(function (card) {
      card.addEventListener('click', function () {
        openViewModal(card.getAttribute('data-id'));
      });
    });
  }

  // --- Utils ---
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function formatDate(isoString) {
    var d = new Date(isoString);
    return d.getFullYear() + '.' +
      String(d.getMonth() + 1).padStart(2, '0') + '.' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // --- Form Submit ---
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var material = {
      id: generateId(),
      title: titleInput.value.trim(),
      category: categorySelect.value,
      content: contentInput.value.trim(),
      youtubeUrl: youtubeUrlInput.value.trim() || null,
      youtubeData: currentYoutubeData,
      youtubeSummary: youtubeSummary.value.trim() || null,
      createdAt: new Date().toISOString()
    };

    var materials = loadMaterials();
    materials.unshift(material);
    saveMaterials(materials);

    resetForm();
    renderMaterials();
    showToast('교육자료가 저장되었습니다!', 'success');
  });

  function resetForm() {
    form.reset();
    youtubePreview.style.display = 'none';
    youtubeSummaryGroup.style.display = 'none';
    currentYoutubeData = null;
    summaryCounter.textContent = '0/300자';
  }

  cancelBtn.addEventListener('click', function () {
    resetForm();
  });

  // --- YouTube Load ---
  loadYoutubeBtn.addEventListener('click', function () {
    var url = youtubeUrlInput.value.trim();
    var videoId = extractYoutubeId(url);

    if (!videoId) {
      showToast('유효한 유튜브 URL을 입력해주세요.', 'error');
      return;
    }

    var thumbnailUrl = getYoutubeThumbnail(videoId);
    youtubeThumbnail.src = thumbnailUrl;
    youtubeTitle.textContent = '유튜브 영상';
    youtubeAuthor.textContent = videoId;

    currentYoutubeData = {
      videoId: videoId,
      thumbnail: thumbnailUrl,
      title: '유튜브 영상',
      url: url
    };

    youtubePreview.style.display = 'block';
    youtubeSummaryGroup.style.display = 'block';
    showToast('영상 정보를 불러왔습니다.', 'info');
  });

  // --- Summary Counter ---
  youtubeSummary.addEventListener('input', function () {
    summaryCounter.textContent = youtubeSummary.value.length + '/300자';
  });

  editYoutubeSummary.addEventListener('input', function () {
    editSummaryCounter.textContent = editYoutubeSummary.value.length + '/300자';
  });

  // --- Filter ---
  filterCategory.addEventListener('change', renderMaterials);

  // --- Modal: View ---
  function openViewModal(id) {
    var materials = loadMaterials();
    var material = materials.find(function (m) { return m.id === id; });
    if (!material) return;

    currentMaterialId = id;

    // Show view mode
    viewMode.style.display = 'block';
    editMode.style.display = 'none';
    editBtn.style.display = '';
    saveEditBtn.style.display = 'none';
    cancelEditBtn.style.display = 'none';
    deleteBtn.style.display = '';

    viewTitle.textContent = material.title;
    viewCategory.textContent = material.category;
    viewCategory.setAttribute('data-category', material.category);
    viewContent.textContent = material.content;
    viewDate.textContent = formatDate(material.createdAt);

    if (material.youtubeUrl) {
      viewYoutubeSection.style.display = 'block';
      viewYoutubeLink.href = material.youtubeUrl;
      var vid = extractYoutubeId(material.youtubeUrl);
      viewYoutubeThumbnail.src = vid ? getYoutubeThumbnail(vid) : '';
      viewYoutubeVideoTitle.textContent = material.youtubeData ? material.youtubeData.title : '유튜브 영상';
      viewYoutubeSummary.textContent = material.youtubeSummary || '';
    } else {
      viewYoutubeSection.style.display = 'none';
    }

    viewModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModalFn() {
    viewModal.classList.remove('active');
    document.body.style.overflow = '';
    currentMaterialId = null;
  }

  closeModal.addEventListener('click', closeModalFn);

  viewModal.addEventListener('click', function (e) {
    if (e.target === viewModal) closeModalFn();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && viewModal.classList.contains('active')) {
      closeModalFn();
    }
  });

  // --- Modal: Edit ---
  editBtn.addEventListener('click', function () {
    var materials = loadMaterials();
    var material = materials.find(function (m) { return m.id === currentMaterialId; });
    if (!material) return;

    editTitle.value = material.title;
    editCategory.value = material.category;
    editContent.value = material.content;

    if (material.youtubeUrl && material.youtubeSummary) {
      editYoutubeSummaryGroup.style.display = 'block';
      editYoutubeSummary.value = material.youtubeSummary;
      editSummaryCounter.textContent = material.youtubeSummary.length + '/300자';
    } else {
      editYoutubeSummaryGroup.style.display = 'none';
    }

    viewMode.style.display = 'none';
    editMode.style.display = 'block';
    editBtn.style.display = 'none';
    deleteBtn.style.display = 'none';
    saveEditBtn.style.display = '';
    cancelEditBtn.style.display = '';
  });

  cancelEditBtn.addEventListener('click', function () {
    openViewModal(currentMaterialId);
  });

  saveEditBtn.addEventListener('click', function () {
    var materials = loadMaterials();
    var idx = materials.findIndex(function (m) { return m.id === currentMaterialId; });
    if (idx === -1) return;

    materials[idx].title = editTitle.value.trim();
    materials[idx].category = editCategory.value;
    materials[idx].content = editContent.value.trim();

    if (editYoutubeSummaryGroup.style.display !== 'none') {
      materials[idx].youtubeSummary = editYoutubeSummary.value.trim();
    }

    saveMaterials(materials);
    renderMaterials();
    openViewModal(currentMaterialId);
    showToast('교육자료가 수정되었습니다.', 'success');
  });

  // --- Modal: Delete ---
  deleteBtn.addEventListener('click', function () {
    if (!confirm('이 교육자료를 삭제하시겠습니까?')) return;

    var materials = loadMaterials();
    materials = materials.filter(function (m) { return m.id !== currentMaterialId; });
    saveMaterials(materials);

    closeModalFn();
    renderMaterials();
    showToast('교육자료가 삭제되었습니다.', 'error');
  });

  // --- Init ---
  renderMaterials();
})();
