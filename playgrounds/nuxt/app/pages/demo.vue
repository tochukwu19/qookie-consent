<!-- The page in the README images: the home page of Vermeil, a Shopify theme by the
     same author, rebuilt here so that the banner can be shown on a real design.
     Photo: Kaboompics, https://www.pexels.com/photo/7273388/ -->
<template>
  <div class="demo">
    <p class="demo__announcement">Welcome to our store</p>

    <header class="demo__header">
      <nav aria-label="Main" class="demo__nav">
        <a href="#" aria-current="page">Home</a>
        <a href="#shop">Shop</a>
        <a href="#sale">Sale</a>
        <a href="#gift-card">Gift Card</a>
        <a href="#contact">Contact</a>
      </nav>
      <div class="demo__icons demo__icons--start">
        <a href="#menu" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18M3 15h18" /></svg></a>
      </div>
      <a href="#" class="demo__wordmark">Vermeil</a>
      <div class="demo__icons">
        <a href="#search" aria-label="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg></a>
        <a href="#bag" aria-label="Bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12.5H4zM9 10.5V7a3 3 0 0 1 6 0v3.5" /></svg></a>
      </div>
    </header>

    <main class="demo__hero">
      <picture>
        <source media="(max-width: 749px)" srcset="/vermeil/hero-mobile.jpg" width="750" height="1100">
        <img src="/vermeil/hero-desktop.jpg" alt="" width="2400" height="1350" fetchpriority="high">
      </picture>
      <div class="demo__content">
        <p class="demo__eyebrow">New season</p>
        <h1>Made to be worn every day</h1>
        <p class="demo__lead">Recycled gold and ethically sourced stones, finished by hand.</p>
        <a href="#shop" class="demo__button">Shop the collection</a>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import '@fontsource/gloock/400.css'
import '@fontsource-variable/figtree'

useHead({ title: 'Vermeil', htmlAttrs: { lang: 'en' } })
</script>

<style>
/* On the body, because the banner sits outside this page. These variables are all
   it takes to match the banner to the shop. */
body:has(.demo) {
  --qookie-accent: #141414;
  --qookie-text: #141414;
  --qookie-muted: #5f5f5f;
  --qookie-border: #d5d5d5;
  --qookie-toggle-off: #6b6b6b;
  --qookie-radius: 0px;

  margin: 0;
  color: #141414;
  font-family: 'Figtree Variable', system-ui, sans-serif;
}
</style>

<style scoped>
.demo {
  --gutter: clamp(1rem, 3vw, 2.5rem);

  line-height: 1.6;
  letter-spacing: 0.01em;
}

.demo a {
  color: inherit;
  text-decoration: none;
}

.demo__announcement {
  margin: 0;
  padding: 0.6rem var(--gutter);
  background: #141414;
  color: #ffffff;
  font-size: 0.8125rem;
  letter-spacing: 0.04em;
  text-align: center;
}

.demo__header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 1rem;
  align-items: center;
  min-block-size: 4rem;
  padding-inline: var(--gutter);
}

.demo__nav {
  display: none;
  gap: 2rem;
  font-weight: 500;
}

.demo__nav a[aria-current] {
  color: #9c5232;
  text-decoration: underline;
  text-underline-offset: 0.35em;
}

.demo__wordmark {
  font-family: 'Gloock', serif;
  font-size: clamp(1.375rem, 1.1rem + 0.8vw, 1.75rem);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.demo__icons {
  display: flex;
  justify-content: flex-end;
  margin-inline: -0.75rem;
}

.demo__icons--start {
  justify-content: flex-start;
}

.demo__icons a {
  display: grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
}

.demo__icons svg {
  inline-size: 1.25rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
}

.demo__hero {
  position: relative;
  display: grid;
  align-items: end;
  min-block-size: 90svh;
  color: #ffffff;
  isolation: isolate;
}

.demo__hero img {
  position: absolute;
  inset: 0;
  z-index: -2;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.demo__hero::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgb(0 0 0 / 0.3);
}

.demo__content {
  max-inline-size: 42rem;
  padding: clamp(2.5rem, 7vw, 5rem) var(--gutter);
}

.demo__content p {
  margin: 0;
}

.demo__eyebrow {
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.demo h1 {
  margin: 0.75rem 0 1.25rem;
  font-family: 'Gloock', serif;
  font-size: clamp(3.125rem, 2rem + 5vw, 6.25rem);
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.02em;
}

.demo__lead {
  font-size: 1.125rem;
}

.demo__button {
  display: inline-block;
  margin-block-start: 1.25rem;
  padding: 0.9rem 1.75rem;
  background: #141414;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

@media (min-width: 990px) {
  .demo__nav {
    display: flex;
  }

  .demo__icons--start {
    display: none;
  }
}
</style>
