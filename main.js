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
