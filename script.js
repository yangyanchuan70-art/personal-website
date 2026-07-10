/* ============================================
   杨艳川个人主页 - 交互脚本
   ============================================ */

(function () {
    "use strict";

    /* ---------- DOM 元素 ---------- */
    const navbar = document.getElementById("navbar");
    const navToggle = document.getElementById("navToggle");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-link");
    const backToTop = document.getElementById("backToTop");
    const scrollProgress = document.getElementById("scrollProgress");
    const sections = document.querySelectorAll("section[id]");
    const reveals = document.querySelectorAll(".reveal");
    const skillCards = document.querySelectorAll(".skill-card");
    const statNumbers = document.querySelectorAll(".stat-number");

    /* ---------- 创建移动端遮罩 ---------- */
    const navOverlay = document.createElement("div");
    navOverlay.className = "nav-overlay";
    document.body.appendChild(navOverlay);

    /* ---------- 导航栏滚动效果 ---------- */
    function handleNavbarScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // 导航栏背景
        if (scrollTop > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }

        // 返回顶部按钮
        if (scrollTop > 400) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }

        // 滚动进度条
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgress.style.width = progress + "%";
    }

    /* ---------- 移动端菜单 ---------- */
    function toggleMenu() {
        navToggle.classList.toggle("active");
        navMenu.classList.toggle("active");
        navOverlay.classList.toggle("active");
        document.body.style.overflow = navMenu.classList.contains("active") ? "hidden" : "";
    }

    function closeMenu() {
        navToggle.classList.remove("active");
        navMenu.classList.remove("active");
        navOverlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    navToggle.addEventListener("click", toggleMenu);
    navOverlay.addEventListener("click", closeMenu);

    // 点击导航链接后关闭移动端菜单
    navLinks.forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });

    /* ---------- 返回顶部 ---------- */
    backToTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /* ---------- 导航高亮（当前可视区域） ---------- */
    function highlightNav() {
        const scrollPos = window.pageYOffset + 120;
        let current = "";

        sections.forEach(function (section) {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollPos >= top && scrollPos < top + height) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach(function (link) {
            link.classList.remove("active");
            if (link.getAttribute("href") === "#" + current) {
                link.classList.add("active");
            }
        });
    }

    /* ---------- 滚动触发动画 ---------- */
    const observerOptions = {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px"
    };

    const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");

                // 技能卡触发进度条动画
                if (entry.target.classList.contains("skill-card")) {
                    entry.target.classList.add("animate");
                }

                // 数字计数动画
                if (entry.target.classList.contains("stat-card")) {
                    const numEl = entry.target.querySelector(".stat-number");
                    if (numEl && !numEl.dataset.counted) {
                        animateNumber(numEl);
                        numEl.dataset.counted = "true";
                    }
                }

                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    reveals.forEach(function (el) {
        revealObserver.observe(el);
    });

    /* ---------- 数字计数动画 ---------- */
    function animateNumber(el) {
        const target = el.getAttribute("data-target");
        const isText = el.getAttribute("data-text") === "true";
        const suffix = el.getAttribute("data-suffix") || "";

        if (isText) {
            el.textContent = target;
            return;
        }

        const targetNum = parseInt(target, 10);
        if (isNaN(targetNum)) {
            el.textContent = target;
            return;
        }

        const duration = 1600;
        const startTime = performance.now();

        function update(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutQuart 缓动
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = Math.round(targetNum * eased);
            el.textContent = current + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = targetNum + suffix;
            }
        }

        requestAnimationFrame(update);
    }

    /* ---------- 技能卡悬停 3D 倾斜 ---------- */
    skillCards.forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform =
                "translateY(-6px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg)";
        });

        card.addEventListener("mouseleave", function () {
            card.style.transform = "";
        });
    });

    /* ---------- 平滑滚动（兼容旧浏览器） ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener("click", function (e) {
            const href = this.getAttribute("href");
            if (href === "#" || href.length < 2) return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offset = 70;
                const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: top, behavior: "smooth" });
            }
        });
    });

    /* ---------- Hero 打字效果（标题副标题） ---------- */
    const heroGreeting = document.querySelector(".hero-greeting");
    if (heroGreeting) {
        const text = heroGreeting.textContent;
        heroGreeting.textContent = "";
        heroGreeting.style.opacity = "1";
        let i = 0;

        function typeWriter() {
            if (i < text.length) {
                heroGreeting.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 60);
            }
        }

        setTimeout(typeWriter, 400);
    }

    /* ---------- 统一滚动监听（节流） ---------- */
    let ticking = false;

    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                handleNavbarScroll();
                highlightNav();
                ticking = false;
            });
            ticking = true;
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- 初始化 ---------- */
    handleNavbarScroll();
    highlightNav();

    /* ---------- 页面加载完成淡入 ---------- */
    window.addEventListener("load", function () {
        document.body.classList.add("loaded");
        // 触发首屏 reveal
        const heroReveals = document.querySelectorAll(".hero .reveal");
        heroReveals.forEach(function (el, idx) {
            setTimeout(function () {
                el.classList.add("visible");
            }, idx * 150);
        });
    });

    /* ---------- ESC 关闭菜单 ---------- */
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && navMenu.classList.contains("active")) {
            closeMenu();
        }
    });

})();
