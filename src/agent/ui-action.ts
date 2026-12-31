import type { UiActionPayload } from './protocol'

export function executeUiAction(payload: UiActionPayload): Promise<void> {
  return new Promise((resolve, reject) => {
    if (payload.action === 'navigateTo') {
      uni.navigateTo({
        url: payload.url,
        success: () => resolve(),
        fail: err => reject(err),
      })
      return
    }

    if (payload.action === 'navigateToMiniProgram') {
      uni.navigateToMiniProgram({
        appId: payload.appId,
        path: payload.path,
        extraData: payload.extraData,
        success: () => resolve(),
        fail: err => reject(err),
      })
      return
    }

    resolve()
  })
}
