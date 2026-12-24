import { ComponentChildren } from "preact";
import { Head, asset } from "$fresh/runtime.ts";
// import Footer from "../../components/Footer.tsx";

const SITE_NAME = "Pokédex";

const NAV_LINKS = [
  { page: "home", href: "/", label: "Home" },
  { page: "viewer", href: "/viewer", label: "Viewer" },
  { page: "all", href: "/pokemon", label: "All" },
] as const;

export type Props = {
  current?: typeof NAV_LINKS[number]["page"]; // the link to highlight
  children: ComponentChildren;
  title?: string; // shown in the tab before the site name
  name?: string;
  description?: string;
};

export const Layout = ({ children, current, ...customMeta }: Props) => {
  return (
    <>
      <Seo {...customMeta} />
      <header class="site-header">
        <a class="site-name" href="/">
          <span class="site-lens" aria-hidden="true"></span>
          <span class="site-lights" aria-hidden="true"><i /><i /><i /></span>
          {SITE_NAME}
        </a>
        <nav class="site-nav" aria-label="Main">
          {NAV_LINKS.map(({ page, href, label }) => (
            <a
              key={page}
              class={page === current ? "nav-current" : undefined}
              aria-current={page === current ? "page" : undefined}
              href={href}
            >
              {label}
            </a>
          ))}
        </nav>
      </header>
      <main class='h-auto'>
        {children}
        {/* <Footer /> */}
      </main>
    </>
  );
};

const Seo = ({ ...customMeta }) => {
  const meta = {
    title: "",
    description: "",
    type: "website",
    ...customMeta,
  };

  return (
      <Head>
        <title>{meta.title ? `${meta.title} | ${SITE_NAME}` : SITE_NAME}</title>
        <meta content={meta.description} name="description" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="stylesheet" href={asset("/poke.css")} type='text/css' />
        {/* add javascript css what ever you want */}
      </Head>
  );
};
