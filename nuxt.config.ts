// https://nuxt.com/docs/api/configuration/nuxt-config
import { resolve } from "pathe";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineNuxtConfig({
  app: {
    head: {
      title: "Epilepsy.Science - Advancing Epilepsy Research Worldwide",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          hid: "description",
          name: "description",
          content: "Progressing Epilepsy research around the globe",
        },
        {
          hid: "keywords",
          name: "keywords",
          content:
            "Epilepsy, University of Pennsylvania, Harvard University, University of Pennsylvania Hospital, Massachusetts General Hospital",
        },
        // default social cards information for site sharing url's
        { hid: "og:type", property: "og:type", content: "website" },
        { hid: "og:title", property: "og:title", content: "Epilepsy.Science" },
        {
          hid: "og:description",
          property: "og:description",
          content: "Advancing Epilepsy Research through Open Science",
        },
        {
          hid: "og:image",
          property: "og:image",
          content:
            "https://images.ctfassets.net/erzgaqq17mnz/345fVGDnYBlv0uRyzH8lSp/17ccdd88df9e86718e2e38c1c78f1839/epilepsy-science-short-logo.svg",
        },
        {
          hid: "og:image:secure_url",
          property: "og:image:secure_url",
          content:
            "https://images.ctfassets.net/erzgaqq17mnz/345fVGDnYBlv0uRyzH8lSp/17ccdd88df9e86718e2e38c1c78f1839/epilepsy-science-short-logo.svg",
        },
        {
          hid: "og:url",
          property: "og:url",
          content: process.env.ROOT_URL || "https://epilepsy.science",
        },
        { hid: "t-type", name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@epilepsy_science" },
        { name: "twitter:title", content: "Epilepsy.Science" },
        {
          name: "twitter:image",
          content:
            "https://images.ctfassets.net/erzgaqq17mnz/345fVGDnYBlv0uRyzH8lSp/17ccdd88df9e86718e2e38c1c78f1839/epilepsy-science-short-logo.svg",
        },
        {
          name: "twitter:description",
          content: "Advancing Epilepsy Research through Open Science",
        },
        {
          hid: "google-site-verification",
          name: "google-site-verification",
          content: "wim-FZOyN17pJet9TA8sQYZ-J6iMg1unI5YtANDP6sg",
        },
      ],
      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/favicon.svg",
        },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css?family=Asap:400,400i,500,600,700&display=swap",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap",
        },
      ],
    },
  },

  modules: [
    "nuxt-svgo",
    "@pinia/nuxt",
    "@nuxtjs/sitemap",
  ],

  components: [
    {
      path: "~/components",
      pathPrefix: false,
    },
  ],

  // Vite is rolldown-vite (package.json resolutions): with Rollup, the
  // notebook pages run the build out of Heroku's memory (~2.5 GB heap).
  // Their heavy parts are .client components (components/Notebooks), kept
  // out of the server build for the same reason.
  vite: {
    define: {
      "window.global": {},
    },
    css: {
      preprocessorOptions: {
        scss: {
          // Add partials under this
          api: "modern-compiler",
          additionalData: '@use "@/assets/scss/_variables.scss" as *;',
        },
      },
    },
    resolve: {
      // One copy of what this app and @pennsieve/notebooks share.
      dedupe: [
        "vue",
        "vue-router",
        "element-plus",
        "@element-plus/icons-vue",
        "dompurify",
        "marked",
        "ramda",
      ],
    },
    optimizeDeps: {
      exclude: ["@duckdb/duckdb-wasm"],
      // @pennsieve-viz/core is listed so it isn't discovered lazily, which re-optimizes
      // deps mid-session and loads a second pinia instance (no active pinia).
      include: ["@pennsieve-viz/core"],
    },
  },

  // Notebooks and signing in run in the browser only: they hold the
  // visitor's session (@pennsieve/notebooks, Amplify).
  routeRules: {
    "/sign-in": { ssr: false },
    "/notebooks": { ssr: false },
    "/notebooks/**": { ssr: false },
  },

  hooks: {
    // @pennsieve/notebooks' Jupyter client (@jupyterlab/services) expects
    // Node's util, process and Buffer in the browser.
    "vite:extendConfig"(config, { isClient }) {
      if (isClient) {
        config.plugins.push(
          nodePolyfills({ include: ["util"], globals: { process: true, Buffer: true } })
        );
      }
    },
    "pages:extend"(pages) {
      pages.push(
        {
          name: "version",
          path: "/datasets/:datasetId/version/:version",
          file: resolve("./pages/datasets/[datasetId].vue"),
        }
      );
    },
  },

  runtimeConfig: {
    public: {
      discover_api_host:
        process.env.PENNSIEVE_DISCOVER_API_HOST ||
        "https://api.pennsieve.io/discover",
      CTF_SPACE_ID: process.env.CTF_SPACE_ID,
      CTF_CDA_ACCESS_TOKEN: process.env.CTF_CDA_ACCESS_TOKEN,
      CTF_CPA_ACCESS_TOKEN: process.env.CTF_CPA_ACCESS_TOKEN,
      CTF_API_HOST: process.env.CTF_API_HOST || "cdn.contentful.com",
      ctf_pedquest_about_page_id: "2GgKi7i5bruGNdLTrIBV7t",
      ctf_pedquest_collaborator_details: "1tbeLijAKo4toaZoyOLkTu",
      portal_api:
        process.env.PORTAL_API_HOST || "https://sparc-api.herokuapp.com",
      ALGOLIA_API_KEY: process.env.ALGOLIA_API_KEY,
      ALGOLIA_APP_ID: process.env.ALGOLIA_APP_ID,
      ALGOLIA_INDEX: process.env.ALGOLIA_INDEX || "epilepsy_science_index",
      // download-service builds zips of up to 10 GB; above, the agent.
      max_download_size: parseInt(
        process.env.MAX_DOWNLOAD_SIZE || "10000000000"
      ),
      ROOT_URL: process.env.ROOT_URL || "https://epilepsy.science",
      INTERNAL_TRAFFIC_KEY:
        process.env.INTERNAL_TRAFFIC_KEY || "internal_traffic",
      INTERNAL_TRAFFIC_VALUE: process.env.INTERNAL_TRAFFIC_VALUE || "internal",
      userPoolId: process.env.USER_POOL_ID || "us-east-1_b1NyxYcr0",
      userPoolWebClientId:
        process.env.USER_POOL_WEB_CLIENT_ID || "670mo7si81pcc3sfub7o1914d8",
      pennsieve_api_host: process.env.PENNSIEVE_API_HOST || "https://api.pennsieve.io",
      api2_host: process.env.PENNSIEVE_API2_HOST || "https://api2.pennsieve.io",
      packages_api_host: process.env.PACKAGES_API_HOST || "https://api2.pennsieve.io/packages",
      // The anonymous public downloads API (https://downloads.pennsieve.io):
      // file links, zips and selections without signing in. Empty means
      // downloads.<domain> beside api2.<domain>.
      download_public_host: process.env.PENNSIEVE_DOWNLOAD_PUBLIC_HOST || "",
      workspace_app_host:
        process.env.PENNSIEVE_WORKSPACE_APP_HOST || "https://app.pennsieve.io",
      // The Epilepsy.Science repository in Pennsieve's publishing service,
      // which dataset proposals are submitted to
      proposal_repository_node_id:
        process.env.PENNSIEVE_PROPOSAL_REPOSITORY_NODE_ID || "N:organization:f921dd34-f0f3-417a-bbe6-23f71020146f",
      deploy_env: process.env.DEPLOY_ENV || "prod",
      // Google Analytics 4 (plugins/gtag.client.js). Production's property by
      // default; other environments set their own or load none.
      ga_measurement_id:
        process.env.GA_MEASUREMENT_ID ??
        ((process.env.DEPLOY_ENV || "prod") === "prod" ? "G-3GNVTV9JKL" : ""),
      orthogonal_viewer_url:
        process.env.PENNSIEVE_ORTHOGONAL_VIEWER_URL ||
        "https://orthogonal-viewer.pennsieve.io",
    },
  },

  /*
   ** Add global CSS styles under this
   */
  css: [
    "@/assets/base.scss",
    "@/assets/scss/_utilities.scss",
    "@/assets/scss/_brand.scss",
    "@/assets/design-system-overrides.scss",
    "@/assets/new-design-base.scss",
    "@/assets/viewer.scss",
    "@/assets/element-ui-accordion-overrides.scss",
    "@/assets/element-ui-carousel-overrides.scss",
    "@/assets/element-ui-pagination-overrides.scss",
    "@/assets/element-ui-popover-overrides.scss",
    "pennsieve-ui-library/dist/pennsieve-ui-library.css",
  ],

  sitemap: {
    xslColumns: [{ label: "URL", width: "100%" }],
  },

  sourcemap: {
    server: false,
    client: false,
  },

  compatibilityDate: "2025-04-30",
});
