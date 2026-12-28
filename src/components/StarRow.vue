<template>
  <span class="stars" :role="of === 3 ? 'img' : 'presentation'" :aria-label="of === 3 ? $t('map.stars', { n }) : null">
    <svg v-for="i in of" :key="i" :width="size" :height="size" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z" :fill="i <= n ? '#ffc93f' : '#c9d6d8'" :stroke="i <= n ? '#a8611d' : '#8fa3a8'" stroke-width="1.6" stroke-linejoin="round" /></svg>
  </span>
</template>
<script setup>defineProps({ n: { type: Number, default: 0 }, size: { type: Number, default: 18 }, of: { type: Number, default: 3 } })</script>
