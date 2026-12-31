<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('[miniprogram-agent] App Launch')
})

onShow(() => {
  console.log('[miniprogram-agent] App Show')
})

onHide(() => {
  console.log('[miniprogram-agent] App Hide')
})
</script>

<style lang="scss">
page {
  background-color: #f5f7fa;
  color: #1f2937;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
}
</style>
