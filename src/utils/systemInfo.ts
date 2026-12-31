export function getSafeAreaTop(): number {
  try {
    const sys = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    return sys.statusBarHeight || 20
  }
  catch {
    return 20
  }
}
