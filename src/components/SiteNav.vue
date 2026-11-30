<script setup lang="ts">
/**
 * The masthead.
 *
 * One horizontal bar carries everything: the institute's wordmark at the left,
 * the section index in the middle, the four destinations a reader came for at
 * the right. Set as type rather than as a panel — no chips, no boxes; the
 * section in view is marked with colour. A hairline along the bottom edge fills
 * as the document is read.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { UI } from '@/content'
import { useI18n } from '@/composables/useI18n'
import { useScrollSpy } from '@/composables/useScrollSpy'
import { useTheme } from '@/composables/useTheme'

const { t, toggle } = useI18n()
const { resolved, toggle: toggleTheme } = useTheme()

const { progress } = useScrollSpy([])

/**
 * The theme control is a single button, not a menu: the page opens on the
 * system setting and each press flips to the other appearance. The glyph names
 * where the press goes — a moon while the page is light — and the label says
 * the same in words.
 */
const themeLabel = computed(() =>
  t({
    en: `Switch to ${resolved.value === 'dark' ? 'light' : 'dark'} theme`,
    zh: `切换到${resolved.value === 'dark' ? '浅色' : '深色'}主题`,
  }),
)

const BAAI_MARK = 'logos/baai-acrylic.png'
/** The project's own wordmark, set beside the institute's mark. */
const WORDMARK = 'logos/humancoin-wordmark.png'

/**
 * The destinations a reader came for: the dataset manager, the paper on arXiv
 * and the documentation. GitHub is separate: it expands on hover into the two
 * repositories readers actually need — using the dataset and collecting it.
 */
const ACTIONS = [
  { id: 'download', href: 'https://flagopen.github.io/HumanCOIN-DataManager', external: true, primary: true,
    label: { en: 'Download', zh: '下载' } },
  { id: 'report', href: 'https://arxiv.org/abs/2611.26434', external: true, primary: false,
    label: { en: 'Report', zh: '报告' } },
  { id: 'docs', href: 'https://flagopen.github.io/HumanCOIN-Doc/', external: true, primary: false,
    label: { en: 'Docs', zh: '文档' } },
] as const

const GITHUB_LINKS = [
  {
    id: 'usage',
    href: 'https://github.com/FlagOpen/HumanCOIN',
    label: { en: 'Data usage', zh: '数据使用' },
    desc: { en: 'Dataset, on-disk format and readers', zh: '数据集、磁盘格式与读取' },
  },
  {
    id: 'collection',
    href: 'https://github.com/FlagOpen/HumanCOIN-Collect',
    label: { en: 'Data collection', zh: '数据采集' },
    desc: { en: 'Station, recorders and QC', zh: '工位、recorder 与 QC' },
  },
] as const

const githubOpen = ref(false)
const githubWrap = ref<HTMLElement | null>(null)

function openGithub() {
  githubOpen.value = true
}

function closeGithub() {
  githubOpen.value = false
}

/** Escape closes the menu and returns focus to its trigger. */
function onGithubEscape() {
  closeGithub()
  githubWrap.value
    ?.querySelector<HTMLButtonElement>('.nav__github-trigger')
    ?.focus()
}

/** Keep the menu open while focus stays inside it (keyboard users). */
function onGithubMouseLeave() {
  if (githubWrap.value?.contains(document.activeElement)) return
  closeGithub()
}

function onGithubFocusOut(event: FocusEvent) {
  const wrap = githubWrap.value
  if (!wrap || !wrap.contains(event.relatedTarget as Node | null)) closeGithub()
}

function onDocumentPointer(event: PointerEvent) {
  if (!githubOpen.value) return
  const wrap = githubWrap.value
  if (!wrap || !wrap.contains(event.target as Node)) closeGithub()
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointer))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointer))
</script>

<template>
  <header class="nav">
    <div class="nav__inner">
      <a class="nav__brand" href="#top">
        <img class="nav__logo" :src="BAAI_MARK" alt="BAAI" />
        <span class="nav__rule" aria-hidden="true" />
        <img class="nav__wordmark" :src="WORDMARK" alt="HumanCOIN" />
      </a>

      <nav class="nav__actions" :aria-label="t({ en: 'Dataset resources', zh: '数据集资源' })">
        <a
          v-for="action in ACTIONS"
          :key="action.id"
          class="nav__act"
          :class="{ 'nav__act--primary': action.primary }"
          :href="action.href"
          :target="action.external ? '_blank' : undefined"
          :rel="action.external ? 'noopener noreferrer' : undefined"
          :aria-label="t(action.label)"
        >
          <svg
            v-if="action.id === 'download'"
            class="nav__ico"
            viewBox="0 0 16 16"
            width="13"
            height="13"
            aria-hidden="true"
          >
            <ellipse cx="8" cy="3.5" rx="5.5" ry="2.2" />
            <path d="M2.5 3.5v4c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2v-4" />
            <path d="M8 10v4.2M5.5 11.8 8 14l2.5-2.2" />
          </svg>
          <svg
            v-else-if="action.id === 'report'"
            class="nav__ico"
            viewBox="0 0 16 16"
            width="13"
            height="13"
            aria-hidden="true"
          >
            <path d="M4 1.8h5.2L13 5.4v8.8H4z" />
            <path d="M9 1.8v3.8h4M6 8.5h4.5M6 11h4.5" />
          </svg>
          <svg
            v-else-if="action.id === 'docs'"
            class="nav__ico"
            viewBox="0 0 16 16"
            width="13"
            height="13"
            aria-hidden="true"
          >
            <path d="M8 4.2C6.7 3.3 5 3 3 3.2v9.1c2-.2 3.7.1 5 1V4.2Z" />
            <path d="M8 4.2c1.3-.9 3-1.2 5-1v9.1c-2-.2-3.7.1-5 1V4.2Z" />
          </svg>
          <span class="nav__act-label">{{ t(action.label) }}</span>
        </a>

        <div
          ref="githubWrap"
          class="nav__github"
          @mouseenter="openGithub"
          @mouseleave="onGithubMouseLeave"
          @focusin="openGithub"
          @focusout="onGithubFocusOut"
          @keydown.esc="onGithubEscape"
        >
          <button
            class="nav__act nav__github-trigger"
            type="button"
            aria-haspopup="true"
            :aria-expanded="githubOpen"
            aria-controls="github-menu"
            :aria-label="t({ en: 'GitHub repositories', zh: 'GitHub 仓库' })"
            @click="openGithub"
          >
            <svg
              class="nav__ico nav__ico--mark"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              aria-hidden="true"
            >
              <path
                d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
              />
            </svg>
            <span class="nav__act-label">GitHub</span>
            <svg class="nav__chev" viewBox="0 0 10 6" width="9" height="6" aria-hidden="true">
              <path d="M1 1l4 4 4-4" />
            </svg>
          </button>

          <div id="github-menu" class="nav__menu" :class="{ 'is-open': githubOpen }">
            <div class="nav__menu-panel">
              <a
                v-for="link in GITHUB_LINKS"
                :key="link.id"
                class="nav__menu-item"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                @click="closeGithub"
              >
                <span class="nav__menu-label">{{ t(link.label) }}</span>
                <span class="nav__menu-desc">{{ t(link.desc) }}</span>
              </a>
            </div>
          </div>
        </div>

        <button
          class="nav__theme"
          type="button"
          :aria-label="themeLabel"
          :title="themeLabel"
          @click="toggleTheme"
        >
          <svg v-if="resolved === 'dark'" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <circle cx="8" cy="8" r="3.1" />
            <path d="M8 1.4v1.7M8 12.9v1.7M1.4 8h1.7M12.9 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M3.3 12.7l1.2-1.2M11.5 4.5l1.2-1.2" />
          </svg>
          <svg v-else viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M13.2 9.8A5.6 5.6 0 0 1 6.2 2.8a5.6 5.6 0 1 0 7 7z" />
          </svg>
        </button>

        <button
          class="nav__lang"
          type="button"
          :aria-label="t(UI.languageToggleAria)"
          @click="toggle"
        >{{ t(UI.languageToggle) }}</button>
      </nav>
    </div>

    <div class="nav__progress" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true" />
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 60;
  background: var(--nav-bg);
  backdrop-filter: saturate(160%) blur(12px);
}
.nav__inner {
  height: var(--nav-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  /* the bar runs from the contents column's left edge to the article's right */
  width: min(100% - var(--page-gutter) * 2, calc(var(--article-w) + var(--toc-w) + var(--toc-gap)));
  margin-left: max(1.25rem, calc(50% - var(--article-w) / 2 - var(--toc-w) - var(--toc-gap)));
}

.nav__brand {
  display: flex;
  align-items: center;
  gap: 0.72rem;
  flex: none;
}
/* the two marks share one baseline: a hairline, not a box, between them */
.nav__rule {
  width: 1px;
  height: 20px;
  background: var(--line-strong);
  flex: none;
}

.nav__links {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin-right: auto;
  margin-left: 1.6rem;
  min-width: 0;
}
.nav__links a {
  display: inline-flex;
  align-items: baseline;
  gap: 0.3em;
  color: var(--ink-soft);
  font-size: 0.8rem;
  white-space: nowrap;
  text-decoration: none;
  transition: color var(--dur) var(--ease);
}
.nav__links a:hover { color: var(--ink); text-decoration: none; }
.nav__links a[aria-current='true'] { color: var(--c-blue); font-weight: 560; }
.nav__num {
  font-family: var(--ff-mono);
  font-size: var(--fs-tick);
  color: var(--ink-mute);
}
.nav__links a[aria-current='true'] .nav__num { color: var(--c-blue); }

@media (max-width: 1180px) {
  .nav__links { display: none; }
}
.nav__brand:hover { text-decoration: none; }
.nav__logo { height: 22px; width: auto; display: block; }
/* The artwork is 6.5:1 and cropped flush to its baseline and to the antenna's
   tip, so a centred box puts the letters lower than the institute mark's caps.
   The box is lifted by the gap between the two baselines instead — a hair over
   a sixth of its height, tuned at each size below. */
.nav__wordmark {
  height: 29px;
  width: auto;
  display: block;
  position: relative;
  top: -3px;
}

.nav__actions {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  flex: none;
}
.nav__act {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0;
  color: var(--ink-soft);
  font-size: var(--fs-small);
  font-weight: 550;
  line-height: 1.2;
  text-decoration: none;
  transition: color var(--dur) var(--ease);
}
.nav__act:hover { color: var(--ink); text-decoration: none; }
.nav__act--primary { color: var(--c-blue); }

.nav__ico {
  flex: none;
  margin-right: 0.3rem;
  margin-bottom: -0.06em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
/* The GitHub mark is a filled silhouette rather than a stroke drawing, so the
   rules above would hollow it out. */
.nav__ico--mark {
  fill: currentColor;
  stroke: none;
}

/* GitHub opens into the two repositories readers need: the dataset and the
   collection program. The trigger stays a type link; the panel borrows the
   page's paper, rule and shadow rather than introducing a second chrome. */
.nav__github {
  position: relative;
  display: flex;
  align-items: center;
}
.nav__github-trigger {
  border: 0;
  background: none;
  font-family: inherit;
  cursor: pointer;
}
.nav__chev {
  flex: none;
  margin-left: 0.35rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0.55;
  transition: transform var(--dur-1) var(--ease), opacity var(--dur-1) var(--ease);
}
.nav__github-trigger:hover .nav__chev,
.nav__github-trigger[aria-expanded='true'] .nav__chev { opacity: 1; }
.nav__github-trigger[aria-expanded='true'] .nav__chev { transform: rotate(180deg); }

.nav__menu {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 2;
  min-width: 248px;
  /* clear the masthead while keeping the whole strip as a hover bridge */
  padding-top: 1rem;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-4px);
  transition: opacity var(--dur-1) var(--ease), transform var(--dur-1) var(--ease),
    visibility var(--dur-1) var(--ease);
}
.nav__menu.is-open {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
.nav__menu-panel {
  display: grid;
  gap: 0.1rem;
  padding: 0.35rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  box-shadow: var(--e-2);
}
.nav__menu-item {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  padding: 0.55rem 0.65rem;
  border-radius: var(--r-sm);
  text-decoration: none;
  transition: background var(--dur-1) var(--ease);
}
.nav__menu-item:hover,
.nav__menu-item:focus-visible {
  background: var(--surface-2);
  text-decoration: none;
}
.nav__menu-label {
  color: var(--ink);
  font-size: var(--fs-small);
  font-weight: 600;
  line-height: 1.25;
}
.nav__menu-desc {
  color: var(--ink-mute);
  font-size: var(--fs-micro);
  line-height: 1.35;
}

.nav__lang {
  margin-left: 0.2rem;
  border: 0;
  background: none;
  padding: 0.2rem 0;
  font: inherit;
  font-size: var(--fs-micro);
  font-weight: 550;
  letter-spacing: 0.02em;
  color: var(--ink-mute);
  cursor: pointer;
  transition: color var(--dur) var(--ease);
}
.nav__lang:hover { color: var(--ink); }

.nav__theme {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin-left: 0.1rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--ink-mute);
  cursor: pointer;
  transition: color var(--dur) var(--ease), background var(--dur) var(--ease);
}
.nav__theme:hover {
  color: var(--ink);
  background: color-mix(in srgb, var(--ink) 7%, transparent);
}
.nav__theme svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nav__progress {
  height: 1px;
  background: var(--c-blue);
  transform-origin: 0 50%;
  opacity: 0.6;
  transition: transform 90ms linear;
}

@media (max-width: 640px) {
  .nav__brand { gap: 0.65rem; }
  .nav__rule { display: none; }
  .nav__logo { height: 18px; }
  .nav__wordmark { height: 22px; top: -1px; }
}
@media (max-width: 560px) {
  .nav__act { font-size: var(--fs-micro); }
  .nav__lang { display: none; }
}
@media (max-width: 480px) {
  .nav__menu { min-width: 220px; }
}
@media (max-width: 400px) {
  .nav__logo { height: 16px; }
  .nav__wordmark { height: 19px; top: -1px; }
}
/* Below this four links with their labels would push the bar past the
   viewport, so they collapse to their glyphs — except the primary action, whose
   word is the point of the bar. The label survives as the link's accessible
   name either way. */
@media (max-width: 820px) {
  .nav__actions { gap: 0.55rem; }
  .nav__act-label { display: none; }
  .nav__ico { margin-right: 0; }
  .nav__act--primary .nav__act-label { display: inline; }
  .nav__act--primary .nav__ico { margin-right: 0.3rem; }
}
/* and here even that word goes */
@media (max-width: 500px) {
  .nav__act--primary .nav__act-label { display: none; }
  .nav__act--primary .nav__ico { margin-right: 0; }
}

/* with the contents column hidden, the bar simply rides the article */
@media (max-width: 1359px) {
  .nav__inner {
    width: min(100% - 2.5rem, var(--article-w));
    margin-inline: auto;
  }
}
</style>
