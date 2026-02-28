import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("utils", () => {
  it("cn 能合并冲突的 Tailwind class", () => {
    const result = cn("px-2 py-1", "px-4", "text-sm");
    expect(result).toContain("px-4");
    expect(result).not.toContain("px-2");
    expect(result).toContain("py-1");
    expect(result).toContain("text-sm");
  });

  it("cn 能处理条件类名", () => {
    const result = cn("base", false && "hidden", true && "active");
    expect(result).toBe("base active");
  });
});
