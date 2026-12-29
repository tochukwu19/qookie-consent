<!-- A plain shop page behind the banner. docs/screenshots.mjs takes the README images here. -->
<template>
  <div class="demo">
    <header class="demo__bar">
      <strong>Acme</strong>
      <nav aria-label="Main" class="demo__nav">
        <a href="#products">Products</a>
        <a href="#repairs">Repairs</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <main class="demo__main">
      <h1>Tools that outlast the job</h1>
      <p>Hand tools made to be sharpened, repaired and passed on. Free repairs for as long as you own them.</p>

      <ul id="products" class="demo__grid">
        <li v-for="item in products" :key="item.name">
          <div class="demo__tile" :style="{ background: item.colour }" />
          <h2>{{ item.name }}</h2>
          <p>{{ item.price }}</p>
        </li>
      </ul>
    </main>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Acme', htmlAttrs: { lang: 'en' } })

const products = [
  { name: 'Block plane', price: '₦48,000', colour: '#b9c7c0' },
  { name: 'Claw hammer', price: '₦21,500', colour: '#c9bfae' },
  { name: 'Hand saw', price: '₦32,000', colour: '#aebccb' },
]
</script>

<style>
/* On the body, because the banner sits outside this page and uses the site's font. */
body:has(.demo) {
  margin: 0;
  font-family: system-ui, sans-serif;
}
</style>

<style scoped>
.demo {
  min-block-size: 100dvh;
  background: #eef1ef;
  color: #17211d;
  line-height: 1.5;
}

.demo__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  align-items: center;
  padding: 1.25rem clamp(1rem, 5vw, 4rem);
  font-size: 1.125rem;
}

.demo__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  font-size: 1rem;
}

.demo__nav a {
  color: inherit;
}

.demo__main {
  padding: clamp(1.5rem, 5vw, 3.5rem) clamp(1rem, 5vw, 4rem);
}

.demo h1 {
  max-inline-size: 14ch;
  margin: 0 0 1rem;
  font-size: clamp(2.25rem, 1.5rem + 3vw, 4rem);
  line-height: 1.1;
  text-wrap: balance;
}

.demo p {
  max-inline-size: 48ch;
  margin: 0;
}

.demo__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1.5rem;
  margin: 2.5rem 0 0;
  padding: 0;
  list-style: none;
}

.demo__tile {
  aspect-ratio: 4 / 3;
  border-radius: 0.5rem;
}

.demo h2 {
  margin: 0.75rem 0 0;
  font-size: 1.125rem;
}
</style>
