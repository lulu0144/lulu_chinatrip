// ============ 页面交互逻辑 ============

// 1. 顶部导航滚动效果
const topNav = document.getElementById('topNav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
        topNav.classList.add('scrolled');
    } else {
        topNav.classList.remove('scrolled');
    }
});

// 2. 滚动淡入动画
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
};

const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// 给关键元素加上 fade-in
document.addEventListener('DOMContentLoaded', () => {
    const fadeTargets = document.querySelectorAll(
        '.overview-card, .day-preview, .timeline-item, .hotel-card, .room-card, .course-card, .tip-card, .day-header'
    );
    fadeTargets.forEach((el, idx) => {
        el.classList.add('fade-in');
        // 错开动画
        el.style.transitionDelay = `${(idx % 6) * 0.08}s`;
        fadeObserver.observe(el);
    });
});

// 3. 平滑滚动锚点 (额外保险，浏览器原生 + 偏移修正)
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (target) {
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - 60;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

// 4. Checklist 本地保存
document.addEventListener('DOMContentLoaded', () => {
    const checks = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    checks.forEach((c, idx) => {
        const key = `jdz-checklist-${idx}`;
        // 恢复
        if (localStorage.getItem(key) === '1') {
            c.checked = true;
        }
        c.addEventListener('change', () => {
            localStorage.setItem(key, c.checked ? '1' : '0');
        });
    });
});
