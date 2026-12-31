<script setup lang="ts">
import type { ActionCardItem } from '@/types'
import { computed, ref } from 'vue'
import ActionCard from '@/components/cards/ActionCard.vue'
import { useCardsStore } from '@/store'

const emit = defineEmits<{
  cardAction: [card: ActionCardItem]
}>()

const cardsStore = useCardsStore()
const showAllActive = ref(false)
const showDoneList = ref(false)
const displayedCards = computed(() => showAllActive.value ? cardsStore.activeCards : cardsStore.visibleCards)
</script>

<template>
  <view class="box-border w-full px-3 pb-4 pt-3">
    <view class="mb-3 flex items-center justify-between px-1">
      <text class="text-sm text-gray-900 font-semibold">今天要办的事</text>
      <text class="text-xs text-gray-400">共 {{ cardsStore.activeCards.length }} 件</text>
    </view>

    <!-- 最多展示 3 张，按紧急程度排；超出折叠为“还有 N 件” -->
    <ActionCard
      v-for="(card, index) in displayedCards"
      :key="card.id"
      :card="card"
      :last="index === displayedCards.length - 1"
      @action="(c) => emit('cardAction', c)"
    />

    <view
      v-if="cardsStore.activeCards.length === 0"
      class="border border-gray-100 rounded-2xl bg-white p-6 text-center text-xs text-gray-400"
    >
      <text>今天暂无待办事项，按住底部语音条直接向小运提问</text>
    </view>

    <view
      v-if="cardsStore.overflowCount > 0"
      class="mt-1 py-2 text-center text-xs text-blue-600 font-medium"
      @click="showAllActive = !showAllActive"
    >
      <text>{{ showAllActive ? '收起多余事项 ▴' : `还有 ${cardsStore.overflowCount} 件 ▾` }}</text>
    </view>

    <!-- 今天已办折叠行 -->
    <view class="mt-3">
      <view
        class="flex items-center justify-between border border-gray-100 rounded-xl bg-white/80 px-3.5 py-2.5"
        @click="showDoneList = !showDoneList"
      >
        <text class="text-xs text-gray-500">今天已办 {{ cardsStore.doneCards.length }} 件</text>
        <text class="text-xs text-gray-400">{{ showDoneList ? '收起 ▴' : '查看 ›' }}</text>
      </view>

      <view
        v-if="showDoneList && cardsStore.doneCards.length > 0"
        class="mt-2"
      >
        <view
          v-for="(done, index) in cardsStore.doneCards"
          :key="done.id"
          class="flex items-center justify-between border border-gray-100 rounded-xl bg-white/70 px-3 py-2"
          :class="index < cardsStore.doneCards.length - 1 ? 'mb-2' : ''"
        >
          <text class="min-w-0 flex-1 truncate text-xs text-gray-600">{{ done.title }}</text>
          <text class="ml-2 shrink-0 text-2xs text-green-600">{{ done.statusText || '已办' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>
