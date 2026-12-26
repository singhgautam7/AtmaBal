/** Short status message. Keep it mounted and change the text, so it is announced. */
export function Toast({ message }: { message: string }) {
  return (
    <div role="status" aria-live="polite" data-noprint className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {message && (
        <span className="rise rounded-pill bg-emergency px-5 py-3 text-[16px] font-semibold text-on-emergency shadow-help">
          {message}
        </span>
      )}
    </div>
  );
}
