import { createRouter, createWebHistory } from "vue-router";

declare module "vue-router" {
    interface RouteMeta {
        /** Page title, shown in the browser tab */
        title?: string;
        /** Which navigation menu item is selected */
        section?: string;
        /** Shown without Blip's header and menu (a page that stands in for another application) */
        standalone?: boolean;
    }
}

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: "/",
            name: "start",
            component: () => import("../views/StartView.vue"),
            meta: { title: "Start", section: "start" },
        },
        {
            path: "/applikationer",
            name: "applikationer",
            component: () => import("../views/ApplicationListView.vue"),
            meta: { title: "Applikationer", section: "applikationer" },
        },
        {
            // The grouped view is now a tab on the Applikationer page; old links still work
            path: "/applikationer/per-delsystem",
            redirect: (to) => ({ name: "applikationer", query: { ...to.query, visa: "per-delsystem" } }),
        },
        {
            path: "/applikationer/:id(\\d+)",
            name: "applikation",
            component: () => import("../views/ApplicationDetailView.vue"),
            props: (route) => ({ id: Number(route.params.id) }),
            meta: { title: "Applikation", section: "applikationer" },
        },
        {
            path: "/paket",
            name: "paket",
            component: () => import("../views/PackageListView.vue"),
            meta: { title: "Paket", section: "paket" },
        },
        {
            // Mock of an application's page in another internal system, see utils/internSystem.ts
            path: "/mock/internt-system/applikation/:id(\\d+)",
            name: "mock-internt-system",
            component: () => import("../views/MockInternalSystemView.vue"),
            props: (route) => ({ id: Number(route.params.id) }),
            meta: { title: "Internt system (låtsas)", standalone: true },
        },
        {
            // Mock of a package's page in another internal system, see utils/internSystem.ts
            path: "/mock/internt-system/paket/:id(\\d+)",
            name: "mock-internt-system-paket",
            component: () => import("../views/MockInternalSystemView.vue"),
            props: (route) => ({ id: Number(route.params.id), typ: "paket" }),
            meta: { title: "Internt system (låtsas)", standalone: true },
        },
        {
            path: "/:pathMatch(.*)*",
            name: "not-found",
            component: () => import("../views/NotFoundView.vue"),
            meta: { title: "Sidan finns inte" },
        },
    ],
    scrollBehavior(_to, _from, savedPosition) {
        return savedPosition ?? { top: 0 };
    },
});

router.afterEach((to) => {
    if (to.meta.standalone) {
        document.title = to.meta.title ?? "";
        return;
    }
    document.title = to.meta.title ? `${to.meta.title} – Blip v2-demo` : "Blip v2-demo";
});
