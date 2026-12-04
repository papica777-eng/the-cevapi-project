<script lang="ts">
  interface Props {
    maskId?: string;
    color?: string;
    className?: string;
    label?: string;
    outerStroke?: number;
    innerStroke?: number;
  }

  let {
    maskId = 'yugo-wordmark-mask',
    color = 'currentColor',
    className = '',
    label = 'thecevapiproject',
    outerStroke = 12.8,
    innerStroke = 5.2,
  }: Props = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 820 128"
  role="img"
  aria-label={label}
  class={`yugo-wordmark ${className}`.trim()}
>
  <defs>
    <mask id={maskId}>
      <rect x="0" y="0" width="820" height="128" fill="#000000" />
      <!-- Outer white tube silhouette (continuous fused outline) -->
      <g
        fill="none"
        stroke="#ffffff"
        stroke-width={outerStroke}
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <!-- Continuous Jugoplastika baseline spine linking t-h-e-c-e-v-a-p-i-p-r-o-j-e-c-t -->
        <line x1="38" y1="82" x2="788" y2="82" />
        <!-- t -->
        <path d="M 38 18 L 38 72 Q 38 82 50 82" />
        <line x1="22" y1="34" x2="54" y2="34" />
        <!-- h -->
        <path d="M 66 82 L 66 18" />
        <path d="M 66 56 Q 66 44 78 44 L 94 44 Q 106 44 106 56 L 106 82" />
        <!-- e -->
        <path d="M 118 63 L 158 63 L 158 55 Q 158 44 146 44 L 130 44 Q 118 44 118 56 L 118 70 Q 118 82 130 82 L 156 82" />
        <!-- c -->
        <path d="M 210 49 Q 204 44 194 44 L 182 44 Q 170 44 170 56 L 170 70 Q 170 82 182 82 L 210 82" />
        <!-- e -->
        <path d="M 222 63 L 262 63 L 262 55 Q 262 44 250 44 L 234 44 Q 222 44 222 56 L 222 70 Q 222 82 234 82 L 260 82" />
        <!-- v -->
        <path d="M 274 44 L 289 82 L 297 82 L 312 44" />
        <!-- a -->
        <path d="M 326 47 Q 332 44 342 44 L 352 44 Q 364 44 364 56 L 364 82" />
        <path d="M 364 62 L 336 62 Q 324 62 324 72 Q 324 82 336 82 L 364 82" />
        <!-- p -->
        <path d="M 380 44 L 380 108 L 368 108" />
        <path d="M 380 44 L 408 44 Q 420 44 420 56 L 420 70 Q 420 82 408 82 L 380 82" />
        <!-- i -->
        <line x1="436" y1="44" x2="436" y2="82" />
        <line x1="436" y1="21" x2="436" y2="25" />
        <!-- p -->
        <path d="M 454 44 L 454 108 L 442 108" />
        <path d="M 454 44 L 482 44 Q 494 44 494 56 L 494 70 Q 494 82 482 82 L 454 82" />
        <!-- r -->
        <path d="M 510 82 L 510 44" />
        <path d="M 510 58 Q 510 44 524 44 L 538 44 L 538 54" />
        <!-- o -->
        <rect x="550" y="44" width="44" height="38" rx="12" />
        <!-- j -->
        <path d="M 612 44 L 612 100 Q 612 110 600 110 L 590 110" />
        <line x1="612" y1="21" x2="612" y2="25" />
        <!-- e -->
        <path d="M 628 63 L 668 63 L 668 55 Q 668 44 656 44 L 640 44 Q 628 44 628 56 L 628 70 Q 628 82 640 82 L 666 82" />
        <!-- c -->
        <path d="M 720 49 Q 714 44 704 44 L 692 44 Q 680 44 680 56 L 680 70 Q 680 82 692 82 L 720 82" />
        <!-- t -->
        <path d="M 754 18 L 754 70 Q 754 82 768 82 L 790 82" />
        <line x1="736" y1="34" x2="772" y2="34" />
      </g>

      <!-- Inner hollow cutout (carves crisp 3px double-line outline walls) -->
      <g
        fill="none"
        stroke="#000000"
        stroke-width={innerStroke}
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <line x1="38" y1="82" x2="788" y2="82" />
        <!-- t -->
        <path d="M 38 18 L 38 72 Q 38 82 50 82" />
        <line x1="22" y1="34" x2="54" y2="34" />
        <!-- h -->
        <path d="M 66 82 L 66 18" />
        <path d="M 66 56 Q 66 44 78 44 L 94 44 Q 106 44 106 56 L 106 82" />
        <!-- e -->
        <path d="M 118 63 L 158 63 L 158 55 Q 158 44 146 44 L 130 44 Q 118 44 118 56 L 118 70 Q 118 82 130 82 L 156 82" />
        <!-- c -->
        <path d="M 210 49 Q 204 44 194 44 L 182 44 Q 170 44 170 56 L 170 70 Q 170 82 182 82 L 210 82" />
        <!-- e -->
        <path d="M 222 63 L 262 63 L 262 55 Q 262 44 250 44 L 234 44 Q 222 44 222 56 L 222 70 Q 222 82 234 82 L 260 82" />
        <!-- v -->
        <path d="M 274 44 L 289 82 L 297 82 L 312 44" />
        <!-- a -->
        <path d="M 326 47 Q 332 44 342 44 L 352 44 Q 364 44 364 56 L 364 82" />
        <path d="M 364 62 L 336 62 Q 324 62 324 72 Q 324 82 336 82 L 364 82" />
        <!-- p -->
        <path d="M 380 44 L 380 108 L 368 108" />
        <path d="M 380 44 L 408 44 Q 420 44 420 56 L 420 70 Q 420 82 408 82 L 380 82" />
        <!-- i -->
        <line x1="436" y1="44" x2="436" y2="82" />
        <line x1="436" y1="21" x2="436" y2="25" />
        <!-- p -->
        <path d="M 454 44 L 454 108 L 442 108" />
        <path d="M 454 44 L 482 44 Q 494 44 494 56 L 494 70 Q 494 82 482 82 L 454 82" />
        <!-- r -->
        <path d="M 510 82 L 510 44" />
        <path d="M 510 58 Q 510 44 524 44 L 538 44 L 538 54" />
        <!-- o -->
        <rect x="550" y="44" width="44" height="38" rx="12" />
        <!-- j -->
        <path d="M 612 44 L 612 100 Q 612 110 600 110 L 590 110" />
        <line x1="612" y1="21" x2="612" y2="25" />
        <!-- e -->
        <path d="M 628 63 L 668 63 L 668 55 Q 668 44 656 44 L 640 44 Q 628 44 628 56 L 628 70 Q 628 82 640 82 L 666 82" />
        <!-- c -->
        <path d="M 720 49 Q 714 44 704 44 L 692 44 Q 680 44 680 56 L 680 70 Q 680 82 692 82 L 720 82" />
        <!-- t -->
        <path d="M 754 18 L 754 70 Q 754 82 768 82 L 790 82" />
        <line x1="736" y1="34" x2="772" y2="34" />
      </g>
    </mask>
  </defs>

  <rect x="0" y="0" width="820" height="128" fill={color} mask={`url(#${maskId})`} />
</svg>

<style>
  .yugo-wordmark {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
</style>
