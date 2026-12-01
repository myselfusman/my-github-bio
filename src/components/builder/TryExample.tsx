"use client";
import { useProfile } from "@/store/profile";

/** Fills the builder with the maker's own profile so new visitors see what goes where. */
export function TryExample() {
  const loadExample = useProfile((s) => s.loadExample);
  return (
    <button
      type="button"
      className="btn !h-10 !px-3 text-sm whitespace-nowrap"
      onClick={() => {
        if (window.confirm("Fill the builder with an example profile? What you have now will be replaced.")) {
          loadExample();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      <span aria-hidden="true" className="sm:hidden">Example</span>
      <span className="max-sm:sr-only">Try an example</span>
    </button>
  );
}
