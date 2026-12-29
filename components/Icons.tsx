import type { SVGProps } from "react";

const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export type IconName = "home" | "shop" | "search" | "heart" | "heart-fill" | "user" | "bag" | "menu" | "back" | "close" | "plus" | "minus" | "sliders" | "chevron" | "check" | "truck" | "return" | "cash" | "chat" | "phone" | "hide" | "needle" | "infinity" | "arrow" | "arrow-up" | "trash" | "hanger" | "pause" | "play";

export function Icon({ name, ...p }: { name: IconName } & SVGProps<SVGSVGElement>) {
  const paths: Record<IconName, React.ReactNode> = {
    home: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z" />,
    shop: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
    heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z" />,
    "heart-fill": <path fill="currentColor" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z" />,
    user: <><circle cx="12" cy="8.500" r="3.500" /><path d="M5 20c.7-3.600 3.500-5.500 7-5.500s6.300 1.900 7 5.500" /></>,
    bag: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6.500a3 3 0 0 1 6 0V8" /></>,
    menu: <path d="M4 8h16M4 16h10" />,
    back: <path d="M15 5l-7 7 7 7" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    sliders: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5" />,
    chevron: <path d="m8 10 4 4 4-4" />,
    check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
    truck: <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a1.500 1.500 0 1 0 0-.1M17 19a1.500 1.500 0 1 0 0-.1" />,
    return: <path d="M5 12a7 7 0 1 1 2.100 5M5 12V7m0 5h5" />,
    chat: <path d="M5 5h14v11H10l-5 4z" />,
    phone: <path d="M6 4h3l1.5 4.500-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z" />,
    hide: <path d="M8 3c1 2 7 2 8 0l4 3-2 3v6l2 3-4 3c-1-2-7-2-8 0l-4-3 2-3V9L4 6z" />,
    needle: <path d="M4 20 16.500 7.500M15 6c1.500-3 6-2 5 1s-4 3-4.500 1.500" />,
    infinity: <path d="M12 12c-2-2.500-3-4-5.500-4a4 4 0 0 0 0 8c2.500 0 3.500-1.500 5.500-4s3-4 5.500-4a4 4 0 0 1 0 8c-2.500 0-3.500-1.500-5.500-4z" />,
    cash: <><rect x="3" y="7" width="18" height="10" /><circle cx="12" cy="12" r="2.500" /></>,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    "arrow-up": <path d="M7 17 17 7M9 7h8v8" />,
    trash: <path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 10.500v6M13.500 10.500v6" />,
    hanger: <path d="M12 9.500V8.200c1.300-.300 2-1.100 2-2.100A2 2 0 0 0 10 6M12 9.500l8.500 6.200c1 .8.500 2.300-.8 2.300H4.300c-1.300 0-1.800-1.500-.8-2.300z" />,
    pause: <path d="M9 6v12M15 6v12" />,
    play: <path fill="currentColor" d="M8 5.500l10 6.500-10 6.500z" />,
  };
  return <svg {...base} {...p}>{paths[name]}</svg>;
}
