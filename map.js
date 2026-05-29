// ============ 地图初始化与行程数据（基于麗枫酒店·陶瓷古玩城店）============

// 行程地点数据
const locations = {
    // 高铁站
    train: {
        day: 'transit', lat: 29.338787, lng: 117.242349,
        name: '景德镇北站', desc: 'Day 1 抵达 / Day 3 返程 · 距酒店约 8km',
        tag: '高铁站', icon: '🚄'
    },
    // 住宿（核心枢纽）
    hotel: {
        day: 'stay', lat: 29.274338, lng: 117.224540,
        name: '麗枫酒店·陶瓷古玩城店',
        desc: '曙光路国际陶瓷广场 · 三天的家',
        tag: '住宿 · 已预订', icon: '🏨'
    },
    // Day 1
    taoxichuan: {
        day: 1, lat: 29.295636, lng: 117.235769,
        name: '陶溪川文创街区',
        desc: 'Day 1 傍晚 · 旧厂房改造，夜市氛围最佳，距酒店打车 8min',
        tag: 'Day1 · 必去', icon: '🎨'
    },
    dinner_d1: {
        day: 1, lat: 29.275922, lng: 117.220484,
        name: '古记·窑火景德菜',
        desc: 'Day 1 晚餐 · 步行 5 分钟即达，瓦罐汤+辣椒炒肉地道',
        tag: 'Day1 · 晚餐', icon: '🍲'
    },
    // Day 2
    pottery: {
        day: 2, lat: 29.295258, lng: 117.237274,
        name: '陶公塾·烧客乐烧 (陶艺体验)',
        desc: 'Day 2 下午 · 陶溪川园区内，6人小班空调房',
        tag: 'Day2 · 重点', icon: '🏺'
    },
    taoyangli: {
        day: 2, lat: 29.300295, lng: 117.204313,
        name: '陶阳里历史文化街区',
        desc: 'Day 2 傍晚 · 老厂瓷坊改造，避开人潮的小众选择',
        tag: 'Day2 · 漫游', icon: '🏘️'
    },
    dinner_d2: {
        day: 2, lat: 29.299680, lng: 117.205820,
        name: '瓷宴·景德官府菜 (陶阳里店)',
        desc: 'Day 2 晚餐 · 街区内本地菜，步行 3 分钟到茶馆',
        tag: 'Day2 · 晚餐', icon: '🍚'
    },
    teahouse: {
        day: 2, lat: 29.296828, lng: 117.207490,
        name: '老舍茶馆 (陶阳里店)',
        desc: 'Day 2 夜话 · 饭后步行 3 分钟即达，开到 22:30',
        tag: 'Day2 · 夜话', icon: '🍵'
    },
    // Day 3
    yuyao: {
        day: 3, lat: 29.296595, lng: 117.207121,
        name: '景德镇御窑博物馆',
        desc: 'Day 3 上午 · 红砖建筑+冷气，需提前预约',
        tag: 'Day3 · 必看', icon: '🏛️'
    },
    lunch_d3: {
        day: 3, lat: 29.292917, lng: 117.207306,
        name: '回家吃饭·景德家常菜',
        desc: 'Day 3 中午 · 御窑博物馆旁，地道家常菜',
        tag: 'Day3 · 午餐', icon: '🍜'
    }
};

// 每日路线（以酒店为起点终点）
const dayRoutes = {
    1: ['train', 'hotel', 'taoxichuan', 'dinner_d1', 'hotel'],
    2: ['hotel', 'pottery', 'taoyangli', 'dinner_d2', 'teahouse', 'hotel'],
    3: ['hotel', 'yuyao', 'lunch_d3', 'hotel', 'train']
};

// 每日颜色
const dayColors = {
    1: '#1e4d8c',
    2: '#C73E3A',
    3: '#7A8B5C',
    stay: '#A0826D',
    transit: '#666',
    all: '#A0826D'
};

let map = null;
let markerLayer = null;
let routeLayer = null;

// 创建自定义 DivIcon 标记
function createDivIcon(loc) {
    const color = loc.day === 'stay' ? dayColors.stay
        : loc.day === 'transit' ? dayColors.transit
        : dayColors[loc.day];
    const isHotel = loc === locations.hotel;
    const sizeClass = isHotel ? 'pin-big' : '';
    const html = `
        <div class="leaflet-pin ${sizeClass}" style="--pin-color:${color};">
            <div class="leaflet-pin-body">
                <span class="leaflet-pin-emoji">${loc.icon}</span>
            </div>
            <div class="leaflet-pin-tail"></div>
            ${isHotel ? '<div class="pin-pulse"></div>' : ''}
        </div>
    `;
    return L.divIcon({
        className: 'leaflet-custom-marker',
        html: html,
        iconSize: isHotel ? [50, 60] : [40, 50],
        iconAnchor: isHotel ? [25, 58] : [20, 48],
        popupAnchor: [0, -45]
    });
}

// 初始化地图
function initMap() {
    if (typeof L === 'undefined') {
        renderFallbackMap();
        return;
    }

    // 以酒店为中心
    map = L.map('map', {
        center: [29.285, 117.220],
        zoom: 14,
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: true
    });

    // 高德地图瓦片
    L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
        subdomains: ['1', '2', '3', '4'],
        attribution: '© 高德地图',
        maxZoom: 18,
        minZoom: 3
    }).addTo(map);

    renderMarkers('all');
}

// 渲染指定日期的标记和路线
function renderMarkers(day) {
    if (!map) return;

    if (markerLayer) { map.removeLayer(markerLayer); markerLayer = null; }
    if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }

    const showAll = day === 'all';
    let visibleKeys;
    if (showAll) {
        visibleKeys = Object.keys(locations);
    } else {
        visibleKeys = [...new Set(dayRoutes[day] || [])];
    }

    // 创建标记
    const markers = visibleKeys.map(key => {
        const loc = locations[key];
        const marker = L.marker([loc.lat, loc.lng], {
            icon: createDivIcon(loc),
            riseOnHover: true,
            zIndexOffset: key === 'hotel' ? 1000 : 0
        });
        const popupContent = `
            <div class="map-info-window">
                <h4>${loc.icon} ${loc.name}</h4>
                <p>${loc.desc}</p>
                <span class="info-tag">${loc.tag}</span>
            </div>
        `;
        marker.bindPopup(popupContent, {
            offset: [0, -10],
            closeButton: true,
            className: 'leaflet-info-popup'
        });
        return marker;
    });
    markerLayer = L.layerGroup(markers).addTo(map);

    // 绘制路线
    if (!showAll && dayRoutes[day]) {
        const path = dayRoutes[day].map(k => [locations[k].lat, locations[k].lng]);
        routeLayer = L.polyline(path, {
            color: dayColors[day],
            weight: 4,
            opacity: 0.85,
            lineCap: 'round',
            lineJoin: 'round',
            dashArray: '8, 6'
        }).addTo(map);

        map.fitBounds(routeLayer.getBounds(), { padding: [60, 60] });
    } else {
        const allBounds = L.latLngBounds(
            Object.values(locations).map(loc => [loc.lat, loc.lng])
        );
        map.fitBounds(allBounds, { padding: [60, 60] });
    }
}

// 备用方案
function renderFallbackMap() {
    const el = document.getElementById('map');
    if (!el) return;
    el.innerHTML = `
        <div class="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-porcelain to-cream p-8 text-center">
            <i class="ri-map-2-line text-6xl text-qinghua mb-4"></i>
            <h3 class="text-xl font-bold text-qinghua mb-2">行程地图加载中...</h3>
            <p class="text-sm text-ink/60 mb-6">如未显示，请检查网络</p>
            <div class="grid grid-cols-2 gap-3 max-w-md w-full text-left">
                ${Object.values(locations).map(loc => `
                    <div class="bg-white p-3 rounded-lg shadow-sm">
                        <span class="text-2xl">${loc.icon}</span>
                        <p class="font-bold text-sm">${loc.name}</p>
                        <p class="text-xs text-ink/50">${loc.tag}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// 切换日期按钮 & 概览卡片跳转
document.addEventListener('DOMContentLoaded', () => {
    initMap();

    document.querySelectorAll('.map-day-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.map-day-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const day = btn.dataset.mapDay;
            renderMarkers(day === 'all' ? 'all' : parseInt(day));
        });
    });

    document.querySelectorAll('.day-preview').forEach(card => {
        card.addEventListener('click', () => {
            const day = card.dataset.day;
            const target = document.getElementById(`day${day}`);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
});
