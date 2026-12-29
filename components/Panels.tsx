import { BagDrawer, type Pick4 } from "./BagDrawer";
import { MenuPanel } from "./MenuPanel";
import { QuickAdd } from "./QuickAdd";
import { ReelsViewer, type ReelItem } from "./ReelsViewer";
import { SavedDrawer } from "./SavedDrawer";
import { SearchSheet } from "./SearchSheet";

/** Every layer that can open over any page. */
export const Panels = ({ picks, reels }: { picks: Pick4[]; reels: ReelItem[] }) => <><MenuPanel /><BagDrawer picks={picks} /><SavedDrawer /><SearchSheet /><QuickAdd /><ReelsViewer reels={reels} /></>;
