<template>
  <a class="skip-link" href="#main">跳到主要内容</a>
  <header class="site-header">
    <div class="header-content">
      <div class="identity">
        <RouterLink :to="{ name: 'home' }" class="brand">
          <span class="brand-mark" aria-hidden="true"></span>
          校园阅读目录
        </RouterLink>
        <span class="course">IEMS5731 课程演示</span>
      </div>
      <nav aria-label="主要导航">
        <RouterLink :to="{ name: 'search' }">搜索</RouterLink>
        <RouterLink :to="{ name: 'reading-list' }">阅读清单</RouterLink>
      </nav>
    </div>
  </header>
  <main id="main" class="page" tabindex="-1">
    <RouterView />
  </main>
</template>
