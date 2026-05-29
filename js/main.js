let currentFilter = 'all';
let currentSort = 'year-desc';

function init() {
  const path = window.location.pathname;
  if (path.includes('work.html')) {
    initDetailPage();
  } else {
    initIndexPage();
  }
}

function initIndexPage() {
  renderWorks();
  setupFilters();
}

function initDetailPage() {
  renderDetailPage();
  setupRelatedWorks();
  setupPagination();
}

function renderWorks() {
  const grid = document.getElementById('works-grid');
  if (!grid) return;

  let filteredWorks = getFilteredWorks();
  filteredWorks = sortWorks(filteredWorks);

  grid.innerHTML = filteredWorks.map(work => createWorkCard(work)).join('');

  const emptyState = document.getElementById('empty-state');
  if (filteredWorks.length === 0 && emptyState) {
    emptyState.style.display = 'block';
  } else if (emptyState) {
    emptyState.style.display = 'none';
  }
}

function getFilteredWorks() {
  if (currentFilter === 'all') {
    return allWorks;
  } else if (currentFilter === 'novel') {
    return works.filter(w => w.type === 'novel');
  } else if (currentFilter === 'collection') {
    return works.filter(w => w.type === 'collection');
  } else if (currentFilter === 'short') {
    return shortStories;
  }
  return allWorks;
}

function sortWorks(workList) {
  const sorted = [...workList];
  switch (currentSort) {
    case 'year-desc':
      return sorted.sort((a, b) => b.year - a.year);
    case 'year-asc':
      return sorted.sort((a, b) => a.year - b.year);
    case 'rating-desc':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'rating-asc':
      return sorted.sort((a, b) => a.rating - b.rating);
    default:
      return sorted;
  }
}

function createWorkCard(work) {
  const stars = renderStars(work.rating);
  const typeText = getTypeText(work.type);
  const isHighlight = work.rating >= 9.0;
  const highlightTag = isHighlight ? '<span class="tag highlight">神作</span>' : '';

  const summary = work.summary || '暂无简介';
  const yearText = work.year > 0 ? work.year : '短篇';

  return `
    <a href="work.html?id=${work.id}" class="work-card-link">
      <article class="work-card">
        <div class="work-cover">
          <div class="work-cover-placeholder">${work.title}</div>
          <span class="work-cover-year">${yearText}</span>
        </div>
        <div class="work-card-body">
          <div class="work-rating">
            <span class="stars">${stars}</span>
            <span class="rating-number">${work.rating}</span>
          </div>
          <h3 class="work-title">《${work.title}》</h3>
          <p class="work-title-jp">${work.titleJp}</p>
          <div class="work-meta">
            <span class="work-type">${typeText}</span>
          </div>
          <div class="work-tags">
            ${highlightTag}
            ${work.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
          <p class="work-summary">${summary}</p>
        </div>
      </article>
    </a>
  `;
}

function renderStars(rating) {
  const fullStars = Math.floor(rating / 2);
  const hasHalfStar = rating % 2 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return '★'.repeat(fullStars) +
         (hasHalfStar ? '½' : '') +
         '☆'.repeat(Math.max(0, emptyStars));
}

function getTypeText(type) {
  const typeMap = {
    'novel': '长篇',
    'collection': '短篇集',
    'short': '短篇'
  };
  return typeMap[type] || '其他';
}

function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const sortSelect = document.getElementById('sort-select');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderWorks();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderWorks();
    });
  }
}

function renderDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const workId = params.get('id');

  if (!workId) {
    window.location.href = 'index.html';
    return;
  }

  const work = getWorkById(workId);
  if (!work) {
    window.location.href = 'index.html';
    return;
  }

  document.title = `${work.title} - 白井智之`;

  const header = document.getElementById('detail-header');
  if (header) {
    header.innerHTML = `
      <div class="detail-cover">
        <div class="detail-cover-placeholder">${work.title}</div>
      </div>
      <div class="detail-info">
        <h1 class="detail-title">《${work.title}》</h1>
        <p class="detail-title-jp">${work.titleJp}</p>
        <div class="detail-rating">
          <span class="detail-stars">${renderStars(work.rating)}</span>
          <span class="detail-score">${work.rating}<span>/10</span></span>
        </div>
        <div class="detail-meta">
          <div class="detail-meta-item">
            <span>📅</span>
            <span>${work.year > 0 ? work.year + '年' : '短篇'}</span>
          </div>
          <div class="detail-meta-item">
            <span>📚</span>
            <span>${getTypeText(work.type)}</span>
          </div>
        </div>
        <div class="detail-tags">
          ${work.tags.map(tag => `<span class="tag highlight">${tag}</span>`).join('')}
        </div>
        ${work.award ? `<div class="detail-award">${work.award}</div>` : ''}
      </div>
    `;
  }

  const summarySection = document.getElementById('summary-section');
  if (summarySection && work.summary) {
    summarySection.innerHTML = `<p class="section-content">${work.summary}</p>`;
  }

  const introSection = document.getElementById('intro-section');
  if (introSection && work.intro) {
    const paragraphs = work.intro.split('\n\n').map(p => `<p>${p}</p>`).join('');
    introSection.innerHTML = `<div class="section-content">${paragraphs}</div>`;
  }

  const reviewSection = document.getElementById('review-section');
  if (reviewSection && work.review) {
    const paragraphs = work.review.split('\n\n').map(p => `<p>${p}</p>`).join('');
    reviewSection.innerHTML = `<div class="section-content">${paragraphs}</div>`;
  }

  const tocSection = document.getElementById('toc-section');
  if (tocSection && work.toc && work.toc.length > 0) {
    tocSection.innerHTML = `
      <ul class="toc-list">
        ${work.toc.map((item, index) => `
          <li class="toc-item">
            <span class="toc-chapter">${item}</span>
            <span class="toc-dots"></span>
            <span class="toc-page">P.${(index + 1) * 10}</span>
          </li>
        `).join('')}
      </ul>
    `;
  }
}

function setupRelatedWorks() {
  const params = new URLSearchParams(window.location.search);
  const workId = params.get('id');
  const work = getWorkById(workId);

  if (!work || !work.related || work.related.length === 0) {
    const relatedSection = document.getElementById('related-section');
    if (relatedSection) {
      relatedSection.style.display = 'none';
    }
    return;
  }

  const relatedWorks = getRelatedWorks(work.related).slice(0, 4);
  if (relatedWorks.length === 0) {
    const relatedSection = document.getElementById('related-section');
    if (relatedSection) {
      relatedSection.style.display = 'none';
    }
    return;
  }

  const container = document.getElementById('related-works');
  if (container) {
    container.innerHTML = relatedWorks.map(w => `
      <a href="work.html?id=${w.id}" class="related-card">
        <div class="related-cover">
          <div class="related-cover-placeholder">${w.title}</div>
        </div>
        <div class="related-info">
          <h4 class="related-title">《${w.title}》</h4>
          <span class="related-year">${w.year > 0 ? w.year : '短篇'} · ${renderStars(w.rating)} ${w.rating}</span>
        </div>
      </a>
    `).join('');
  }
}

function setupPagination() {
  const params = new URLSearchParams(window.location.search);
  const workId = params.get('id');
  const workIndex = allWorks.findIndex(w => w.id === workId);

  const prevLink = document.getElementById('prev-work');
  const nextLink = document.getElementById('next-work');

  if (workIndex > 0) {
    const prevWork = allWorks[workIndex - 1];
    if (prevLink) {
      prevLink.href = `work.html?id=${prevWork.id}`;
      prevLink.innerHTML = `
        <span>← 上一部</span>
        <span>《${prevWork.title}》</span>
      `;
    }
  } else if (prevLink) {
    prevLink.style.visibility = 'hidden';
  }

  if (workIndex < allWorks.length - 1 && workIndex >= 0) {
    const nextWork = allWorks[workIndex + 1];
    if (nextLink) {
      nextLink.href = `work.html?id=${nextWork.id}`;
      nextLink.innerHTML = `
        <span>《${nextWork.title}》</span>
        <span>下一部 →</span>
      `;
    }
  } else if (nextLink) {
    nextLink.style.visibility = 'hidden';
  }
}

document.addEventListener('DOMContentLoaded', init);
