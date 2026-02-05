import type { MapPoint, MapPolyline } from '@uni-helper/uni-app-types'

// 📌 腾讯地图路线规划接口返回数据
// {
//   status: 0,                  // 状态码，0 表示成功
//   message: "Success",         // 状态信息
//   result: {                   // 实际结果
//     routes: [ ... ],          // 路线数组（通常只有一条）
//     request_id: "..."         // 请求 ID（可用于追踪）
//   }
// }

// {
//   distance: 19893,            // 总距离（单位：米）
//   duration: 31,               // 预估时长（分钟）
//   mode: "DRIVING",            // 模式：DRIVING(驾车)/WALKING/BICYCLING等
//   restriction: { status: 1 }, // 限行情况
//   polyline: [...],            // 路线坐标点（经纬度差值压缩数组）
//   steps: [ ... ],             // 每一步的导航指令（用于文字提示）
//   taxi_fare: { fare: 43 },    // 预估打车费
//   toll: 0,                    // 过路费
//   traffic_light_count: 8,     // 红绿灯数量
//   tags: ["NARROW"]            // 标签：窄路、限速等
// }
// const center = ref({ latitude: 39.65, longitude: 119.18 })
// const polyline = ref<any[]>([])
// const markers = ref<any[]>([])

// polyline.value = [
//   {
//     points,
//     color: '#4285F4',
//     width: 6
//   }
// ]

// markers.value = [
//   {
//     id: 1,
//     latitude: start.latitude,
//     longitude: start.longitude,
//     title: '起点',
//     iconPath: '/static/start.png',
//     width: 32,
//     height: 32
//   },
//   {
//     id: 2,
//     latitude: end.latitude,
//     longitude: end.longitude,
//     title: '终点',
//     iconPath: '/static/end.png',
//     width: 32,
//     height: 32
//   }
// ]

// center.value = points[Math.floor(points.length / 2)]

// const start = { latitude: 39.70965281952085, longitude: 119.16316498400636 }
// const end = { latitude: 39.56065060068501, longitude: 119.18806530749475 }

// 解码腾讯 polyline 差值数组（位置数组）
export const decodePolyline = (polyline: number[]) => {
  const result: MapPoint[] = []
  for (let i = 2; i < polyline.length; i++) {
    const prev = polyline[i - 2] ?? 0
    const curr = polyline[i] ?? 0
    polyline[i] = prev + curr / 1000000
  }
  for (let i = 0; i < polyline.length; i += 2) {
    const lat = polyline[i] ?? 0
    const lng = polyline[i + 1] ?? 0

    result.push({
      latitude: lat,
      longitude: lng
    })
  }
  return result
}

export const getRoute = async (start: MapPoint, end: MapPoint) => {
  const res = await uni.request({
    url: 'https://apis.map.qq.com/ws/direction/v1/driving/',
    data: {
      key: 'N3KBZ-IZAWM-LMU6F-6XLGF-4E6JH-GTBN7',
      from: `${start.latitude},${start.longitude}`,
      to: `${end.latitude},${end.longitude}`
    }
  })
  console.log('路线响应:', res.data)
  const data = res.data as any
  if (data.status === 0) {
    const route = data.result.routes[0]
    const points = decodePolyline(route.polyline)
    return points
  } else {
    console.log('腾讯地图路线规划异常~')
    return null
  }
}

/**
 * 蚯蚓线，就是虚线（效果一般）
 * @param points
 * @param segmentLength
 * @returns
 */
export function createDashPolyline(points: MapPoint[], segmentLength = 10) {
  const result: MapPolyline[] = []
  let count = 0
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i]
    const p2 = points[i + 1]
    if (!p1 || !p2) continue
    const seg = [p1, p2]
    // 交替：显示 → 隐藏 → 显示 → 隐藏
    if (count % 2 === 0) {
      result.push({
        points: seg,
        color: '#FF0000',
        width: 5,
        arrowLine: false
      })
    }
    count++
  }
  return result
}

const rainbow = [
  '#FF0000',
  '#FF7F00',
  '#FFFF00',
  '#00FF00',
  '#00FFFF',
  '#0000FF',
  '#8B00FF'
]

/**
 * 彩虹线
 * @param points
 * @returns
 */
export function createRainbowPolyline(points: MapPoint[]) {
  const list: MapPolyline[] = []

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i]
    const p2 = points[i + 1]
    if (!p1 || !p2) continue
    list.push({
      points: [p1, p2],
      color: rainbow[i % rainbow.length],
      width: 6,
      arrowLine: false
    })
  }

  return list
}
