<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AppIcon from '../atoms/AppIcon.vue'

const props = defineProps({ role: { type: Object, required: true }, activeId: String })
const emit = defineEmits(['more'])
const route = useRoute()

const visibleItems = computed(() =>
  props.role.items.length > 5 ? props.role.items.slice(0, 4) : props.role.items
)

const moreItems = computed(() =>
  props.role.items.length > 5 ? props.role.items.slice(4) : []
)

const isActive = (item) =>
  route.path === item.to || route.path.startsWith(item.to + '/')

const hasMoreActive = computed(() => moreItems.value.some(isActive))
</script>

<template>
  <nav class="bottomnav" aria-label="Navigasi bawah">
    <ul>
      <li v-for="item in visibleItems" :key="item.id">
        <RouterLink
          :to="item.to"
          :aria-current="isActive(item) ? 'page' : undefined"
          :data-active="item.id === activeId"
        >
          <span class="bottomnav__icon">
            <AppIcon :name="item.icon" :size="20" />
          </span>
          {{ item.shortLabel }}
        </RouterLink>
      </li>
      <li v-if="role.items.length > 5">
        <button type="button" :data-active="hasMoreActive" @click="emit('more')">
          <span class="bottomnav__icon">
            <AppIcon name="MoreHorizontal" :size="20" />
          </span>
          Lainnya
        </button>
      </li>
    </ul>
  </nav>
</template>