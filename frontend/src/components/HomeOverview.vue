<script setup>
const features = [
  { icon: '▤', title: '主题书架', description: '浏览文学、城市史迹和自然观察书目。', path: '/browse/subjects' },
  { icon: '⌕', title: '出版版本', description: '按 ISBN 查找版本，核对出版社和出版语言。', path: '/search?field=isbn' },
  { icon: '✓', title: '阅读记录', description: '把作品放进书架，随时更新阅读进度。', path: '/reading-list' },
]

const metrics = [
  { label: '书目浏览次数', total: 126, color: '#2368a3', values: [5, 8, 7, 11, 12, 15, 13, 16, 15, 19, 18, 21] },
  { label: '版本查看次数', total: 48, color: '#48755a', values: [8, 7, 5, 5, 7, 9, 10, 8, 9, 12, 12, 14] },
  { label: '加入书架', total: 34, color: '#946722', values: [2, 4, 6, 5, 7, 6, 9, 8, 11, 10, 11, 13] },
  { label: '更新阅读状态', total: 21, color: '#9d503e', values: [2, 2, 5, 3, 7, 8, 6, 8, 7, 10, 9, 11] },
]

function drawLine(canvas, { color, values }) {
  if (!canvas) return
  const context = canvas.getContext('2d')
  if (!context) return

  const padding = 4
  const low = Math.min(...values)
  const range = Math.max(1, Math.max(...values) - low)
  const step = (canvas.width - 2 * padding) / (values.length - 1)

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.beginPath()
  context.lineWidth = 3
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = color

  for (const [index, value] of values.entries()) {
    const x = padding + step * index
    const y = canvas.height - padding - ((value - low) / range) * (canvas.height - 2 * padding)
    if (index === 0) context.moveTo(x, y)
    else context.lineTo(x, y)
  }

  context.stroke()
}
</script>

<template>
  <div class="catalog-overview">
    <section class="overview-intro" aria-labelledby="overview-title">
      <div>
        <h2 id="overview-title">校园书目与阅读记录</h2>
        <p>从书架浏览馆藏，也可以按书名、作者或 ISBN 查找图书和出版版本。</p>
        <RouterLink class="button button-primary" to="/search">浏览馆藏 <span aria-hidden="true">→</span></RouterLink>
      </div>
      <ul class="overview-features">
        <li v-for="feature in features" :key="feature.title">
          <span class="overview-icon" aria-hidden="true">{{ feature.icon }}</span>
          <div>
            <RouterLink :to="feature.path">{{ feature.title }}</RouterLink>
            <p>{{ feature.description }}</p>
          </div>
        </li>
      </ul>
    </section>

    <section class="overview-activity" aria-labelledby="overview-activity-title">
      <div class="activity-heading">
        <h2 id="overview-activity-title">近 30 天阅读概览</h2>
        <span>示例数据</span>
      </div>
      <dl class="activity-grid">
        <div v-for="metric in metrics" :key="metric.label" class="activity-item">
          <dt>{{ metric.label }}</dt>
          <dd>{{ metric.total }}</dd>
          <canvas :ref="canvas => drawLine(canvas, metric)" width="250" height="52" aria-hidden="true"></canvas>
        </div>
      </dl>
    </section>

    <section class="overview-about" aria-labelledby="overview-about-title">
      <div>
        <h2 id="overview-about-title">关于校园阅读目录</h2>
        <p>馆藏精选收录了经典文学、科幻和自然观察读物。你可以从作者页查看相关作品，也可以把感兴趣的书加进自己的阅读清单。</p>
      </div>
      <nav aria-label="阅读资源">
        <a href="https://openlibrary.org/" target="_blank" rel="noreferrer">开放图书馆原站</a>
        <a href="https://standardebooks.org/ebooks" target="_blank" rel="noreferrer">经典电子书资源</a>
      </nav>
    </section>
  </div>
</template>

<style scoped>
.catalog-overview {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 1.25rem;
  margin-top: 2.5rem;
  padding-bottom: 1.5rem;
}

.overview-intro,
.overview-activity {
  padding: clamp(1.2rem, 2.7vw, 2rem);
  border: 1px solid #d7ddd5;
  border-radius: .75rem;
}

.overview-intro {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr);
  gap: clamp(1rem, 3vw, 2rem);
  background: #f0f5f1;
}

.overview-intro h2 {
  margin: 0;
  max-width: 9em;
  font: 700 clamp(1.5rem, 3vw, 2.35rem)/1.26 var(--ol-serif, serif);
  color: #263f35;
  text-wrap: balance;
}

.overview-intro p,
.overview-about p {
  margin: .7rem 0 1.2rem;
  font-size: .9rem;
  line-height: 1.65;
  color: #516157;
}

.overview-intro .button span { margin-left: .65rem; }

.overview-features {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.overview-features li {
  display: grid;
  grid-template-columns: 1.5rem minmax(0, 1fr);
  align-items: baseline;
  gap: .55rem;
}

.overview-icon { color: #2368a3; font-size: 1.35rem; }
.overview-features a { font-weight: 700; }
.overview-features p { margin: .25rem 0 0; font-size: .82rem; }

.overview-activity { background: #fff; }
.activity-heading { display: flex; flex-wrap: wrap; align-items: baseline; gap: .3rem .65rem; }
.activity-heading h2 { margin: 0; font-size: .95rem; }
.activity-heading span { color: #58645b; font-size: .76rem; }

.activity-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin: 1rem 0 0;
}

.activity-item { display: flex; flex-direction: column; gap: .26rem; }
.activity-item dt { color: #516157; font-size: .78rem; }
.activity-item dd {
  order: -1;
  margin: 0;
  font: 700 clamp(1.45rem, 2.8vw, 2.05rem)/1 var(--ol-serif, serif);
  color: #263f35;
}
.activity-item canvas { display: block; width: 100%; height: 1.65rem; }

.overview-about {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  grid-column: 1 / -1;
  gap: 1rem 2rem;
  padding-top: .8rem;
}

.overview-about h2 { margin: 0; font-size: 1.45rem; }
.overview-about p { margin-bottom: 0; }
.overview-about nav { align-self: center; display: flex; flex-wrap: wrap; gap: .7rem 1.3rem; }

@media (max-width: 850px) {
  .catalog-overview { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 560px) {
  .overview-intro,
  .overview-about { grid-template-columns: minmax(0, 1fr); }
}
</style>
