// Shared navigation and intentionally separate view/click events.
(function () {
    const header = document.getElementById("header");
    if (header) {
        const onScroll = () => header.classList.toggle("solid", window.scrollY > 20);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
    }

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    if (menuToggle && navLinks) {
        const mobile = window.matchMedia("(max-width: 680px)");
        const setMenu = (open, returnFocus = false) => {
            if (returnFocus) menuToggle.focus();
            navLinks.classList.toggle("open", open);
            menuToggle.classList.toggle("open", open);
            menuToggle.setAttribute("aria-expanded", String(open));
            navLinks.inert = mobile.matches && !open;
        };
        const resetMenu = () => setMenu(false, mobile.matches && navLinks.contains(document.activeElement));
        resetMenu();
        document.documentElement.classList.add("menu-ready");
        mobile.addEventListener("change", resetMenu);
        menuToggle.addEventListener("click", () => {
            const opening = !navLinks.classList.contains("open");
            setMenu(opening);
            if (opening) navLinks.querySelector("a")?.focus();
        });
        navLinks.addEventListener("click", (event) => {
            const link = event.target.closest("a");
            if (!mobile.matches || !link) return;
            const target = new URL(link.href);
            if (target.pathname !== location.pathname || !target.hash) return;
            const destination = document.getElementById(target.hash.slice(1));
            if (destination) {
                destination.setAttribute("tabindex", "-1");
                const returnToToggle = destination.id === "top";
                if (!returnToToggle) destination.focus({ preventScroll: true });
                setMenu(false, returnToToggle);
            } else {
                setMenu(false, true);
            }
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && navLinks.classList.contains("open")) {
                event.preventDefault();
                setMenu(false, true);
            }
        });
        document.addEventListener("focusin", (event) => {
            if (navLinks.classList.contains("open") && !navLinks.contains(event.target) && event.target !== menuToggle) setMenu(false);
        });
    }

    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    const synthetic = /\bDeimos-Collector\//i.test(navigator.userAgent);
    const track = (eventName, props = {}) => {
        if (synthetic || navigator.globalPrivacyControl || typeof window.umami?.track !== "function") return;
        window.umami.track(eventName, { page_path: location.pathname, ...props });
    };

    // Emit a view only on a case-study document, not on a navigation click.
    const projectPage = /^\/projects\/([a-z0-9-]+)\/$/.exec(location.pathname);
    if (projectPage && document.querySelector("main .case")) {
        const recordView = () => track("case_study_viewed", { project_name: projectPage[1] });
        if (document.readyState === "complete") recordView();
        else window.addEventListener("load", recordView, { once: true });
    }

    document.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link) return;
        let url;
        try { url = new URL(link.href, location.href); } catch { return; }

        if (url.pathname === "/Morgan-Bennett-CV.pdf" && url.origin === location.origin) track("cv_download_clicked");
        if (url.protocol === "mailto:") track("email_clicked");
        if (url.origin === location.origin && url.hash === "#contact") track("contact_clicked");
        if (url.hostname === "github.com") track("github_clicked");
        if (url.hostname === "www.linkedin.com") track("linkedin_clicked");

        const project = url.origin === location.origin && /^\/projects\/([a-z0-9-]+)\/$/.exec(url.pathname);
        if (project) track("case_study_clicked", { project_name: project[1] });
        const post = url.origin === location.origin && /^\/posts\/([a-z0-9-]+)\/$/.exec(url.pathname);
        if (post) track("blog_article_clicked", { article: post[1] });
        const products = { "resleeve.marsphobos.com": "resleeve", "score.marsphobos.com": "score" };
        if (Object.prototype.hasOwnProperty.call(products, url.hostname)) track("product_link_clicked", { product: products[url.hostname] });
    });
})();

// Motion is decorative only. Controls and content remain available without scripts or animation.
(function () {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = document.querySelector(".nav-links");
    if (nav) {
        const links = [...nav.querySelectorAll("a")];
        let active = links.find(a => a.getAttribute("aria-current") === "page") || links[0];
        const indicator = document.createElement("span");
        indicator.className = "nav-orbit-indicator";
        indicator.setAttribute("aria-hidden", "true");
        nav.prepend(indicator);
        function position(target) {
            if (!target || window.innerWidth <= 680) { nav.classList.remove("nav-dynamic"); return; }
            const b=target.getBoundingClientRect(), n=nav.getBoundingClientRect();
            indicator.style.width=b.width+"px";
            indicator.style.height=b.height+"px";
            indicator.style.transform="translate("+(b.left-n.left-nav.clientLeft)+"px,"+(b.top-n.top-nav.clientTop)+"px)";
            links.forEach(a=>a.classList.toggle("nav-pill-target",a===target));
            nav.classList.add("nav-dynamic");
        }
        links.forEach(a=>{a.addEventListener("pointerenter",()=>position(a));a.addEventListener("focus",()=>position(a));});
        nav.addEventListener("pointerleave",()=>position(active));
        nav.addEventListener("focusout",e=>{if(!nav.contains(e.relatedTarget))position(active);});
        window.addEventListener("resize",()=>position(active),{passive:true});
        if(document.fonts?.ready)document.fonts.ready.then(()=>position(active));
        position(active);
        requestAnimationFrame(()=>indicator.classList.add("ready"));
    }
    const selector=".section-head,.feature-project,.project-gallery-card,.client-work,.portrait-panel,.personal-copy,.notes-list>a,.contact-shell,.page-head,.anthology-atlas,.project-toolbar,.cards>.card,.profile-card,.story-intro,.profile-achievements,.specialism,.practice-card,.case-hero,.case-main h2,.case-inline-image,.article-path,.case-aside,.pricing-card,.pricing-extras,.article-inner>.meta,.article-inner>h1,.article-body h2,.post-row";
    const elements=[...document.querySelectorAll(selector)].filter(el=>!el.closest(".hero-shell"));
    let observer;
    function show(el){el.classList.remove("motion-waiting");el.classList.add("motion-enter");}
    function reset() {
        observer?.disconnect();
        elements.forEach(el=>el.classList.remove("motion-waiting","motion-enter"));
        if(reduced.matches||!("IntersectionObserver" in window))return;
        observer=new IntersectionObserver(entries=>{
            for(const e of entries)if(e.isIntersecting){show(e.target);observer.unobserve(e.target);}
        },{threshold:0.025,rootMargin:"0px 0px -5% 0px"});
        elements.forEach((el,i)=>{
            if(el.getBoundingClientRect().top>innerHeight)el.classList.add("motion-waiting");
            el.style.setProperty("--motion-delay",Math.min(90,(i%3)*30)+"ms");
            observer.observe(el);
        });
    }
    document.addEventListener("focusin",e=>{const el=e.target.closest(".motion-waiting");if(el)show(el);});
    reduced.addEventListener("change",reset);
    reset();
})();
