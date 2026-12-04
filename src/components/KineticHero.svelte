<script lang="ts">
  import Nostalgia3DStage from './Nostalgia3DStage.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();
</script>

<Nostalgia3DStage {baseUrl} />
