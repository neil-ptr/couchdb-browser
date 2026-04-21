"use client";
import { MainPane } from "@/components/DbBrowserContent";
import { ResizablePane } from "@/components/ResizablePane";
import { SideBar } from "@/components/SideBar";

export default function Browse() {
  return (
    <main className="w-full h-full flex">
      <ResizablePane initialSize={300} minSize={200} maxSize={500}>
        <SideBar />
      </ResizablePane>
      <ResizablePane initialSize={200} minSize={150} grow>
        <MainPane />
      </ResizablePane>
    </main>
  );
}
