<script lang="ts">
  import { siteMode } from '../lib/siteMode.svelte';
  import { NOSTALGIA_SLABS } from '../data/business';
  import ClassicHero from './ClassicHero.svelte';
  import ClassicTetraFall from './ClassicTetraFall.svelte';
  import Nostalgia3DStage from './Nostalgia3DStage.svelte';
  import VintagePosterHero from './VintagePosterHero.svelte';
  import Mode7ClockHero from './Mode7ClockHero.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();
  const mode = $derived(siteMode.current);
</script>

{#if mode === 'option1'}
  <ClassicHero {baseUrl} />

  <section
    id="nostalgia"
    class="section-band section-band--cream nostalgia-section"
    style="padding-top:0;"
  >
    <ClassicTetraFall {baseUrl} />

    <div class="container nostalgia-wall">
      <div class="section-header section-header--split">
        <div>
          <span class="kicker">01 · NOSTALGIA ARCHIVE · 1967–1986</span>
          <h2>Start simple. Bold colours, plastic shine &amp; vintage memory.</h2>
        </div>
        <p>
          No generic restaurant clutter—just the shapes, primary pigments and street-kiosk
          rituals from 1970s Yugoslavia brought straight to Queen Victoria Market.
        </p>
      </div>

      <div class="yugo-poster-grid">
        {#each NOSTALGIA_SLABS as slab}
          <article class={`yugo-slab yugo-slab--${slab.theme}`}>
            <div class="yugo-slab__top">
              <span class="yugo-slab__year">{slab.year}</span>
              <span class="yugo-slab__code">{slab.code}</span>
            </div>

            <div class="yugo-slab__motif">{slab.motif}</div>

            <div class="yugo-slab__body">
              <h3>{slab.title}</h3>
              <p>{slab.copy}</p>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </section>
{:else if mode === 'option2'}
  <Nostalgia3DStage {baseUrl} variant="float" />
{:else if mode === 'option3'}
  <Nostalgia3DStage {baseUrl} variant="stilllife" />
{:else if mode === 'option4'}
  <Nostalgia3DStage {baseUrl} variant="flatlay" palette="classic" showRainbow={true} />
{:else if mode === 'option5'}
  <Nostalgia3DStage {baseUrl} variant="flatlay" palette="vintage70s" />
{:else if mode === 'option6'}
  <VintagePosterHero {baseUrl} />
{:else}
  <Mode7ClockHero {baseUrl} />
{/if}
