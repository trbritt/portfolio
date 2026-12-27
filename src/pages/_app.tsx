import "../../design/tokens.css";
import "../../design/kit.css";
import "@/styles/site.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import mark from "../../design/mark.json";
import { person } from "@/content";

const title = `${person.name}, ${person.degree}`;
const description = person.sentence;

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>{`${title} \u00b7 ${person.line.join("")}`}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <meta name="theme-color" content={mark.ground} />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preload" href="/fonts/obel-mono/ObelMono-VF.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="canonical" href={person.site} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={person.site} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={`${person.site}/og.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
