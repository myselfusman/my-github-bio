import { beforeEach, describe, expect, it } from "vitest";
import { useProfile } from "@/store/profile";

describe("example mode", () => {
  beforeEach(() => useProfile.getState().reset());

  it("turns on with the example and off on Start over", () => {
    useProfile.getState().loadExample();
    expect(useProfile.getState().example).toBe(true);
    useProfile.getState().reset();
    expect(useProfile.getState().example).toBe(false);
  });

  it("stays on for small edits and a new username, ends when the name changes", () => {
    const s = useProfile.getState;
    s().loadExample();
    s().set({ role: "Cloud Engineer" });
    expect(s().example).toBe(true);
    s().set({ name: "Ayesha Khan" });
    expect(s().example).toBe(false);

    // Typing a username keeps it on, so Import knows to replace the whole example.
    s().loadExample();
    s().set({ github: "someone-else" });
    expect(s().example).toBe(true);
  });

  it("never turns on by itself", () => {
    useProfile.getState().set({ name: "Usman Siddique", github: "myselfusman" });
    expect(useProfile.getState().example).toBe(false);
  });
});
