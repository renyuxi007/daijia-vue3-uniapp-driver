import type { MapPoint } from '@uni-helper/uni-app-types/index'

export const useDriverLinePlan = () => {
  // 📌选择代驾的起始地址和目的地址
  // 计算路线的最小范围（Bounding Box）
  function getRouteBounds(points: MapPoint[]) {
    let minLat = Infinity
    let maxLat = -Infinity
    let minLng = Infinity
    let maxLng = -Infinity

    for (const p of points) {
      minLat = Math.min(minLat, p.latitude)
      maxLat = Math.max(maxLat, p.latitude)
      minLng = Math.min(minLng, p.longitude)
      maxLng = Math.max(maxLng, p.longitude)
    }

    return {
      minLat,
      maxLat,
      minLng,
      maxLng
    }
  }
  // 根据边界框宽高自动计算 scale.value
  function estimateScale(bounds: {
    minLat: number
    maxLat: number
    minLng: number
    maxLng: number
  }) {
    // 经纬度差值
    const latDiff = bounds.maxLat - bounds.minLat
    const lngDiff = bounds.maxLng - bounds.minLng

    // 近似距离（km），1° ≈ 111 km
    const maxDiffKm = Math.max(latDiff, lngDiff) * 111

    // 距离 → scale 对照，可自定义微调
    if (maxDiffKm > 50) return 9 // 城市级
    if (maxDiffKm > 20) return 10
    if (maxDiffKm > 10) return 11
    if (maxDiffKm > 5) return 12
    if (maxDiffKm > 2) return 13
    if (maxDiffKm > 1) return 14
    if (maxDiffKm > 0.5) return 15
    return 16
  }

  return {
    getRouteBounds,
    estimateScale
  }
}
