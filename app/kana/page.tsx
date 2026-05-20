import { Suspense } from "react";
import { KanaTableView } from "@/components/kana/table-view";

export default function KanaTablePage() {
  return (
    <Suspense fallback={null}>
      <KanaTableView />
    </Suspense>
  );
}
